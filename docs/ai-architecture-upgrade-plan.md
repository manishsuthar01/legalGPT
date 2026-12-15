# LegalGPT AI Architecture Upgrade Plan

**Selected Scope:**
1. **In-App LLM Gateway** (Circuit Breaker, Task-Tier Routing, Multi-Provider Fallbacks, Telemetry)
2. **Hybrid Search (BM25 / Postgres FTS + pgvector + RRF) & Cross-Encoder Reranking**
3. **Chat Memory Fix & Rolling Summary Memory**

> This plan is designed for `legalGpt`'s existing Next.js + LangChain.js + LangGraph + Supabase stack — requiring **zero extra Python/Docker proxy services** and staying 100% compatible with serverless deployment.

---

## 1. Pillar 1: In-App LLM Gateway with Fallback Routing

### Current State & Gaps
In [`src/ai/models/index.ts`](../src/ai/models/index.ts), `getResilientLLM()` already wraps LangChain's `.withFallbacks()` across `gemini` and `groq`, and is used by all 5 LLM nodes:
- [`flag-imp-clauses.node.ts`](../src/ai/nodes/analysis/flag-imp-clauses.node.ts) (`gemini` → `groq`)
- [`plan-research.node.ts`](../src/ai/nodes/analysis/plan-research.node.ts) (`groq` → `gemini`)
- [`legal-reviewer.node.ts`](../src/ai/nodes/analysis/legal-reviewer.node.ts) (`gemini` → `groq`, batched in groups of 4)
- [`legal-advisor.node.ts`](../src/ai/nodes/analysis/legal-advisor.node.ts) (`gemini` → `groq`)
- [`generate-response.node.ts`](../src/ai/nodes/chat/generate-response.node.ts) (`gemini` → `groq`)

**Gaps to fix:**
1. **No circuit breaker / cooldown memory:** Every node/batch still tries the primary provider first (`maxRetries: 1`). When Gemini hits `429` or an outage, *every* batch in `legal-reviewer` and `legal-advisor` wastes latency failing on Gemini before falling back.
2. **Unused providers:** [`glm.ts`](../src/ai/models/glm.ts) (`glm-4-flash`) is wired in `getLLM()` but excluded from `getResilientLLM()`, and [`openai.ts`](../src/ai/models/openai.ts) is empty.
3. **Stacked retry loops:** `plan-research`, `legal-reviewer`, and `legal-advisor` wrap `chain.invoke()` in manual `while (retries > 0)` loops with `delay(1500 * attempt)`, multiplying wait times on top of `.withFallbacks()`.
4. **No task-tier routing:** Simple JSON classification (`flag-imp-clauses`) uses the same tier as deep legal reasoning (`legal-reviewer` / `legal-advisor`).
5. **No centralized telemetry:** No unified logging of which provider served the request, fallback hit rate, latency, or token usage.

### High-Level Architecture

```mermaid
flowchart LR
    Node["AI Node (e.g. legal-reviewer / chat)"] --> Gateway["LLM Gateway (src/ai/gateway/)"]
    Gateway --> Tier{"Task Tier Router\n(fast | reasoning | chat)"}
    Tier --> CB["Circuit Breaker & Cooldown Registry\n(CLOSED -> OPEN 45s -> HALF_OPEN)"]
    CB -->|Healthy Primary| P1["Primary Provider (e.g. Gemini)"]
    CB -->|Primary OPEN / Failed| P2["Fallback 1 (Groq)"]
    P2 -->|Failed| P3["Fallback 2 (GLM / OpenAI-compatible)"]
    P1 & P2 & P3 --> Telemetry["Telemetry Logger\n(provider, model, latencyMs, fallbackUsed)"]
```

### Implementation Design
1. **Create `src/ai/gateway/`:**
   - `circuit-breaker.ts`: Tracks per-provider failure counts and `openUntil` timestamps (e.g., 2 consecutive `429`/`5xx` failures trip the breaker for 45 seconds, then allow 1 `HALF_OPEN` probe).
   - `routing-policy.ts`: Defines task tiers:
     - `fast`: Document verification (`flag-imp-clauses`), research query planning (`plan-research`), and memory summarization (`groq` primary → `gemini-2.5-flash` → `glm-4-flash`).
     - `reasoning`: Clause risk review (`legal-reviewer`) and advisory synthesis (`legal-advisor`) (`gemini-2.5-flash` primary → `groq` → `glm-4-flash` / `openai`).
     - `chat`: Interactive Q&A (`generate-response`) (`gemini-2.5-flash` primary → `groq` → `glm-4-flash`).
   - `index.ts`: Exports `getGatewayLLM(tier, options)` (or `invokeWithGateway()`), filtering out `OPEN` providers when ordering the `.withFallbacks()` chain, and recording latency/fallback events.
