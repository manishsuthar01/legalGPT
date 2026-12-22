import type { Bm25SearchResponse, RrfClauseInput, VectorSearchHit } from "./rrf";

export interface MinMaxFusionOptions {
    /** Maximum unique clauses returned after fusion. Default: 5. */
    topK?: number;
    /** Weight for Min-Max normalized BM25 score. Default: 0.5. */
    bm25Weight?: number;
    /** Weight for Min-Max normalized vector similarity. Default: 0.5. */
    vectorWeight?: number;
}

export interface MinMaxClauseResult extends RrfClauseInput {
    finalScore: number;
    bm25Raw: number;
    vectorRaw: number;
    bm25Normalized: number;
    vectorNormalized: number;
    matchedTerms: string[];
}

/**
 * Normalizes a single retriever's candidate scores to [0, 1] via Min-Max scaling.
 * Identical scores (or a single candidate) receive uniform contribution 1.
 */
export function minMaxNormalize(items: Array<{ id: string; score: number }>): Map<string, number> {
    const normalized = new Map<string, number>();
    if (items.length === 0) return normalized;

    let minScore = Infinity;
    let maxScore = -Infinity;
    for (const item of items) {
        if (!Number.isFinite(item.score)) continue;
        if (item.score < minScore) minScore = item.score;
        if (item.score > maxScore) maxScore = item.score;
    }

    if (!Number.isFinite(minScore) || !Number.isFinite(maxScore)) {
        for (const item of items) normalized.set(item.id, 1);
        return normalized;
    }

    const range = maxScore - minScore;
    for (const item of items) {
        if (range === 0) {
            normalized.set(item.id, 1);
        } else {
            const norm = (item.score - minScore) / range;
            normalized.set(item.id, Number.isFinite(norm) ? norm : 0);
        }
    }

    return normalized;
}

/**
 * Fuses BM25 and dense vector candidates using independent Min-Max normalization
 * and configurable weighted linear combination (default 50:50, top 5 unique clauses).
 */
export function minMaxFusion(
    clauses: RrfClauseInput[],
    bm25Hits: Bm25SearchResponse[],
    vectorHits: VectorSearchHit[],
    options: MinMaxFusionOptions = {}
): MinMaxClauseResult[] {
    const topK = options.topK ?? 5;
    const rawBm25Weight = options.bm25Weight ?? 0.5;
    const rawVectorWeight = options.vectorWeight ?? 0.5;

    const clauseById = new Map<string, RrfClauseInput>();
    const bm25Items: Array<{ id: string; score: number; matchedTerms: string[] }> = [];
    const vectorItems: Array<{ id: string; score: number }> = [];

    for (const hit of bm25Hits) {
        const clause = clauses[hit.index];
        if (!clause || clauseById.has(clause.id)) continue;
        clauseById.set(clause.id, clause);
        bm25Items.push({ id: clause.id, score: hit.score, matchedTerms: hit.matchedTerms });
    }

    for (const hit of vectorHits) {
        if (!hit) continue;
        if (!clauseById.has(hit.id)) {
            clauseById.set(hit.id, { id: hit.id, content: hit.content, metadata: hit.metadata });
        }
        vectorItems.push({ id: hit.id, score: hit.similarity });
    }

    if (clauseById.size === 0) return [];

    const bm25Norm = minMaxNormalize(bm25Items.map(({ id, score }) => ({ id, score })));
    const vectorNorm = minMaxNormalize(vectorItems);

    const bm25RawById = new Map(bm25Items.map((x) => [x.id, x]));
    const vectorRawById = new Map(vectorItems.map((x) => [x.id, x.score]));

    // Preserve single-retriever ranking when the other retriever returned no candidates
    const weightBM25 = vectorItems.length === 0 ? 1 : bm25Items.length === 0 ? 0 : rawBm25Weight;
    const weightVector = bm25Items.length === 0 ? 1 : vectorItems.length === 0 ? 0 : rawVectorWeight;

    const merged: MinMaxClauseResult[] = [];
    for (const [id, clause] of clauseById.entries()) {
        const bm25Entry = bm25RawById.get(id);
        const bm25N = bm25Norm.get(id) ?? 0;
        const vecN = vectorNorm.get(id) ?? 0;

        merged.push({
            id,
            content: clause.content,
            metadata: clause.metadata,
            finalScore: weightBM25 * bm25N + weightVector * vecN,
            bm25Raw: bm25Entry?.score ?? 0,
            vectorRaw: vectorRawById.get(id) ?? 0,
            bm25Normalized: bm25N,
            vectorNormalized: vecN,
            matchedTerms: bm25Entry?.matchedTerms ?? [],
        });
    }

    merged.sort((a, b) => {
        if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
        return a.id.localeCompare(b.id);
    });

    return merged.slice(0, topK);
}
