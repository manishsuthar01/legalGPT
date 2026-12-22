# Benchmark 02: RRF vs. Min-Max Score Fusion vs. Shannon Entropy Dynamic Fusion

**Date:** 2026-12-22  
**Command:** `npm run benchmark:fusion` (`scripts/benchmark-fusion.ts`)  
**Raw Results JSON:** `docs/benchmarks/02-fusion-benchmark-results.json`  
**Previous Baseline:** `docs/benchmarks/01-bm25-vs-vector-vs-rrf.md`

---

## 1. Existing Pipeline Configuration (Strategy 1 Baseline)
- **BM25 (`src/ai/utils/bm25.ts`):** `k1 = 1.2`, `b = 0.75`, `Tokenizer` (lowercase, number-comma collapse, `$` strip, stopword filter), candidate limit `15`.
- **Vector (`scripts/benchmark-fusion.ts`):** `gemini-embedding-001` cosine similarity (higher = better), candidate limit `15`.
- **RRF (`src/ai/utils/rrf.ts`):** `k = 60`, equal `1:1` rank weights (`1 / (60 + rank)`), fused over full retrieved candidate lists (`15` + `15`) before truncating to `@3`, `@5`, `@10`.
- **Dataset:** `tests/fixtures/cedarline-clauses.json` (16 clauses `C01`–`C16`) and `tests/fixtures/cedarline-eval.json` (18 queries: 16 evaluated `Q01`–`Q16`, 2 `absent` `Q17`–`Q18`).

---

## 2. Overall Performance (`Q01`–`Q16`, `n = 16`)

**Candidate Union Recall:** `100.0%` across all 16 evaluated queries.  
**Fusion-Only Latency (avg ms/query):** RRF `0.021 ms`, Min-Max `0.063 ms`, Entropy `0.057 ms`.

| Method | Recall@3 | Recall@5 | Recall@10 | Prec@3 | Prec@5 | nDCG@3 | nDCG@5 | nDCG@10 | MRR | Hit@5 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BM25** *(ref)* | 66.7% | 71.9% | 71.9% | 29.2% | 20.0% | 0.664 | 0.693 | 0.693 | 0.719 | 75.0% |
| **Vector** *(ref)* | 97.9% | 100.0% | 100.0% | 41.7% | 25.0% | 0.957 | 0.970 | 0.970 | 0.969 | 100.0% |
| **Strategy 1: RRF** | 88.5% | 96.9% | 100.0% | 37.5% | 23.8% | 0.862 | 0.902 | 0.922 | 0.911 | 100.0% |
| **Strategy 2: Min-Max** | **97.9%** | **100.0%** | **100.0%** | **41.7%** | **25.0%** | **0.926** | **0.937** | **0.937** | **0.927** | **100.0%** |
| **Strategy 3: Entropy** | **97.9%** | **100.0%** | **100.0%** | **41.7%** | **25.0%** | **0.926** | **0.937** | **0.937** | **0.927** | **100.0%** |

---

## 3. Category-Wise Performance

### `exact` (`Q01`–`Q04`, `n = 4`, Union Recall = `100.0%`)

| Method | Recall@3 | Recall@5 | Prec@3 | nDCG@3 | MRR | Hit@5 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BM25 | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |
| Vector | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 1.000 |
| RRF | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |
| Min-Max | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |
| Entropy | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |

### `paraphrase` (`Q05`–`Q08`, `n = 4`, Union Recall = `100.0%`)

| Method | Recall@3 | Recall@5 | Prec@3 | nDCG@3 | MRR | Hit@5 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BM25 | 0.0% | 0.0% | 0.0% | 0.000 | 0.000 | 0.0% |
| Vector | 100.0% | 100.0% | 33.3% | 0.908 | 0.875 | 100.0% |
| RRF | 75.0% | 100.0% | 25.0% | 0.625 | 0.646 | 100.0% |
| **Min-Max** | **100.0%** | **100.0%** | **33.3%** | **0.783** | **0.708** | **100.0%** |
| **Entropy** | **100.0%** | **100.0%** | **33.3%** | **0.783** | **0.708** | **100.0%** |

### `contrast` (`Q09`–`Q12`, `n = 4`, Union Recall = `100.0%`)

| Method | Recall@3 | Recall@5 | Prec@3 | nDCG@3 | MRR | Hit@5 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BM25 | 100.0% | 100.0% | 33.3% | 0.908 | 0.875 | 100.0% |
| Vector | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |
| RRF | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |
| Min-Max | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |
| Entropy | 100.0% | 100.0% | 33.3% | 1.000 | 1.000 | 100.0% |

### `multi` (`Q13`–`Q16`, `n = 4`, Union Recall = `100.0%`)

| Method | Recall@3 | Recall@5 | Prec@3 | nDCG@3 | MRR | Hit@5 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BM25 | 66.7% | 87.5% | 50.0% | 0.748 | 1.000 | 100.0% |
| Vector | 91.7% | 100.0% | 66.7% | 0.921 | 1.000 | 100.0% |
| RRF | 79.2% | 87.5% | 58.3% | 0.825 | 1.000 | 100.0% |
| **Min-Max** | **91.7%** | **100.0%** | **66.7%** | **0.921** | **1.000** | **100.0%** |
| **Entropy** | **91.7%** | **100.0%** | **66.7%** | **0.921** | **1.000** | **100.0%** |

---

## 4. Distribution of Dynamically Assigned Weights (Strategy 3)
Across all 18 queries (`Q01`–`Q18`):
- **Fallback counts:**
  - `none` (dynamic entropy active): **12 queries**
  - `single_candidate` (`0.5 / 0.5` fallback because BM25 returned 1 hit): **4 queries** (`Q02`, `Q06`, `Q12`, `Q17`)
  - `only_vector` (`0.0 / 1.0` because BM25 returned 0 hits): **2 queries** (`Q05`, `Q08`)