2. **Clean up node retry loops:**
   - Replace manual `while (retries > 0)` loops in `plan-research.node.ts`, `legal-reviewer.node.ts`, and `legal-advisor.node.ts` with gateway-managed fallback + JSON-parse retry only when output is malformed.
3. **Keep embeddings pinned:**
   - **Important:** [`embed-contract.node.ts`](../src/ai/nodes/analysis/embed-contract.node.ts) and [`retrieve-context.node.ts`](../src/ai/nodes/chat/retrieve-context.node.ts) use `gemini-embedding-001`. Do **not** fall back across different embedding providers, because differing vector dimensions and embedding spaces will break Supabase `match_clauses` similarity search.

---

## 2. Pillar 2: Hybrid Search (BM25 / Postgres FTS + pgvector + RRF) & Reranking

### Current State & Gaps
- [`src/ai/retrieval/hybrid-retriever.ts`](../src/ai/retrieval/hybrid-retriever.ts) is currently empty.
- [`retrieve-context.node.ts`](../src/ai/nodes/chat/retrieve-context.node.ts) only runs dense vector similarity (`SupabaseVectorStore.similaritySearch(query, 6)`) plus a keyword heuristic (`isOverviewQuery`) that pulls the first 8 clauses.
- **Why this hurts legal Q&A:** Dense embeddings struggle with exact legal references (*"Section 12.4"*, *"30-day cure period"*, *"indemnity cap of \$50,000"*, *"force majeure"*).

### High-Level Architecture (Two-Stage Retrieval)

```mermaid
flowchart TD
    Q["User Question"] --> Embed["Embed Query (gemini-embedding-001)"]
    Q --> FTS["Postgres Full-Text Search (tsvector + GIN)"]
    Embed --> Vec["pgvector Cosine Search (clauses)"]
    FTS -->|Top 20 lexical matches| RRF["Reciprocal Rank Fusion (RRF, k=60)\nin Supabase RPC"]
    Vec -->|Top 20 semantic matches| RRF
    RRF -->|Top 15-20 fused candidates| Rerank["Cross-Encoder Reranker\n(Cohere / Jina API)"]
    Rerank -->|Top 5-6 highest-relevance clauses| Prompt["Chat Prompt Context"]
```

### Why RRF + Reranking?
- **BM25 / Postgres Full-Text Search** ranks exact keyword/section-number matches (`ts_rank_cd` over `tsvector`).
- **pgvector** ranks semantic similarity (`<=>` cosine distance).
- **Reciprocal Rank Fusion (RRF)** merges both without needing to normalize incompatible raw scores:
  $$\text{RRF}(d) = \frac{1}{k + \text{rank}_{\text{FTS}}(d)} + \frac{1}{k + \text{rank}_{\text{vector}}(d)}, \quad k = 60$$
- **Cross-Encoder Reranking** scores `(query, clause)` pairs together (much more accurate than bi-encoder embeddings) to pick the final top 5–6 clauses.

### Implementation Design
1. **Supabase Migration (`supabase/migrations/`):**
   - Add a stored generated `tsvector` column on `clauses` (`to_tsvector('english', content)`) with a `GIN` index.
   - Create a Postgres RPC `match_clauses_hybrid(query_text, query_embedding, target_contract_id, match_count, full_text_weight, semantic_weight, rrf_k)` that filters strictly by `contract_id` and returns the top `match_count` (e.g., `15`) fused candidates.
2. **Implement [`src/ai/retrieval/hybrid-retriever.ts`](../src/ai/retrieval/hybrid-retriever.ts):**
   - Calls `supabaseAdmin.rpc("match_clauses_hybrid", ...)` to get top 15–20 candidates.
   - Calls a cross-encoder reranker (e.g., Cohere `rerank-v3.5` or Jina `jina-reranker-v2-base-multilingual` via `fetch`) to score and select the top 5–6 clauses.
   - **Graceful degradation:** If `RERANKER_API_KEY` is unset or the reranker times out (>1.5s), fall back seamlessly to the RRF-ordered top 6.
3. **Update [`retrieve-context.node.ts`](../src/ai/nodes/chat/retrieve-context.node.ts):**
   - Replace `SupabaseVectorStore.similaritySearch` with `hybridRetrieveClauses()`, while keeping `isOverviewQuery` + `fetchDirectClauses()` for broad summary questions.

---

## 3. Pillar 3: Fixing & Upgrading Chat Memory

