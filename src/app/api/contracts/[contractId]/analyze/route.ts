import { reserveGuestAnalysis, releaseGuestAnalysis } from "@/server/services/guest-usage";
import { NextRequest, NextResponse } from "next/server";
import { analyzeContractBodySchema } from "@/lib/validations/contract";
import { AnalysisProgressChunk, AnalysisService } from "@/server/services/analysis.service";
import { ContractService } from "@/server/services/contract.service";
import { createClient } from "@/lib/supabase/server";

interface RouteParams {
    contractId: string;
}

export async function POST(req: NextRequest, { params }: { params: Promise<RouteParams> }) {
    try {
        const supabase = await createClient();

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { contractId: rawContractId } = await params;
        const contractId = rawContractId && rawContractId !== "new" && rawContractId !== "default-contract"
            ? rawContractId
            : crypto.randomUUID();

        const body = await req.json();
        const { filePath, country, fileName } = body;

        // Security: Ensure the file path belongs strictly to the authenticated user
        if (!filePath || typeof filePath !== "string" || !filePath.startsWith(`${user.id}/`) ||
            !/^[a-zA-Z0-9_-]+\.(pdf|docx|txt)$/i.test(filePath.slice(user.id.length + 1))) {
            return NextResponse.json(
                { success: false, error: "Access denied to specified file path" },
                { status: 403 }
            );
        }

        const validateBody = analyzeContractBodySchema.safeParse({
            contractId,
            userId: user.id,
            filePath,
            country,
            fileName,
        });

        if (!validateBody.success) {
            return NextResponse.json(
                { success: false, error: "Invalid request body", details: validateBody.error.format() },
                { status: 400 }
            );
        }

        if (user.is_anonymous && !(await reserveGuestAnalysis(user.id, contractId))) {
            return NextResponse.json({
                error: "Your guest analysis is already in use. Link Google to analyze more contracts.",
            }, { status: 429 });
        }

        const created = await ContractService.createContractRecord({
            id: contractId,
            userId: user.id,
            fileName: fileName || filePath.split('/').pop() || "Contract Document",
            filePath,
            country: country || "US",
            status: "processing",
        });

        if (!created.success) {
            if (user.is_anonymous) await releaseGuestAnalysis(user.id, contractId);
            return NextResponse.json({ error: "Could not start this analysis. Try again." }, { status: 409 });
        }

        let disconnected = false;
        const streamResponse = new ReadableStream<Uint8Array>({
            cancel() { disconnected = true; },
            async start(controller) {
                const encoder = new TextEncoder();

                const handleStream = (chunk: AnalysisProgressChunk) => {
                    const data = JSON.stringify(chunk);
                    if (!disconnected) controller.enqueue(encoder.encode(`data: ${data}\n\n`));
                };

                // Immediately emit initial progress event to establish live stream feedback
                handleStream({
                    type: "progress",
                    node: "text-extract-node",
                    message: "Extracting contract text...",
                });

                try {
                    const result = await AnalysisService.runAnalysis(
                        contractId,
                        user.id,
                        filePath,
                        country,
                        handleStream
                    );

                    // Persist analysis report and update contract status in database
                    const saved = await ContractService.updateContractAnalysis({
                        contractId,
                        status: "completed",
                        riskScore: result.data.riskScore,
                        overallRisk: result.data.overallRisk,
                        analysisResult: result.data,
                    });

                    if (!saved.success) throw new Error("Failed to save report");
                    if (!disconnected) {
                        const payload = JSON.stringify({ status: "DONE", contractId, data: result.data });
                        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                    }
                } catch {
                    await ContractService.updateContractStatus(contractId, "failed");
                    if (user.is_anonymous) await releaseGuestAnalysis(user.id, contractId);
                    if (!disconnected) {
                        const payload = JSON.stringify({ status: "error", message: "Analysis failed. Check the file and try again." });
                        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                    }
                } finally {
                    if (!disconnected) controller.close();
                }
            }
        });

        return new NextResponse(streamResponse, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "private, no-store",
                "Connection": "keep-alive",
            },
        });
    } catch (error) {
        console.error("Analysis route failed:", error);
        return NextResponse.json({ success: false, error: "Failed to trigger analysis" }, { status: 500 });
    }
}