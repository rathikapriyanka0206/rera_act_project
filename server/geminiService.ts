import { GoogleGenAI, Type } from '@google/genai';
import { REGULATORY_PROVISIONS } from '../shared/legalFramework';
import { ProjectRecord, UserRole } from '../shared/types';

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function runRegulatoryAssistantQuery(params: {
  question: string;
  role: UserRole | 'public';
  project?: ProjectRecord;
  riskSummary?: string;
  complianceSummary?: string;
}): Promise<{ answer: string; poweredBy: 'gemini-4-hydrogen' | 'verified-reference-fallback'; error?: string }> {
  const ai = createAiClient();
  const legalContext = REGULATORY_PROVISIONS.filter((p) => !p.agentOnly)
    .map(
      (p) =>
        `${p.source} | ${p.provisionNumber}: ${p.legalTitle} — ${p.plainExplanation} (Stages: ${p.applicableStages.join(', ')})`
    )
    .join('\n');

  const projectContext = params.project
    ? `Selected Project (DEMO): ${params.project.projectName} (${params.project.id})
Category: ${params.project.category} (${params.project.subType}), Area: ${params.project.areaSqFt} sq.ft., Land Extent: ${params.project.landExtentSqm} sq.m., Total Units: ${params.project.totalUnits}
Stage: ${params.project.stage}, Exemption Evaluation: ${params.project.exemption.status} (${params.project.exemption.provision})
Promoter: ${params.project.promoterName}, District: ${params.project.district}, Tamil Nadu
Compliance Summary: ${params.complianceSummary || 'Not loaded'}
Risk Summary: ${params.riskSummary || 'None'}`
    : 'No specific project selected.';

  if (!ai) {
    return {
      poweredBy: 'verified-reference-fallback',
      answer:
        'AI model key is not configured in Settings > Secrets. Using verified local RERA reference guidance:\n\n' +
        buildLocalLegalGuidance(params.question, params.project),
    };
  }

  try {
    const systemInstruction = `You are the RERA TRACK Regulatory Assistant for an academic final-year B.Com FinTech prototype covering the Real Estate (Regulation and Development) Act, 2016 and the Tamil Nadu Real Estate (Regulation and Development) Rules, 2017.

STRICT RULES:
1. Base answers strictly on the verified regulatory provisions provided below. Never fabricate sections, rules, or statutory penalties.
2. Clearly distinguish Central Act sections from Tamil Nadu Rules.
3. Attribute the 70% separate bank account requirement to Section 4(2)(l)(D) of the Central Act, and withdrawal certification (Engineer, Architect, CA certificates) to TN Rule 5.
4. Distinguish Section 3(2)(a) statutory exemption threshold (500 sq. metres of land area OR 8 apartments inclusive of all phases) from 500 sq. feet.
5. Never claim RERA TRACK is TNRERA, grants registration, processes payments, or provides binding legal advice. Always note when a point requires formal legal verification.
6. Respect user role (${params.role}): never disclose private user credentials or another promoter's confidential uploads.
7. Keep answers concise, structured, and under 260 words.

VERIFIED REGULATORY REFERENCE DATABASE:
${legalContext}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `User Role: ${params.role}\n\n${projectContext}\n\nUser Question: ${params.question}`,
      config: {
        systemInstruction,
      },
    });

    return {
      poweredBy: 'gemini-4-hydrogen',
      answer:
        response.text?.trim() ||
        'No response generated. Please verify your question or consult the Regulatory Intelligence library.',
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upstream AI service unavailable';
    return {
      poweredBy: 'verified-reference-fallback',
      error: message,
      answer: buildLocalLegalGuidance(params.question, params.project),
    };
  }
}

export async function analyzeOcrDocumentWithAi(params: {
  rawText: string;
  documentType: string;
  project: ProjectRecord;
}): Promise<{
  extracted: {
    projectName: string;
    promoterName: string;
    surveyNumber: string;
    landExtent: string;
    dates: string;
    registrationNumber: string;
    address: string;
  };
  summary: string;
  poweredBy: 'gemini-4-hydrogen' | 'structured-parser';
}> {
  const ai = createAiClient();
  if (!ai) {
    return {
      extracted: heuristicExtractFields(params.rawText, params.project),
      summary:
        'Extracted using deterministic OCR field parser (configure GEMINI_API_KEY for live model-assisted extraction). OCR cannot legally authenticate titles, signatures, or government seals.',
      poweredBy: 'structured-parser',
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Extract structured real-estate regulatory fields from this OCR text for document type "${params.documentType}". If a field is missing in the text, return "Not Detected".\n\nOCR TEXT:\n${params.rawText.slice(0, 4000)}`,
      config: {
        systemInstruction:
          'Extract only factual text present in the OCR snippet. Do not invent values or claim legal authenticity.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projectName: { type: Type.STRING },
            promoterName: { type: Type.STRING },
            surveyNumber: { type: Type.STRING },
            landExtent: { type: Type.STRING },
            dates: { type: Type.STRING },
            registrationNumber: { type: Type.STRING },
            address: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return {
      extracted: {
        projectName: parsed.projectName || 'Not Detected',
        promoterName: parsed.promoterName || 'Not Detected',
        surveyNumber: parsed.surveyNumber || 'Not Detected',
        landExtent: parsed.landExtent || 'Not Detected',
        dates: parsed.dates || 'Not Detected',
        registrationNumber: parsed.registrationNumber || 'Not Detected',
        address: parsed.address || 'Not Detected',
      },
      summary:
        parsed.summary ||
        'AI-assisted extraction completed. Confirm fields before cross-verification; OCR does not authenticate legal validity.',
      poweredBy: 'gemini-4-hydrogen',
    };
  } catch {
    return {
      extracted: heuristicExtractFields(params.rawText, params.project),
      summary:
        'Fallback structured field parser used. Confirm extracted values manually before cross-verification.',
      poweredBy: 'structured-parser',
    };
  }
}

function heuristicExtractFields(rawText: string, project: ProjectRecord) {
  const findMatch = (pattern: RegExp, fallback: string) => {
    const m = rawText.match(pattern);
    return m && m[1] ? m[1].trim() : fallback;
  };
  return {
    projectName: findMatch(/Project(?:\s*Name)?:\s*([^\n]+)/i, project.projectName),
    promoterName: findMatch(/Promoter(?:\s*Name)?:\s*([^\n]+)/i, project.promoterName),
    surveyNumber: findMatch(/Survey(?:\s*No\.?|\s*Number)?:\s*([^\n]+)/i, project.surveyNumber),
    landExtent: findMatch(/Land\s*Extent:\s*([^\n]+)/i, `${project.landExtentSqm} sq. m.`),
    dates: findMatch(/(?:Issue|Dated?):\s*([^\n]+)/i, project.registrationDate),
    registrationNumber: findMatch(/Reg(?:istration)?(?:\s*No\.?)?:\s*([^\n]+)/i, project.registrationNumber),
    address: findMatch(/(?:Location|Address):\s*([^\n]+)/i, project.address),
  };
}

function buildLocalLegalGuidance(question: string, project?: ProjectRecord): string {
  const q = question.toLowerCase();
  if (q.includes('exempt') || q.includes('500') || q.includes('house')) {
    return `Under Section 3(2)(a) of the Real Estate (Regulation and Development) Act, 2016, prior registration is not required where the area of land proposed to be developed does not exceed 500 square metres OR the number of apartments proposed to be developed does not exceed 8 inclusive of all phases. Note that 500 sq. metres (~5,382 sq. ft.) is a land-area threshold, not a 500 sq. ft. built-up area threshold.${
      project
        ? ` For ${project.projectName}, the current DEMO evaluation is "${project.exemption.status}" (${project.exemption.reason}).`
        : ''
    } Final applicability requires legal verification.`;
  }
  if (q.includes('70%') || q.includes('bank') || q.includes('withdraw') || q.includes('rule 5')) {
    return 'Section 4(2)(l)(D) of the Central Act requires depositing 70% of allottee realisations into a separate scheduled bank account for land and construction costs. Withdrawals from that account are governed by TN Rule 5, requiring proportionate certification by an Engineer, an Architect, and a Chartered Accountant.';
  }
  if (q.includes('rule 3') || q.includes('document') || q.includes('pan')) {
    return 'Tamil Nadu Rule 3(1) prescribes pre-registration documents including Promoter PAN (Rule 3(1)(a)), previous FY audited balance sheet (3(1)(b)), land title deed (3(1)(c)), encumbrance certificate (3(1)(d)), JDA/landowner consent where applicable (3(1)(e)), coordinates (3(1)(f)), sanctioned plan & NOCs (3(1)(g)), parking details (3(1)(h)), and structural/MEP drawings (3(1)(i)).';
  }
  if (q.includes('interest') || q.includes('refund') || q.includes('delay')) {
    return 'Under Central Act Section 18 and TN Rules 18 & 19, where delay or default occurs, allottees may claim refund with prescribed interest (SBI MCLR + 2% under TN Rule 18) or delay interest if continuing. All platform calculations are indicative and subject to applicable legal circumstances.';
  }
  return `RERA TRACK maps the Central Act (2016) and Tamil Nadu RERA Rules (2017) to your project workflow.${
    project
      ? ` Currently inspecting ${project.projectName} (${project.stage}, ${project.exemption.status}).`
      : ''
  } For project-specific legal conclusions, consult a qualified advocate; this prototype is an academic compliance tool.`;
}
