import "server-only";

import {
    fetchContractClauses,
    vectorSearchContractClauses,
} from "./contract-clause-retriever";
import { bm25Index } from "../utils/bm25";
import { minMaxFusion, type MinMaxClauseResult } from "../utils/min-max-fusion";

export { minMaxFusion, type MinMaxClauseResult };

export interface HybridRetrieverOptions {
    /** Maximum unique clauses returned to the LLM context. Default: 5. */
    topK?: number;
    /** Candidate depth fetched from each retriever before fusion. Default: 15. */
    candidateLimit?: number;
    /** Weight for Min-Max normalized BM25 score. Default: 0.5. */
    bm25Weight?: number;
    /** Weight for Min-Max normalized vector similarity. Default: 0.5. */
    vectorWeight?: number;
}

export async function hybridRetriever(
    query: string,
    contractId: string,
    options: HybridRetrieverOptions = {}
): Promise<MinMaxClauseResult[]> {
    const topK = options.topK ?? 5;
    const candidateLimit = options.candidateLimit ?? 15;
    const bm25Weight = options.bm25Weight ?? 0.5;
    const vectorWeight = options.vectorWeight ?? 0.5;

    try {
        const [clauses, vectorHits] = await Promise.all([
            fetchContractClauses(contractId),
            vectorSearchContractClauses(query, contractId, candidateLimit),
        ]);

        if (!clauses || clauses.length === 0) {
            console.log("[hybridRetriever] No clauses found for contract:", contractId);
            return [];
        }

        const bm25Hits = new bm25Index(clauses.map((c) => c.content)).search(query, candidateLimit);

        return minMaxFusion(clauses, bm25Hits, vectorHits, {
            topK,
            bm25Weight,
            vectorWeight,
        });
    } catch (error: any) {
        console.error("[hybridRetriever] Error:", error?.message ?? error);
        return [];
    }
}
