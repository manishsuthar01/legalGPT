import { supabaseAdmin } from "@/utils/supabase/admin";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { AnalysisState } from "../../types/analysis";

export const embedContracNode = async (state: AnalysisState): Promise<Partial<AnalysisState>> => {
    const startTime = Date.now();
    console.log(`[embedContracNode] Embedding clauses for contract: ${state.contractId}`);

    try {
        if (!state.clauses || state.clauses.length === 0) {
            console.warn("[embedContracNode] Warning: No clauses found to embed. Skipping.");
            return { status: "processing" };
        }

        console.log(`[embedContracNode] Preparing to embed ${state.clauses.length} clauses...`);

        const embeddings = new GoogleGenerativeAIEmbeddings({
            apiKey: process.env.GEMINI_API_KEY,
            model: "gemini-embedding-001",
        });

        const targetContractId = state.contractId && state.contractId !== "new" && state.contractId !== "default-contract"
            ? state.contractId
            : crypto.randomUUID();

        const vectors = await embeddings.embedDocuments(
            state.clauses.map((clause) => clause.text)
        );

        const rows = state.clauses.map((clause, index) => ({
            contract_id: targetContractId,
            content: clause.text,
            metadata: {
                contractId: targetContractId,
                contract_id: targetContractId,
                source: clause.source,
                chunk_index: clause.chunk_index,
            },
            embedding: vectors[index],
        }));

        const { error } = await supabaseAdmin.from("clauses").insert(rows);
        if (error) {
            throw new Error(`Failed to insert embedded clauses: ${error.message}`);
        }

        console.log(`[embedContracNode] Successfully stored ${rows.length} clauses in Supabase in ${(Date.now() - startTime) / 1000}s`);

        return {
            status: "processing"
        };

    } catch (error) {
        console.error("[embedContracNode] Error embedding clauses:", error);
        return {
            status: "failed",
        };
    }
}
