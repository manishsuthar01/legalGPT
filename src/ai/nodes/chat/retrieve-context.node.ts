import { ChatState } from "@/ai/types/chat";
import { hybridRetriever } from "@/ai/retrieval/hybrid-retriever";
import { fetchContractClauses } from "@/ai/retrieval/contract-clause-retriever";

const OVERVIEW_KEYWORDS = [
    "explain",
    "summar",
    "overview",
    "what is this",
    "tell me about",
    "review this",
];

function isOverviewQuery(query: string): boolean {
    if (!query) return true;
    const lower = query.toLowerCase();
    return OVERVIEW_KEYWORDS.some((kw) => lower.includes(kw));
}

function mergeUniqueClauses(primary: string[], extra: string[]): string[] {
    const seen = new Set(primary);
    const merged = [...primary];
    for (const clause of extra) {
        if (!seen.has(clause)) {
            merged.push(clause);
            seen.add(clause);
        }
    }
    return merged;
}

function formatContext(clauses: string[]): string {
    return clauses
        .map((clauseText, i) => `[Document Excerpt ${i + 1}]:\n${clauseText}`)
        .join("\n\n---\n\n");
}

export const retrieveContextNode = async (state: ChatState): Promise<Partial<ChatState>> => {
    console.log(`[retrieveContextNode] Fetching clauses for contractId: "${state.contractId}"`);

    if (!state.contractId || state.contractId === "new" || state.contractId === "default-contract") {
        console.warn(`[retrieveContextNode] Invalid contractId: "${state.contractId}", skipping retrieval.`);
        return { retrievedContext: "", status: "success" };
    }

    const messages = state.messages || [];
    const latestMessage = messages[messages.length - 1];
    const query = String(latestMessage?.content || "").trim();

    let retrievedClauses: string[] = [];

    if (query) {
        const hits = await hybridRetriever(query, state.contractId, {
            topK: 5,
            candidateLimit: 15,
            bm25Weight: 0.5,
            vectorWeight: 0.5,
        });
        retrievedClauses = hits.map((h) => h.content);
        console.log(
            `[retrieveContextNode] Hybrid Min-Max returned ${hits.length} clauses:`,
            hits.map((h) => ({
                id: h.id,
                score: Number(h.finalScore.toFixed(4)),
                bm25: Number(h.bm25Raw.toFixed(3)),
                vec: Number(h.vectorRaw.toFixed(3)),
                terms: h.matchedTerms,
            }))
        );
    }

    if (retrievedClauses.length === 0 || isOverviewQuery(query)) {
        const directClauses = await fetchContractClauses(state.contractId);
        const leadingClauses = directClauses.slice(0, 8).map((c) => c.content);
        retrievedClauses = mergeUniqueClauses(retrievedClauses, leadingClauses);
    }

    const combinedContext = formatContext(retrievedClauses);
    console.log(`[retrieveContextNode] Context ready: ${retrievedClauses.length} excerpts (${combinedContext.length} chars)`);

    return {
        retrievedContext: combinedContext,
        status: "success",
    };
};
