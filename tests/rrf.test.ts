import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rrf, type RrfClauseInput, type Bm25SearchResponse, type VectorSearchHit } from "../src/ai/utils/rrf.ts";

describe("rrf", () => {
    const clauses: RrfClauseInput[] = [
        { id: "353", content: "Payment terms: net 30 days.", metadata: { chunk_index: 0 } },
        { id: "354", content: "Section 4.2 Liability cap is $50,000.", metadata: { chunk_index: 1 } },
        { id: "355", content: "Confidentiality survives for 2 years.", metadata: { chunk_index: 2 } },
    ];

    it("ranks a clause appearing in both lists above a single-list #1 hit", () => {
        const bm25Hits: Bm25SearchResponse[] = [
            { index: 0, score: 2.1, matchedTerms: ["payment"] }, // id 353 at rank 1
            { index: 1, score: 1.8, matchedTerms: ["liability"] }, // id 354 at rank 2
        ];

        const vectorHits: VectorSearchHit[] = [
            { ...clauses[2], similarity: 0.91 }, // id 355 at rank 1
            { ...clauses[1], similarity: 0.87 }, // id 354 at rank 2
        ];

        const results = rrf(clauses, bm25Hits, vectorHits, 6, 60);
        console.log("RRF results:", results);

        assert.equal(results.length, 3);
        assert.equal(results[0].id, "354");
        assert.ok(Math.abs(results[0].rrfScore - (1 / 62 + 1 / 62)) < 1e-9);
        assert.equal(results[0].bm25Score, 1.8);
        assert.equal(results[0].vectorScore, 0.87);
        assert.deepEqual(results[0].matchedTerms, ["liability"]);
    });

    it("respects topK and returns empty array when both lists are empty", () => {
        const bm25Hits: Bm25SearchResponse[] = [
            { index: 0, score: 2.0, matchedTerms: ["payment"] },
            { index: 1, score: 1.5, matchedTerms: ["liability"] },
        ];

        assert.equal(rrf(clauses, bm25Hits, [], 1, 60).length, 1);
        assert.deepEqual(rrf(clauses, [], [], 6, 60), []);
    });
});
