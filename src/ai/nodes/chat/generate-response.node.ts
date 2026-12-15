import { runPromptMessage } from "@/ai/models/llm-runner";
import { chatPrompt } from "@/ai/prompts/chat/chat.prompt";
import { ChatState } from "@/ai/types/chat";

export const generateResponseNode = async (state: ChatState): Promise<Partial<ChatState>> => {
    console.log("[generateResponseNode] Generating response...");

    if (state.status === "failed") {
        console.warn("[generateResponseNode] State is marked failed, skipping LLM invocation.");
        return { status: "failed" };
    }

    try {
        const response = await runPromptMessage({
            prompt: chatPrompt(),
            input: {
                analysisSummary: state.analysisSummary || "No executive summary available.",
                retrievedContext: state.retrievedContext || "No specific clause excerpts retrieved.",
                messages: state.messages,
            },
            provider: "gemini",
            modelOptions: { temperature: 0.2 },
        });

        return {
            status: "success",
            messages: [response],
        };
    } catch (error) {
        console.error("[generateResponseNode] Failed to generate response:", error);
        return { status: "failed" };
    }
};
