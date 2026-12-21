import "server-only";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { config } from "@/proxy";
export interface ContractClause {
    id: string;
    content: string;
    metadata: Record<string, unknown>;
}

export interface VectorClauseHit extends ContractClause {
    similarity: number;
}

export async function fetchContractClauses(contractId: string): Promise<ContractClause[]> {
    if (!contractId) return [];

    try {
        const { data, error } = await supabaseAdmin
            .from("clauses")
            .select("id, content, metadata")
            .eq("contract_id", contractId)
            .order("id", { ascending: true });

        if (error || !data) {
            console.error("[fetchContractClauses] Supabase error:", error?.message);
            return [];
        }

        return data
            .map((row: any) => ({
                id: String(row.id),
                content: String(row.content ?? "").trim(),
                metadata: (row.metadata as Record<string, unknown>) ?? {},
            }))
            .filter((row: any) => row.content.length > 0);
    } catch (error) {
        console.error("[fetchContractClauses] Unexpected error:", error);
        return [];
    }
}

export async function vectorSearchContractClauses(
    query: string,
    contractId: string,
    topK = 15
): Promise<VectorClauseHit[]> {
    if (!query.trim() || !contractId) return [];

    try {
        const embeddings = new GoogleGenerativeAIEmbeddings({
            apiKey: process.env.GEMINI_API_KEY,
            model: "gemini-embedding-001",
        });

        const queryEmbedding = await embeddings.embedQuery(query);

        // Pass filter_contract_id here instead of filter once match_clauses RPC is updated
        const { data, error } = await supabaseAdmin.rpc("match_clauses", {
            query_embedding: queryEmbedding,
            match_count: topK,
            filter: { contractId },
        });

        if (error || !data) {
            console.error("[vectorSearchContractClauses] RPC error:", error?.message);
            return [];
        }

        return data
            .map((row: any) => ({
                id: String(row.id),
                content: String(row.content ?? "").trim(),
                metadata: (row.metadata as Record<string, unknown>) ?? {},
                similarity: Number(row.similarity ?? 0),
            }))
            .filter((row: VectorClauseHit) => row.content.length > 0);
    } catch (error) {
        console.error("[vectorSearchContractClauses] Unexpected error:", error);
        return [];
    }
}