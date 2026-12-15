import { BaseMessage } from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { BasePromptTemplate } from "@langchain/core/prompts";
import { Runnable } from "@langchain/core/runnables";
import { safeParseJsonArray, safeParseJsonObject } from "../utils/json-parser";
import { getResilientLLM, ResilientLLMOptions, SupportedModelProviders } from "./index";

export interface PromptRunnerOptions<TInput extends Record<string, unknown> = Record<string, unknown>> {
    prompt: BasePromptTemplate | Runnable;
    input: TInput;
    provider?: SupportedModelProviders;
    modelOptions?: ResilientLLMOptions;
}

export const getDefaultGeminiModel = (): string => process.env.GEMINI_MODEL || "gemini-2.5-flash";

function buildModel(provider: SupportedModelProviders, modelOptions?: ResilientLLMOptions) {
    const resolvedOptions: ResilientLLMOptions =
        provider === "gemini"
            ? { model: getDefaultGeminiModel(), ...modelOptions }
            : { ...modelOptions };

    return getResilientLLM(provider, resolvedOptions);
}

/**
 * Invokes a prompt against the resilient LLM chain and returns the raw BaseMessage.
 */
export async function runPromptMessage<TInput extends Record<string, unknown> = Record<string, unknown>>(
    options: PromptRunnerOptions<TInput>
): Promise<BaseMessage> {
    const model = buildModel(options.provider ?? "gemini", options.modelOptions);
    const chain = (options.prompt as Runnable).pipe(model);
    return (await chain.invoke(options.input)) as BaseMessage;
}

/**
 * Invokes a prompt against the resilient LLM chain and parses output as a plain string.
 */
export async function runPromptText<TInput extends Record<string, unknown> = Record<string, unknown>>(
    options: PromptRunnerOptions<TInput>
): Promise<string> {
    const model = buildModel(options.provider ?? "gemini", options.modelOptions);
    const chain = (options.prompt as Runnable).pipe(model).pipe(new StringOutputParser());
    return (await chain.invoke(options.input)) as string;
}

/**
 * Invokes a prompt and strictly parses the response as a JSON object.
 * Throws explicitly if the model returns non-JSON output.
 */
export async function runPromptJsonObject<
    TOutput extends Record<string, unknown> = Record<string, unknown>,
    TInput extends Record<string, unknown> = Record<string, unknown>
>(options: PromptRunnerOptions<TInput>): Promise<TOutput> {
    const raw = await runPromptText(options);
    const parsed = safeParseJsonObject<TOutput>(raw);
    if (!parsed) {
        throw new Error(`LLM returned invalid JSON object: ${raw.slice(0, 200)}`);
    }
    return parsed;
}

/**
 * Invokes a prompt and strictly parses the response as a JSON array.
 * Throws explicitly if the model returns non-array / malformed output.
 */
export async function runPromptJsonArray<
    TItem = unknown,
    TInput extends Record<string, unknown> = Record<string, unknown>
>(options: PromptRunnerOptions<TInput>): Promise<TItem[]> {
    const raw = await runPromptText(options);
    const parsed = safeParseJsonArray<TItem>(raw);
    if (parsed.length === 0 && !/\[\s*\]/.test(raw)) {
        throw new Error(`LLM returned invalid or empty JSON array: ${raw.slice(0, 200)}`);
    }
    return parsed;
}
