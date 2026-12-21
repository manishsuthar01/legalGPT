import { existsSync, readFileSync } from "node:fs";
import { bm25Index } from "../src/ai/utils/bm25.ts";
import { rrf, type RrfClauseInput, type VectorSearchHit } from "../src/ai/utils/rrf.ts";

interface RawClause {
    id: string;
    title: string;
    text: string;
}

interface EvalCase {
    id: string;
    category: "exact" | "paraphrase" | "contrast" | "multi" | "absent";
    query: string;
    relevant_ids: string[];
    reference_answer: string;
}

interface MethodMetrics {
    recallAt3: number;
    recallAt6: number;
    mrrAt6: number;
}

function loadEnvLocal(): void {
    if (!existsSync(".env.local")) return;
    const lines = readFileSync(".env.local", "utf8").split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
        if (!process.env[key]) {
            process.env[key] = val;
        }
    }
}

function cosineSimilarity(a: number[], b: number[]): number {
    if (a.length === 0 || a.length !== b.length) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
}

async function embedText(text: string, apiKey: string): Promise<number[]> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${apiKey}`;
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: "models/gemini-embedding-001",
            content: { parts: [{ text }] },
        }),
    });

    if (!res.ok) {
        throw new Error(`Gemini embed error (${res.status}): ${await res.text()}`);
    }

    const json = (await res.json()) as { embedding?: { values?: number[] } };
    return json.embedding?.values ?? [];
}

function scoreQuery(retrievedIds: string[], relevantIds: string[]): MethodMetrics {
    const relSet = new Set(relevantIds);
    const top3 = retrievedIds.slice(0, 3);
    const top6 = retrievedIds.slice(0, 6);

    const hitsAt3 = top3.filter((id) => relSet.has(id)).length;
    const hitsAt6 = top6.filter((id) => relSet.has(id)).length;

    const firstRelIdx = top6.findIndex((id) => relSet.has(id));
    const mrrAt6 = firstRelIdx === -1 ? 0 : 1 / (firstRelIdx + 1);

    return {
        recallAt3: hitsAt3 / relevantIds.length,
        recallAt6: hitsAt6 / relevantIds.length,
        mrrAt6,
    };
}

function averageMetrics(items: MethodMetrics[]): MethodMetrics {
    if (items.length === 0) return { recallAt3: 0, recallAt6: 0, mrrAt6: 0 };
    const sum = items.reduce(
        (acc, m) => ({
            recallAt3: acc.recallAt3 + m.recallAt3,
            recallAt6: acc.recallAt6 + m.recallAt6,
            mrrAt6: acc.mrrAt6 + m.mrrAt6,
        }),
        { recallAt3: 0, recallAt6: 0, mrrAt6: 0 }
    );
    return {
        recallAt3: sum.recallAt3 / items.length,
        recallAt6: sum.recallAt6 / items.length,
        mrrAt6: sum.mrrAt6 / items.length,
    };
}

function fmt(n: number): string {
    return `${(n * 100).toFixed(1)}%`;
}

async function main() {
    loadEnvLocal();

    const rawClauses = JSON.parse(readFileSync("tests/fixtures/cedarline-clauses.json", "utf8")) as RawClause[];
    const evalCases = JSON.parse(readFileSync("tests/fixtures/cedarline-eval.json", "utf8")) as EvalCase[];

    const clauses: RrfClauseInput[] = rawClauses.map((c) => ({
        id: c.id,
        content: `${c.title}: ${c.text}`,
        metadata: { title: c.title },
    }));

    const bm25 = new bm25Index(clauses.map((c) => c.content));

    const apiKey = process.env.GEMINI_API_KEY;
    let clauseEmbeddings: number[][] | null = null;
    const queryEmbeddings = new Map<string, number[]>();

    if (apiKey) {
        try {
            console.log("Embedding 16 clauses and 18 queries via gemini-embedding-001...");
            clauseEmbeddings = await Promise.all(clauses.map((c) => embedText(c.content, apiKey)));
            await Promise.all(
                evalCases.map(async (q) => {
                    queryEmbeddings.set(q.id, await embedText(q.query, apiKey));
                })
            );
        } catch (err: any) {
            console.warn(`Vector benchmark skipped (${err.message}). Running BM25-only.`);
            clauseEmbeddings = null;
        }
    } else {
        console.warn("GEMINI_API_KEY not found in .env.local. Running BM25-only.");
    }

    const activeCases = evalCases.filter((q) => q.relevant_ids.length > 0);
    const byMethod: Record<"bm25" | "vector" | "hybrid", Array<{ category: string; metrics: MethodMetrics }>> = {
        bm25: [],
        vector: [],
        hybrid: [],
    };

    for (const q of activeCases) {
        const bm25Hits = bm25.search(q.query, 15);
        const bm25Ids = bm25Hits.map((h) => clauses[h.index].id);
        byMethod.bm25.push({ category: q.category, metrics: scoreQuery(bm25Ids, q.relevant_ids) });

        if (clauseEmbeddings) {
            const qVec = queryEmbeddings.get(q.id) ?? [];
            const vectorHits: VectorSearchHit[] = clauses
                .map((c, i) => ({
                    ...c,
                    similarity: cosineSimilarity(qVec, clauseEmbeddings![i]),
                }))
                .sort((a, b) => b.similarity - a.similarity)
                .slice(0, 15);

            const vectorIds = vectorHits.map((v) => v.id);
            const hybridHits = rrf(clauses, bm25Hits, vectorHits, 6, 60);
            const hybridIds = hybridHits.map((h) => h.id);

            byMethod.vector.push({ category: q.category, metrics: scoreQuery(vectorIds, q.relevant_ids) });
            byMethod.hybrid.push({ category: q.category, metrics: scoreQuery(hybridIds, q.relevant_ids) });
        }
    }

    console.log("\n=== Overall Retrieval Benchmark (Q01-Q16) ===");
    const methods: Array<"bm25" | "vector" | "hybrid"> = clauseEmbeddings
        ? ["bm25", "vector", "hybrid"]
        : ["bm25"];

    console.table(
        methods.map((m) => {
            const avg = averageMetrics(byMethod[m].map((x) => x.metrics));
            return {
                Method: m.toUpperCase(),
                "Recall@3": fmt(avg.recallAt3),
                "Recall@6": fmt(avg.recallAt6),
                "MRR@6": avg.mrrAt6.toFixed(3),
            };
        })
    );

    console.log("=== Breakdown by Category (Recall@3) ===");
    const categories = ["exact", "paraphrase", "contrast", "multi"];
    console.table(
        categories.map((cat) => {
            const row: Record<string, string> = { Category: cat };
            for (const m of methods) {
                const items = byMethod[m].filter((x) => x.category === cat).map((x) => x.metrics);
                row[m.toUpperCase()] = fmt(averageMetrics(items).recallAt3);
            }
            return row;
        })
    );
}

main();
