import { runPromptJsonArray } from "../../models/llm-runner";
import { prompt as legalReviewerPrompt } from "../../prompts/analysis/legal-reviewer.prompt";
import { AnalysisState, ClauseReview, TavilySource } from "../../types/analysis";

const BATCH_SIZE = 4;

interface ReviewerFeedbackEntry {
    clauseId: number;
    clauseText: string;
    researchTopic: string;
    searchQuery: string;
    verifiedContext: string;
    strictReview: Omit<ClauseReview, "clauseId">;
}

type RawReviewItem = Partial<ClauseReview> & {
    clauseId: number;
    observations?: string[] | string;
};

function formatEvidenceSources(sources: TavilySource[] | string | undefined): string {
    if (!sources) return "No specific legal precedent found.";
    if (typeof sources === "string") return sources.slice(0, 800);
    if (Array.isArray(sources)) {
        return sources
            .slice(0, 3)
            .map((s) => {
                const title = s.title || "Legal Source";
                const content = (s.content || "").slice(0, 400);
                const url = s.url || "";
                return `Title: ${title}\nURL: ${url}\nContent: ${content}`;
            })
            .join("\n---\n");
    }
    return JSON.stringify(sources).slice(0, 800);
}

function chunkArray<T>(items: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
        chunks.push(items.slice(i, i + size));
    }
    return chunks;
}

export const legalReviewerNode = async (state: AnalysisState): Promise<Partial<AnalysisState>> => {
    const startTime = Date.now();
    const clauseCount = state.flaggedClauses?.length || 0;
    console.log(`[legalReviewerNode] Reviewing ${clauseCount} clauses (${state.country})`);

    if (state.isLegalDocument === false || clauseCount === 0) {
        return { reviewerFeedback: [], status: "processing" };
    }

    const clausesData = state.flaggedClauses.map((clause) => {
        const plan = state.researchPlans?.find((p) => p.clauseId === clause.chunk_index);
        const source = state.researchResults?.find((r) => r.clauseId === clause.chunk_index);

        return {
            clauseId: clause.chunk_index,
            clauseText: clause.text,
            researchTopic: plan?.topic || "N/A",
            searchQuery: plan?.searchQuery || "N/A",
            context: formatEvidenceSources(source?.sources),
        };
    });

    try {
        const feedback: ReviewerFeedbackEntry[] = [];
        const batches = chunkArray(clausesData, BATCH_SIZE);

        for (const batch of batches) {
            const parsedBatch = await runPromptJsonArray<RawReviewItem>({
                prompt: legalReviewerPrompt,
                input: {
                    country: state.country,
                    clausesData: JSON.stringify(batch),
                },
                provider: "gemini",
                modelOptions: {
                    temperature: 0,
                    maxOutputTokens: 8192,
                },
            });

            for (const item of parsedBatch) {
                const original = batch.find((c) => c.clauseId === item.clauseId);
                if (!original) continue;

                feedback.push({
                    clauseId: item.clauseId,
                    clauseText: original.clauseText,
                    researchTopic: original.researchTopic,
                    searchQuery: original.searchQuery,
                    verifiedContext: original.context,
                    strictReview: {
                        risk: item.risk || "MEDIUM",
                        confidence: typeof item.confidence === "number" ? item.confidence : 60,
                        basedOn: item.basedOn || "Contract Only",
                        summary: item.summary || "Legal analysis completed.",
                        observations: Array.isArray(item.observations)
                            ? item.observations
                            : [item.observations || "Clause evaluated."],
                        evidence: Array.isArray(item.evidence) ? item.evidence : [],
                        applicableLaw: Array.isArray(item.applicableLaw) ? item.applicableLaw : [],
                        citations: Array.isArray(item.citations) ? item.citations : [],
                        internalReasoning: item.internalReasoning || "Analysis derived from jurisdiction check.",
                    },
                });
            }
        }

        if (feedback.length === 0) {
            throw new Error("Legal reviewer produced no clause reviews matching flagged clauses");
        }

        console.log(`[legalReviewerNode] Generated ${feedback.length} reviews in ${(Date.now() - startTime) / 1000}s`);

        return {
            status: "processing",
            reviewerFeedback: feedback,
        };
    } catch (error) {
        console.error(`[legalReviewerNode] Failed for ${state.contractId}:`, error);
        return { status: "failed" };
    }
};
