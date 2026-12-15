import { runPromptJsonArray } from "../../models/llm-runner";
import { searchQueryPrompt } from "../../prompts/analysis/search_query_prompt";
import { AnalysisState, ResearchPlan } from "../../types/analysis";

interface RawResearchPlan {
    clauseId: number;
    topic?: string;
    requiresResearch?: boolean;
    query?: string;
    reason?: string;
}

export const planResearchNode = async (state: AnalysisState): Promise<Partial<AnalysisState>> => {
    const startTime = Date.now();
    const clauseCount = state.flaggedClauses?.length || 0;
    console.log(`[planResearchNode] Planning research for ${clauseCount} clauses`);

    if (state.isLegalDocument === false || clauseCount === 0) {
        return { researchPlans: [], status: "processing" };
    }

    try {
        const clausesInput = JSON.stringify(
            state.flaggedClauses.map((c) => ({
                clauseId: c.chunk_index,
                text: c.text,
            }))
        );

        const parsedPlans = await runPromptJsonArray<RawResearchPlan>({
            prompt: searchQueryPrompt,
            input: { country: state.country, clauses: clausesInput },
            provider: "groq",
        });

        const researchPlans: ResearchPlan[] = parsedPlans.map((plan) => ({
            clauseId: plan.clauseId,
            topic: plan.topic || "General",
            requiresResearch: plan.requiresResearch !== false,
            searchQuery: plan.query || "",
            reason: plan.reason || "Determined by LLM",
        }));

        console.log(`[planResearchNode] Generated ${researchPlans.length} plans in ${(Date.now() - startTime) / 1000}s`);

        return {
            researchPlans,
            status: "processing",
        };
    } catch (error) {
        console.error(`[planResearchNode] Failed for ${state.contractId}:`, error);
        return { status: "failed" };
    }
};
