import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Tokenizer, bm25Index } from "../src/ai/utils/bm25.ts";

describe("Tokenizer", () => {
    it("preserves section numbers, normalizes currency, and strips stopwords", () => {
        const tokens = Tokenizer("Pursuant to Section 4.2, Liability shall not exceed $50,000.");
        console.log("Tokenizer output:", tokens);

        assert.deepEqual(tokens, [
            "pursuant",
            "section",
            "4.2",
            "liability",
            "shall",
            "not",
            "exceed",
            "50000",
        ]);
    });
});

describe("bm25Index", () => {
    it("ranks exact section + term match above partial match", () => {
        const docs = [
            "Section 4.2 Liability cap is $50,000.",
            "Invoices are payable within thirty days; liability is capped.",
        ];

        const index = new bm25Index(docs);
        const results = index.search("Section 4.2 liability");
        console.log("BM25 results:", results);

        assert.equal(results.length, 2);
        assert.equal(results[0].index, 0);
        assert.deepEqual(results[0].matchedTerms, ["section", "4.2", "liability"]);
        assert.ok(results[0].score > results[1].score);
    });

    it("returns empty array when no terms match", () => {
        const index = new bm25Index(["Section 4.2 Liability cap is $50,000."]);
        const results = index.search("arbitration");
        assert.deepEqual(results, []);
    });
});
