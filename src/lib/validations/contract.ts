import { z } from "zod"

export const analyzeContractBodySchema = z.object({
    contractId: z.string().uuid(),
    userId: z.string().min(1, "User ID is required"),
    filePath: z.string().min(1, "File path is required"),
    country: z.string().min(1).max(80),
    fileName: z.string().max(255).optional(),
})

export type AnalyzeContractBodySchema = z.infer<typeof analyzeContractBodySchema>;

