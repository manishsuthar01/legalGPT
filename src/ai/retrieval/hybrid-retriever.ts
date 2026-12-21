import "server-only";

import {
    fetchContractClauses,
    vectorSearchContractClauses,
} from "./contract-clause-retriever";
import { bm25Index } from "../utils/bm25";
import { rrf, type Bm25SearchResponse, type HybridClauseResult } from "../utils/rrf";

export { rrf, type Bm25SearchResponse, type HybridClauseResult };

export async function hybridRetriever(
    query: string,
    contract_id: string,
    topK = 6
): Promise<HybridClauseResult[]> {
    try {
        const [clauses, vectorHits] = await Promise.all([
            fetchContractClauses(contract_id),
            vectorSearchContractClauses(query, contract_id, 15),
        ]);
        if (!clauses || clauses.length === 0) {
            console.log("No clauses found for contract");
            return [];
        }
        const bm25Hits = new bm25Index(clauses.map((clause) => clause.content)).search(query, 15);

        return rrf(clauses, bm25Hits, vectorHits, topK);

    } catch (error: any) {
        console.log("[hybridRetriever error]", error.message);
        return [];
    }
}

