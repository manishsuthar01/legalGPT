import { AnalysisState } from "../../types/analysis";

/**
 * Builds the final report payload when an uploaded file is classified as non-legal.
 */
export function buildNonLegalReport(state: AnalysisState): Partial<AnalysisState> {
    const docName =
        (typeof state.uploadedFile === "string" ? state.uploadedFile.split("/").pop() : "") ||
        "Uploaded Document";
    const docType = state.documentType || "Non-Legal Document";
    const docReason =
        state.documentTypeReason || "The uploaded file does not contain contractual clauses or binding covenants.";

    return {
        status: "completed",
        isLegalDocument: false,
        documentType: docType,
        documentTypeReason: docReason,
        overallRisk: "LOW", // Matches Supabase CHECK constraint ('LOW' | 'MEDIUM' | 'HIGH')
        riskScore: 0,
        riskScoreBreakdown: {
            contractQuality: 0,
            clauseRisk: 0,
            jurisdictionCompliance: 0,
        },
        summary: `Non-Legal Document Detected: The uploaded file "${docName}" has been identified as a ${docType} (${docReason}). LegalGPT is engineered specifically for legal contract intelligence, liability auditing, and compliance verification. Because this document contains no enforceable contract terms or legal liabilities, risk scoring and clause redlines are not applicable. You can still ask questions about this document in the Assistant panel on the right, or upload a legal agreement (e.g., NDA, MSA, SOW, Employment Contract) for legal auditing.`,
        riskCards: [],
        advisorFeedback: [],
        reviewerFeedback: [],
        positiveFindings: [],
        missingClauses: [],
    };
}
