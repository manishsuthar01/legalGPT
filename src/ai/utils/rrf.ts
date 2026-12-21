export interface RrfClauseInput {
    id: string;
    content: string;
    metadata: Record<string, unknown>;
}

export interface Bm25SearchResponse {
    index: number;
    score: number;
    matchedTerms: string[];
}

export interface VectorSearchHit extends RrfClauseInput {
    similarity: number;
}

export interface HybridClauseResult extends RrfClauseInput {
    rrfScore: number;
    bm25Score: number;
    vectorScore: number;
    matchedTerms: string[];
}

export function rrf(
    clauses: RrfClauseInput[],
    bm25Hits: Bm25SearchResponse[],
    vectorHits: VectorSearchHit[],
    topK = 6,
    k = 60
): HybridClauseResult[] {
    const fused = new Map<string, HybridClauseResult>();

    for (let i = 0; i < bm25Hits.length; i++) {
        const bm25Hit = bm25Hits[i];
        const clause = clauses[bm25Hit.index];
        if (!clause) continue;
        const rank = i + 1;
        const rrfScore = 1 / (k + rank);

        const existing = fused.get(clause.id);
        if (existing) {
            existing.rrfScore += rrfScore;
            existing.bm25Score = bm25Hit.score;
            existing.matchedTerms = bm25Hit.matchedTerms;
        } else {
            fused.set(clause.id, {
                id: clause.id,
                content: clause.content,
                metadata: clause.metadata,
                rrfScore,
                bm25Score: bm25Hit.score,
                vectorScore: 0,
                matchedTerms: bm25Hit.matchedTerms,
            });
        }
    }

    for (let i = 0; i < vectorHits.length; i++) {
        const hit = vectorHits[i];
        if (!hit) continue;
        const rank = i + 1;
        const rrfScore = 1 / (k + rank);

        const existing = fused.get(hit.id);
        if (existing) {
            existing.rrfScore += rrfScore;
            existing.vectorScore = hit.similarity;
        } else {
            fused.set(hit.id, {
                id: hit.id,
                content: hit.content,
                metadata: hit.metadata,
                rrfScore,
                bm25Score: 0,
                vectorScore: hit.similarity,
                matchedTerms: [],
            });
        }
    }

    return Array.from(fused.values())
        .sort((a, b) => b.rrfScore - a.rrfScore)
        .slice(0, topK);
}
