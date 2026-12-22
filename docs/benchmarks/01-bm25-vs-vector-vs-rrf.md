# Benchmark 01: BM25 vs. Vector vs. Hybrid (RRF 1:1)

**Date:** 2026-12-22  
**Script:** `npm run benchmark` (`scripts/benchmark-retrieval.ts`)  
**Previous Baseline:** None (initial retrieval baseline)

---

## 1. Dataset & Context
- **Corpus:** `tests/fixtures/cedarline-clauses.json` — 16 synthetic service-agreement clauses (`C01`–`C16`, Cedarline / Mossway Services Agreement 2027).
- **Eval Set:** `tests/fixtures/cedarline-eval.json` — 18 queries (`Q01`–`Q18`):
  - `exact` (`Q01`–`Q04`): exact codes/identifiers (`OPS-71A`, `SEC-42B`, `RET-30B`, `CR-08`)
  - `paraphrase` (`Q05`–`Q08`): zero/low keyword overlap paraphrases
  - `contrast` (`Q09`–`Q12`): boundary & negation edge cases
  - `multi` (`Q13`–`Q16`): multi-clause synthesis queries (2–3 relevant clauses)
  - `absent` (`Q17`–`Q18`): unanswerable queries (`relevant_ids: []`, excluded from Recall/MRR averages below)
- **Evaluated Queries:** `Q01`–`Q16` (16 queries with `relevant_ids.length > 0`).

---

## 2. Techniques Compared

| Technique | Implementation | Parameters |
| :--- | :--- | :--- |
| **BM25 (Lexical)** | `src/ai/utils/bm25.ts` (`Tokenizer` + `bm25Index`) | `k1 = 1.2`, `b = 0.75`, top-15 candidates |
| **Vector (Semantic)** | `gemini-embedding-001` + cosine similarity | Top-15 candidates |
| **Hybrid (RRF 1:1)** | `src/ai/utils/rrf.ts` (`rrf`) | `k = 60`, equal 1:1 rank weights, top-6 output |

---

## 3. Results Comparison

### Overall (`Q01`–`Q16`)

| Method | Recall@3 | Recall@6 | MRR@6 |
| :--- | :--- | :--- | :--- |
| **BM25** | 66.7% | 71.9% | 0.719 |
| **VECTOR** | 97.9% | 100.0% | 0.969 |
| **HYBRID (RRF 1:1)** | 88.5% | 96.9% | 0.911 |

### Breakdown by Category (`Recall@3`)

| Category | BM25 | VECTOR | HYBRID (RRF 1:1) |
| :--- | :--- | :--- | :--- |
| `exact` (`Q01`–`Q04`) | 100.0% | 100.0% | 100.0% |
| `paraphrase` (`Q05`–`Q08`) | 0.0% | 100.0% | 75.0% |
| `contrast` (`Q09`–`Q12`) | 100.0% | 100.0% | 100.0% |
| `multi` (`Q13`–`Q16`) | 66.7% | 91.7% | 79.2% |

---

## 4. Key Findings & Takeaways
1. **BM25 excels on exact & contrast queries (`100.0%`)** (`OPS-71A`, `SEC-42B`, `RET-30B`, `CR-08`), but gets **`0.0%` on paraphrases** where wording differs (`"prediction algorithm"` vs. `"machine learning models"`).
2. **Equal 1:1 RRF (`88.5%` Recall@3) trailed Vector (`97.9%` Recall@3)** because BM25 false positives on `paraphrase` (`Q06`, `Q07`) and `multi` queries received full `1/(60 + 1)` rank-1 weight and displaced true semantic hits.
3. **Next Experiments (Benchmark 02+):**
   - Test **Weighted RRF** (e.g., `bm25Weight < vectorWeight`) so lexical matches boost exact codes without overriding semantic hits on paraphrases.
   - Add a **from-scratch Reranker** on top of the RRF candidates to filter out false positives before selecting final top-6.
