import type { RiskCard, PositiveFinding, MissingClause } from "@/ai/types/analysis";
import { chatGraph } from "@/ai/graph/chat.graph";
import { ChatState } from "@/ai/types/chat";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { HumanMessage, AIMessage, BaseMessage } from "@langchain/core/messages";

export interface ChatContractInput {
    contractId: string;
    userId: string;
    message: string;
    sessionId?: string | null;
}

export interface ChatContractResponse {
    sessionId: string;
    message: {
        id: string;
        role: "assistant";
        content: string;
        created_at: string;
    };
}

export class chatService {
    static async chatWithContract({
        sessionId,
        contractId,
        userId,
        message,
    }: ChatContractInput): Promise<ChatContractResponse> {
        try {
            let targetSessionId: string | null = sessionId || null;

            // 1. Resolve or Create Chat Session
            if (targetSessionId) {
                const { data: session, error } = await supabaseAdmin
                    .from("chat_sessions")
                    .select("id")
                    .eq("id", targetSessionId)
                    .eq("contract_id", contractId)
                    .eq("user_id", userId)
                    .single();

                if (error || !session) {
                    throw new Error("Session not found");
                }
            } else {
                const titleSnippet = message.length > 35 ? `${message.slice(0, 35)}...` : message;
                const { data: newSession, error: sessionError } = await supabaseAdmin
                    .from("chat_sessions")
                    .insert({
                        contract_id: contractId,
                        user_id: userId,
                        title: titleSnippet,
                    })
                    .select("id")
                    .single();

                if (sessionError || !newSession) {
                    console.error("Failed to create chat session:", sessionError);
                    throw new Error("Failed to create chat session");
                }

                targetSessionId = newSession.id;
            }

            // 2. Fetch past conversation history from Supabase for multi-turn context
            const { data: pastMessages } = await supabaseAdmin
                .from("chat_messages")
                .select("role, content")
                .eq("session_id", targetSessionId)
                .order("created_at", { ascending: true })
                .limit(10);

            const historyMessages: BaseMessage[] = (pastMessages || []).map((msg) => {
                if (msg.role === "assistant") {
                    return new AIMessage(msg.content);
                }
                return new HumanMessage(msg.content);
            });

            // 3. Persist the current User Message to Supabase
            const { error: userMsgError } = await supabaseAdmin
                .from("chat_messages")
                .insert({
                    session_id: targetSessionId,
                    role: "user",
                    content: message,
                    status: "completed",
                });

            if (userMsgError) {
                console.error("Failed to record user message:", userMsgError);
            }

            // 4. Fetch Contract Metadata and Analysis Report to ground the assistant
            const [contractRes, reportRes] = await Promise.all([
                supabaseAdmin
                    .from("contracts")
                    .select("file_name, country, status, risk_score, overall_risk")
                    .eq("id", contractId)
                    .eq("user_id", userId)
                    .maybeSingle(),
                supabaseAdmin
                    .from("analysis_reports")
                    .select("summary, overall_risk, risk_score, risk_score_breakdown, risk_cards, positive_findings, missing_clauses")
                    .eq("contract_id", contractId)
                    .maybeSingle()
            ]);

            const contract = contractRes.data;
            if (!contract) throw new Error("Session not found");
            const report = reportRes.data;
            const breakdown = report?.risk_score_breakdown || {};
            const isLegal = breakdown.isLegalDocument !== undefined
                ? Boolean(breakdown.isLegalDocument)
                : !(report?.summary && report.summary.toLowerCase().includes("non-legal document"));
            const docType = breakdown.documentType || (isLegal ? "Legal Contract" : "Non-Legal Document");

            // Format comprehensive analysis overview for prompt context
            let analysisSummaryText = `DOCUMENT INFORMATION:
- File Name: ${contract?.file_name || "Uploaded Document"}
- Jurisdiction: ${contract?.country || "US"}
- Document Classification: ${docType} (${isLegal ? "Legal Agreement" : "Non-Legal Document"})`;

            if (report) {
                analysisSummaryText += `\n\nEXECUTIVE AUDIT SUMMARY:
${report.summary || "No executive summary available."}

RISK METRICS:
- Overall Risk: ${report.overall_risk || "N/A"}
- Risk Score: ${report.risk_score !== undefined ? `${report.risk_score} / 100` : "N/A"}`;

                if (Array.isArray(report.risk_cards) && report.risk_cards.length > 0) {
                    analysisSummaryText += `\n\nIDENTIFIED RISK AREAS:\n` + report.risk_cards.map((c: RiskCard, i: number) =>
                        `${i + 1}. [${(c.severity || "medium").toUpperCase()}] ${c.clauseTitle}: ${c.explanation} (Why it matters: ${c.whyItMatters || "Potential liability"})`
                    ).join("\n");
                }

                if (Array.isArray(report.positive_findings) && report.positive_findings.length > 0) {
                    analysisSummaryText += `\n\nPOSITIVE FINDINGS:\n` + report.positive_findings.map((p: PositiveFinding) =>
                        `- ${p.clauseTitle}: ${p.explanation}`
                    ).join("\n");
                }

                if (Array.isArray(report.missing_clauses) && report.missing_clauses.length > 0) {
                    analysisSummaryText += `\n\nMISSING PROTECTIVE CLAUSES:\n` + report.missing_clauses.map((m: MissingClause) =>
                        `- ${m.title}: ${m.explanation} (Severity: ${m.severity || "medium"})`
                    ).join("\n");
                }
            }

            // 5. Prepare LangGraph Initial State & Execute
            const initialState: ChatState = {
                contractId,
                analysisSummary: analysisSummaryText,
                retrievedContext: "",
                messages: [
                    ...historyMessages,
                    new HumanMessage(message)
                ],
                status: "unknown",
            };

            const result = await chatGraph.invoke(initialState);
            if (result?.status === "failed") {
                throw new Error("Chat graph failed to generate a response");
            }
            const aiMessage = result?.messages?.[result.messages.length - 1];
            const aiResponse = String(aiMessage?.content || "I was unable to analyze the document for this question.");

            // 6. Persist the Assistant Message to Supabase
            const { data: savedAiMessage, error: aiMsgError } = await supabaseAdmin
                .from("chat_messages")
                .insert({
                    session_id: targetSessionId,
                    role: "assistant",
                    content: aiResponse,
                    status: "completed",
                    metadata: {
                        retrievedContext: result?.retrievedContext ? result.retrievedContext.slice(0, 1000) : "",
                    },
                })
                .select("id, created_at")
                .single();

            if (aiMsgError) {
                console.error("Failed to record AI message:", aiMsgError);
            }
            if (!targetSessionId) {
                throw new Error("Session ID could not be resolved");
            }

            return {
                sessionId: targetSessionId,
                message: {
                    id: savedAiMessage?.id || crypto.randomUUID(),
                    role: "assistant",
                    content: aiResponse,
                    created_at: savedAiMessage?.created_at || new Date().toISOString(),
                },
            };
        } catch (error) {
            console.error("Error in chatService.chatWithContract:", error);
            throw error;
        }
    }
}