- **When dynamic entropy was active (`n = 12`):**
  - `weightBM25` ranged from **`0.598`** (`Q09`) to **`0.832`** (`Q10`), mean **`0.722`**.
  - `weightVector` ranged from **`0.168`** (`Q10`) to **`0.402`** (`Q09`), mean **`0.278`**.
- **Why BM25 consistently got higher weight than Vector:**
  - Dense embeddings over a 16-clause contract have compressed cosine scores (`H_vector` in `0.717`–`0.928`), whereas BM25 scores drop sharply after 1–2 hits (`H_bm25` in `0.147`–`0.720`). Lower entropy → higher concentration `C = 1 - H` → higher weight for BM25.

---

## 5. Query-Level Diagnostic Findings

1. **Where RRF loses & Min-Max / Entropy win (`Q07`, `Q16`):**
   - `Q07` (`paraphrase`, relevant `C03`): RRF ranked `C03` at **#4** (`Recall@3 = 0%`, `MRR = 0.250`) because 3 wrong BM25 hits (`C02`, `C12`, `C06`) all overlapped with Vector's top-15 and got `1/(60+rank)` boosts. Min-Max and Entropy both placed `C03` at **#2** (`Recall@3 = 100%`, `MRR = 0.500`).
   - `Q16` (`multi`, relevant `C09, C10`): RRF ranked `[C10, C16, C15]` (`Recall@3 = 50%`), while Min-Max and Entropy both ranked `[C10, C09, ...]` (`Recall@3 = 100%`).
2. **Where Entropy assigns higher weight to the worse retriever (`Q07`, `Q18`):**
   - `Q07`: BM25 had `MRR = 0` (`[C02, C12, C06]`) while Vector had `MRR = 1.0` (`C03` #1). Yet BM25's sharp score drop gave `H_bm25 = 0.147` vs `H_vec = 0.717`, assigning **`weightBM25 = 0.751`** vs **`weightVector = 0.249`**.
3. **Concentrated but irrelevant BM25 results (`Q07`, `Q18`):**
   - `Q18` (`absent`): BM25 returned `[C02, C07, C13]` with `H_bm25 = 0.349`, receiving `weightBM25 = 0.783` on an unanswerable query.
4. **Min-Max amplifying weak/single matches (`Q06`, `Q17`):**
   - On `Q06` (`paraphrase`, relevant `C01`), BM25 returned only **1** irrelevant clause (`C08`), which Min-Max normalized to `1.0`. Even with `0.5 / 0.5` fallback, `C08` beat Vector's #1 (`C12`) and #2 (`C01`), dropping `C01` from #2 (Vector) to #3 (all three fusion strategies).
5. **Multiple relevant documents with high scores (`Q13`–`Q15`):**
   - `Q13` (`C02, C06, C07`): All strategies found `C06` (#1) and `C07` (#2), while `C02` ranked outside top 3 (`Recall@3 = 66.7%`) across all methods because `"rupee credit"` did not lexically match `"INR 40,000"`.
6. **Candidate union failures:**
   - **0 queries** failed due to candidate union (`Candidate Union Recall = 100.0%` for `Q01`–`Q16`).

---

## 6. Why Regressions Still Occur vs. Standalone Vector
- Standalone Vector achieved `0.969` MRR vs. `0.927` for Min-Max and Entropy.
- **Root cause:** Min-Max scales the top BM25 hit to `1.0` *even when BM25 only matched a weak stopword/generic term or returned 1 irrelevant hit* (`Q06`, `Q07`). Meanwhile, Shannon entropy measures **score peakedness, not relevance**, so a peaked-but-wrong BM25 list (`Q07`) gets `0.751` weight.

---

## 7. Recommendation & Final Production Decision

### Final Production Configuration
- **Production Strategy:** BM25 + `pgvector` (`match_clauses`) + **Min-Max score fusion** (`src/ai/utils/min-max-fusion.ts`, `src/ai/retrieval/hybrid-retriever.ts`).
- **Weights:** Configurable `50:50` (`bm25Weight = 0.5`, `vectorWeight = 0.5`).
- **Candidate Depth:** `15` candidates per retriever before fusion.
- **Final Context:** Top `5` unique clauses passed to `generateResponseNode`.
- **Future Improvement:** Cross-encoder reranking over fused candidates.
- **Research Deferred:** Learned weighting and Shannon entropy adaptive fusion (kept documented in this report and reproducible in `scripts/benchmark-fusion.ts`, removed from `src/` production utilities).

### Why Hybrid Min-Max Was Selected Despite Vector's Higher MRR
- Standalone Vector achieved higher MRR (`0.969` vs. Min-Max `0.927`) on this 16-clause synthetic benchmark because `gemini-embedding-001` alone ranked `C03` #1 on `Q07` and `C01` #2 on `Q06`.
- However, **pure vector search has a well-known blind spot on real, multi-page legal agreements**: exact clause codes, statutory citations, defined terms, and dollar figures (`OPS-71A`, `SEC-42B`, `RET-30B`, `Section 4.2`, `$50,000`) where dense embeddings can drift toward semantically similar boilerplate.
- **Hybrid Min-Max** matched Vector's `97.9%` Recall@3, `100.0%` Recall@5, and `0.921` multi-hop nDCG@3—eliminating RRF's `paraphrase` (`75.0%` → `100.0%`) and `multi` (`79.2%` → `91.7%`) regressions—while preserving exact lexical matching from BM25 and simple, debuggable `50:50` weights.
