import { reserveGuestQuestion } from "@/server/services/guest-usage";
import { createClient } from "@/lib/supabase/server";
import { chatBodySchema } from "@/lib/validations/chat";
import { chatService } from "@/server/services/chat.service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ contractId: string }> }
) {
    try {
        const supabase = await createClient();

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { contractId } = await params;
        if (!contractId || contractId === "new" || contractId === "default-contract") {
            return NextResponse.json(
                { success: false, error: "Please upload and analyze a contract before chatting." },
                { status: 400 }
            );
        }

        const body = await req.json();
        const validateBody = chatBodySchema.safeParse(body);

        if (!validateBody.success) {
            return NextResponse.json(
                { success: false, error: "Invalid request body", details: validateBody.error.format() },
                { status: 400 }
            );
        }

        const { message, sessionId } = validateBody.data;

        const { data: owned, error } = await supabase.from("contracts")
            .select("id").eq("id", contractId).eq("user_id", user.id)
            .eq("status", "completed").maybeSingle();
        if (error || !owned) {
            return NextResponse.json({ error: "Completed contract not found" }, { status: 404 });
        }
        if (user.is_anonymous && !(await reserveGuestQuestion(user.id, contractId))) {
            return NextResponse.json({
                code: "guest_question_limit",
                error: "You’ve used your 5 guest questions. Link Google from the report to keep chatting.",
            }, { status: 429 });
        }

        const result = await chatService.chatWithContract({
            contractId,
            userId: user.id,
            message,
            sessionId,
        });

        return NextResponse.json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error("Chat route error:", error);
        const errorMessage = error instanceof Error && error.message === "Session not found"
            ? error.message : "Could not answer your question. Try again.";
        const status = errorMessage === "Session not found" ? 404 : 500;
        return NextResponse.json({ success: false, error: errorMessage }, { status });
    }
}
