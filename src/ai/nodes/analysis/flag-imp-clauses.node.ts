import { AnalysisState } from "../../types/analysis";
import { runPromptJsonObject } from "../../models/llm-runner";
import { classifyDocumentPrompt } from "../../prompts/analysis/classify-document.prompt";

interface DocumentClassification {
    isLegalDocument: boolean;
    documentType: string;
    documentTypeReason: string;
}

const IMPORTANT_CLAUSE_KEYWORDS = [
    "indemni", "liabilit", "terminat", "warrant", "confidential",
    "intellectual property", "non-compete", "non-solicit", "governing law",
    "jurisdiction", "arbitrat", "dispute", "payment", "damages", "breach",
    "remed", "covenant", "severabilit", "assign",
];

function selectImportantClauses(clauses: AnalysisState["clauses"]) {
    const matched = clauses.filter((clause) => {
        const lower = clause.text.toLowerCase();
        return IMPORTANT_CLAUSE_KEYWORDS.some((keyword) => lower.includes(keyword));
    });

    // If a verified legal document uses non-standard phrasing, review the opening clauses as a baseline.
    return matched.length > 0 ? matched : clauses.slice(0, 4);
}

export const flagImpClausesNode = async (state: AnalysisState): Promise<Partial<AnalysisState>> => {
    const startTime = Date.now();
    console.log(`[flagImpClausesNode] Classifying & flagging clauses for ${state.contractId}`);

    try {
        const clauses = state.clauses || [];
        const fullCleaned = state.cleanedText || clauses.map((c) => c.text).join("\n\n");
        const fileName =
            (typeof state.uploadedFile === "string" ? state.uploadedFile.split("/").pop() : "") ||
            state.contractId ||
            "document.pdf";

        const parsed = await runPromptJsonObject<Partial<DocumentClassification>>({
            prompt: classifyDocumentPrompt,
            input: {
                fileName,
                excerpt: fullCleaned.slice(0, 3000),
            },
            provider: "gemini",
            modelOptions: { temperature: 0 },
        });

        if (typeof parsed.isLegalDocument !== "boolean") {
            throw new Error("Classifier response missing boolean 'isLegalDocument' field");
        }

        const isLegalDocument = parsed.isLegalDocument;
        const documentType = parsed.documentType || (isLegalDocument ? "Legal Contract" : "Non-Legal Document");
        const documentTypeReason = parsed.documentTypeReason || "Document classification completed.";

        if (!isLegalDocument) {
            console.log(`[flagImpClausesNode] Non-legal document (${documentType}) in ${(Date.now() - startTime) / 1000}s`);
            return {
                status: "processing",
                isLegalDocument: false,
                documentType,
                documentTypeReason,
                flaggedClauses: [],
            };
        }

        const flaggedClauses = selectImportantClauses(clauses);
        console.log(`[flagImpClausesNode] Flagged ${flaggedClauses.length} clauses in ${(Date.now() - startTime) / 1000}s`);

        return {
            status: "processing",
            isLegalDocument: true,
            documentType,
            documentTypeReason,
            flaggedClauses,
        };
    } catch (error) {
        console.error(`[flagImpClausesNode] Failed for ${state.contractId}:`, error);
        return { status: "failed" };
    }
};