### Current State & Bug Found
In [`src/server/services/chat.service.ts`](../src/server/services/chat.service.ts#L68-L73):
```ts
const { data: pastMessages } = await supabaseAdmin
    .from("chat_messages")
    .select("role, content")
    .eq("session_id", targetSessionId)
    .order("created_at", { ascending: true })
    .limit(10);
```
**Bug:** Ordering `ascending: true` with `.limit(10)` returns the **oldest 10 messages** in a session. Once a user sends more than 10 messages, every new turn stops seeing recent messages!

### High-Level Architecture (Sliding Window + Rolling Summary)

```mermaid
flowchart LR
    DB["chat_messages (Supabase)"] -->|Fetch latest N=12\nDESC then reverse| Window["Recent Turns (Verbatim)"]
    Session["chat_sessions.conversation_summary"] --> Summary["Rolling Summary of Older Turns"]
    Window & Summary --> Prompt["Chat Prompt (generateResponseNode)"]
    Prompt -->|After response, if total > 12| Summarize["Async/Background Summarizer\n(Gateway 'fast' tier)"]
    Summarize -->|Update| Session
```

### Implementation Design
1. **Immediate Bug Fix (`chat.service.ts`):**
   - Query with `.order("created_at", { ascending: false }).limit(12)` and `.reverse()` in memory so the LLM always receives the **12 most recent messages** in chronological order.
2. **Rolling Summary Memory (Phase 3B):**
   - Add `conversation_summary TEXT` and `summarized_until TIMESTAMP WITH TIME ZONE` columns to `chat_sessions`.
   - When a session has unsummarized messages older than the latest 12, summarize them into `conversation_summary` using the `fast` LLM Gateway tier.
   - Pass `conversation_summary` alongside `analysisSummary` and the recent 12 messages into `chatGraph` so long contract negotiations retain early context without bloating token usage.

---

## 4. Recommended Implementation Order

| Phase | Scope | Key Files | Verification |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Fix chat history ordering bug (`DESC` + `.reverse()`) | `src/server/services/chat.service.ts` | Send >12 messages in a chat session; verify turn 13 references turn 12. |
| **Phase 2** | Build `src/ai/gateway/` (circuit breaker, tiers, GLM/OpenAI fallback, telemetry) & wire into 5 nodes | `src/ai/gateway/*`, `src/ai/models/index.ts`, `src/ai/nodes/*` | Simulate `429` on primary key; verify circuit trips and subsequent batches route straight to fallback. |
| **Phase 3** | Add Postgres `tsvector` + `match_clauses_hybrid` RPC + `hybrid-retriever.ts` + reranker | `supabase/migrations/*`, `src/ai/retrieval/hybrid-retriever.ts`, `src/ai/nodes/chat/retrieve-context.node.ts` | Test exact-term queries (e.g., section numbers, dollar caps) vs semantic queries in contract chat. |
| **Phase 4** | Add rolling `conversation_summary` to `chat_sessions` | `supabase/migrations/*`, `src/server/services/chat.service.ts`, `src/ai/prompts/chat/chat.prompt.ts` | Verify early-turn facts remain available at turn 20+ without exceeding context window. |

---

## 5. Learning Sources & References

### LLM Gateway, Fallbacks & Circuit Breakers
- **LangChain.js — Fallback Runnables (`.withFallbacks()`):** [https://js.langchain.com/docs/how_to/fallbacks/](https://js.langchain.com/docs/how_to/fallbacks/)
- **Martin Fowler — Circuit Breaker Pattern:** [https://martinfowler.com/bliki/CircuitBreaker.html](https://martinfowler.com/bliki/CircuitBreaker.html)
- **Opossum (Node.js Circuit Breaker reference):** [https://nodeshift.dev/opossum/](https://nodeshift.dev/opossum/)

### Hybrid Search (BM25 / Full-Text + Vector + RRF) & Reranking
- **Supabase — Hybrid Search Guide (Postgres FTS + pgvector + RRF):** [https://supabase.com/docs/guides/ai/hybrid-search](https://supabase.com/docs/guides/ai/hybrid-search)
- **PostgreSQL — Full-Text Search (`tsvector`, `GIN`, `websearch_to_tsquery`):** [https://www.postgresql.org/docs/current/textsearch.html](https://www.postgresql.org/docs/current/textsearch.html)
- **Original Reciprocal Rank Fusion Paper (Cormack, Clarke, Buettcher):** [https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)
- **Cohere Rerank API Documentation:** [https://docs.cohere.com/docs/reranking](https://docs.cohere.com/docs/reranking)
- **Jina AI Reranker Documentation:** [https://jina.ai/reranker/](https://jina.ai/reranker/)

### Conversational Memory & LangGraph State
- **LangChain.js — Chat History & Memory Management:** [https://js.langchain.com/docs/how_to/chatbots_memory/](https://js.langchain.com/docs/how_to/chatbots_memory/)
- **LangGraph.js — Persistence & Checkpointing:** [https://langchain-ai.github.io/langgraphjs/concepts/persistence/](https://langchain-ai.github.io/langgraphjs/concepts/persistence/)
