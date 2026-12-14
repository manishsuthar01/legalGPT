import { z } from "zod";

export const chatBodySchema = z.object({
    message: z.string().trim().min(1, "Message is required").max(8000),
    userId: z.string().optional(),
    sessionId: z.string().uuid().nullable().optional(),
});

export type ChatBodySchema = z.infer<typeof chatBodySchema>;
