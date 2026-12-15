import { runPromptJsonObject } from "../../models/llm-runner";
import { advisorPrompt } from "../../prompts/analysis/legal-advisor.prompt";
import {
    AdvisorFeedback,
    AnalysisState,
    MissingClause,
    PositiveFinding,
    RiskCard,
    RiskScoreBreakdown,
} from "../../types/analysis";
import { buildNonLegalReport } from "./non-legal-report";

interface RawAdvisorResponse extends Record<string, unknown> {
    advisorFeedback?: AdvisorFeedback[];
    riskCards?: RiskCard[];
    executiveSummary?: string;
    overallRisk?: "HIGH" | "MEDIUM" | "LOW";
    riskScore?: number;
    riskScoreBreakdown?: RiskScoreBreakdown;
    positiveFindings?: PositiveFinding[];
    missingClauses?: MissingClause[];
}

export const legalAdvisorNode = async (state: AnalysisState): Promise<Partial<AnalysisState>> => {
    const startTime = Date.now();
    console.log(`[legalAdvisorNode] Generating advice for ${state.reviewerFeedback?.length || 0} reviews (${state.country})`);

    if (state.isLegalDocument === false) {
        return buildNonLegalReport(state);
    }

    try {
        const parsed = await runPromptJsonObject<RawAdvisorResponse>({
            prompt: advisorPrompt,
            input: {
                country: state.country,
                reviewerFeedback: JSON.stringify(state.reviewerFeedback || []),
            },
            provider: "gemini",
        });

        const advisorFeedback = parsed.advisorFeedback || [];
        const riskCards = parsed.riskCards || [];
        const summary = parsed.executiveSummary || "";
        const overallRisk = parsed.overallRisk || (riskCards.length > 0 ? "MEDIUM" : "LOW");
        const riskScore = parsed.riskScore ?? (riskCards.length > 0 ? 50 : 15);
        const riskScoreBreakdown = parsed.riskScoreBreakdown || {
            contractQuality: Math.max(30, 100 - riskScore),
            clauseRisk: riskScore,
            jurisdictionCompliance: 75,
        };
        const positiveFindings = parsed.positiveFindings || [];
        const missingClauses = parsed.missingClauses || [];

        console.log(
            `[legalAdvisorNode] Generated ${advisorFeedback.length} suggestions, ${riskCards.length} risk cards in ${(Date.now() - startTime) / 1000}s`
        );

        return {
            status: "completed",
            isLegalDocument: true,
            documentType: state.documentType || "Legal Contract",
            documentTypeReason: state.documentTypeReason || "Document reviewed as an enforceable legal agreement.",
            advisorFeedback,
            riskCards,
            summary,
            overallRisk,
            riskScore,
            riskScoreBreakdown,
            positiveFindings,
            missingClauses,
        };
    } catch (error) {
        console.error(`[legalAdvisorNode] Failed for ${state.contractId}:`, error);
        return { status: "failed" };
    }
};
