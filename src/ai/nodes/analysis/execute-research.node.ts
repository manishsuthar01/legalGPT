import pLimit from "p-limit";
import { TavilySearchService } from "@/server/services/search/tavily_search";
import { AnalysisState, ResearchResult, TavilySource } from "../../types/analysis";

export const executeResearchNode = async (state: AnalysisState): Promise<Partial<AnalysisState>> => {
    const startTime = Date.now();
    console.log(`[executeResearchNode] EXECUTING RESEARCH FOR ${state.researchPlans?.length || 0} PLANS`);
    try {
        const { researchPlans } = state;
        const researchResults: ResearchResult[] = [];
        
        if (!researchPlans || researchPlans.length === 0) {
            return {
                researchResults: [],
                status: "processing"
            };
        }

        // Filter plans that actually need research
        const activePlans = researchPlans.filter(plan => plan.requiresResearch && plan.searchQuery);
        console.log(`[executeResearchNode] ${activePlans.length} PLANS REQUIRE ACTIVE RESEARCH`);

        // Share in-flight searches too. Duplicate clauses shouldn't occupy a worker.
        const searchCache = new Map<string, Promise<TavilySource[]>>();
        const limit = pLimit(3);
        const search = async (query: string): Promise<TavilySource[]> => {
            try {
                const resultStr = await TavilySearchService.search(query, 2);
                let results: unknown = resultStr;
                
                // Parse if returned as string (depending on Tavily library version/wrapper)
                if (typeof resultStr === "string") {
                    try {
                        results = JSON.parse(resultStr);
                    } catch {
                        console.warn(`[executeResearchNode] Failed to parse Tavily string output as JSON. Treating as raw content.`);
                        results = [{ url: "N/A", title: "Raw Search Result", content: resultStr }];
                    }
                }

                const rows = Array.isArray(results) ? results
                    : results && typeof results === "object" && "results" in results && Array.isArray(results.results)
                    ? results.results : [results];
                return rows.map(row => ({
                    title: row.title || "No Title",
                    url: row.url || "No URL",
                    content: row.content || row.snippet || JSON.stringify(row)
                }));
            } catch {
                console.warn("[executeResearchNode] Search failed");
                return [];
            }
        };

        const searchPromises = activePlans.map(async ({ clauseId, topic, searchQuery }) => {
            let sources = searchCache.get(searchQuery);
            if (!sources) {
                sources = limit(() => search(searchQuery));
                searchCache.set(searchQuery, sources);
            }
            return { clauseId, topic, searchQuery, sources: await sources };
        });
        const activeResults = await Promise.all(searchPromises);
        
        researchResults.push(...activeResults);

        // Add dummy results for plans that didn't need research
        const inactivePlans = researchPlans.filter(plan => !plan.requiresResearch);
        for (const plan of inactivePlans) {
            researchResults.push({
                clauseId: plan.clauseId,
                topic: plan.topic,
                searchQuery: plan.searchQuery || "N/A",
                sources: []
            });
        }

        console.log(`[executeResearchNode] COMPLETED ${researchResults.length} TOTAL RESEARCH RESULTS in ${(Date.now() - startTime) / 1000}s`);
        
        return {
            researchResults,
            status: "processing",
        };
    } catch (error) {
        console.error(`[executeResearchNode] ERROR EXECUTING RESEARCH:`, error);
        return { status: "failed" };
    }
}
