import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { minMaxFusion, minMaxNormalize } from "../src/ai/utils/min-max-fusion.ts";
import type { Bm25SearchResponse, RrfClauseInput, VectorSearchHit } from "../src/ai/utils/rrf.ts";

const sampleClauses: RrfClauseInput[] = [
    { id: "C1", content: "Clause 1", metadata: {} },
    { id: "C2", content: "Clause 2", metadata: {} },
    { id: "C3", content: "Clause 3", metadata: {} },
    { id: "C4", content: "Clause 4", metadata: {} },
    { id: "C5", content: "Clause 5", metadata: {} },
    { id: "C6", content: "Clause 6", metadata: {} },
];

describe("minMaxNormalize", () => {
    it("handles empty, single-candidate, identical scores, and negative cosine values", () => {
        assert.equal(minMaxNormalize([]).size, 0);
        assert.equal(minMaxNormalize([{ id: "C1", score: 4.2 }]).get("C1"), 1);

        const identical = minMaxNormalize([
            { id: "C1", score: 3.5 },
            { id: "C2", score: 3.5 },
        ]);
        assert.equal(identical.get("C1"), 1);
        assert.equal(identical.get("C2"), 1);

        const neg = minMaxNormalize([
            { id: "C1", score: -0.5 },
            { id: "C2", score: 0.0 },
            { id: "C3", score: 0.5 },
        ]);
        assert.equal(neg.get("C1"), 0);
        assert.equal(neg.get("C2"), 0.5);
        assert.equal(neg.get("C3"), 1);
    });
});

describe("minMaxFusion", () => {
    it("defaults to top 5 unique clauses with 50:50 weights", () => {
        const bm25Hits: Bm25SearchResponse[] = [
            { index: 0, score: 5.0, matchedTerms: ["a"] },
            { index: 1, score: 4.0, matchedTerms: ["b"] },
            { index: 2, score: 3.0, matchedTerms: ["c"] },
            { index: 3, score: 2.0, matchedTerms: ["d"] },
            { index: 4, score: 1.0, matchedTerms: ["e"] },
            { index: 5, score: 0.5, matchedTerms: ["f"] },
        ];
        const vecHits: VectorSearchHit[] = sampleClauses.map((c, i) => ({
            ...c,
            similarity: 0.95 - i * 0.05,
        }));

        const results = minMaxFusion(sampleClauses, bm25Hits, vecHits);
        assert.equal(results.length, 5);
        assert.equal(new Set(results.map((r) => r.id)).size, 5);
        assert.equal(results[0].id, "C1");
        assert.ok(Math.abs(results[0].finalScore - 1.0) < 1e-12);
    });

    it("supports configurable weights and single-retriever fallbacks", () => {
        const bm25Hits: Bm25SearchResponse[] = [
            { index: 0, score: 10.0, matchedTerms: ["exact"] },
            { index: 1, score: 1.0, matchedTerms: ["weak"] },
        ];
        const vecHits: VectorSearchHit[] = [
            { ...sampleClauses[1], similarity: 0.95 },
            { ...sampleClauses[0], similarity: 0.5 },
        ];

        const vectorHeavy = minMaxFusion(sampleClauses, bm25Hits, vecHits, {
            bm25Weight: 0.2,
            vectorWeight: 0.8,
        });
        assert.equal(vectorHeavy[0].id, "C2");

        const onlyVec = minMaxFusion(sampleClauses, [], vecHits);
        assert.equal(onlyVec[0].id, "C2");
        assert.equal(onlyVec[0].bm25Raw, 0);

        assert.deepEqual(minMaxFusion(sampleClauses, [], []), []);
    });
});
