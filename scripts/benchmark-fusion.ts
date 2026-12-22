import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { bm25Index } from "../src/ai/utils/bm25.ts";
import { rrf, type Bm25SearchResponse, type RrfClauseInput, type VectorSearchHit } from "../src/ai/utils/rrf.ts";
import { minMaxFusion, minMaxNormalize } from "../src/ai/utils/min-max-fusion.ts";

function computeEntropyStats(normalizedScores: number[]) {
    const n = normalizedScores.length;
    if (n === 0) return { count: 0, entropy: null as number | null, concentration: 0 };
    if (n === 1) return { count: 1, entropy: null as number | null, concentration: 0 };
    const sum = normalizedScores.reduce((acc, s) => acc + (Number.isFinite(s) && s > 0 ? s : 0), 0);
    const probs = sum <= 0 ? new Array<number>(n).fill(1 / n) : normalizedScores.map((s) => (s > 0 ? s / sum : 0));
    let rawH = 0;
    for (const p of probs) if (p > 0) rawH -= p * Math.log(p);
    const H = Math.min(1, Math.max(0, rawH / Math.log(n)));
    return { count: n, entropy: H as number | null, concentration: Math.min(1, Math.max(0, 1 - H)) };
}

function entropyFusion(clauses: RrfClauseInput[], bm25Hits: Bm25SearchResponse[], vectorHits: VectorSearchHit[]) {
    const bm25Items = bm25Hits.map((h) => ({ id: clauses[h.index]?.id ?? "", score: h.score })).filter((x) => x.id);
    const vectorItems = vectorHits.map((v) => ({ id: v.id, score: v.similarity }));
    const bm25Norm = { normalizedById: minMaxNormalize(bm25Items) };
    const vectorNorm = { normalizedById: minMaxNormalize(vectorItems) };
    const bm25Stats = computeEntropyStats(bm25Items.map((x) => bm25Norm.normalizedById.get(x.id) ?? 0));
    const vectorStats = computeEntropyStats(vectorItems.map((x) => vectorNorm.normalizedById.get(x.id) ?? 0));

    let weightBM25 = 0.5;
    let weightVector = 0.5;
    let fallbackReason = "none";

    if (bm25Items.length === 0 && vectorItems.length === 0) fallbackReason = "both_empty";
    else if (bm25Items.length === 0) { weightBM25 = 0; weightVector = 1; fallbackReason = "only_vector"; }
    else if (vectorItems.length === 0) { weightBM25 = 1; weightVector = 0; fallbackReason = "only_bm25"; }
    else if (bm25Items.length < 2 || vectorItems.length < 2) fallbackReason = "single_candidate";
    else if (bm25Stats.concentration + vectorStats.concentration <= 0) fallbackReason = "zero_concentration";
    else {
        weightBM25 = bm25Stats.concentration / (bm25Stats.concentration + vectorStats.concentration);
        weightVector = 1 - weightBM25;
    }

    const results = minMaxFusion(clauses, bm25Hits, vectorHits, {
        topK: clauses.length,
        bm25Weight: weightBM25,
        vectorWeight: weightVector,
    });
    return { results, weightBM25, weightVector, bm25Stats, vectorStats, bm25Norm, vectorNorm, fallbackReason };
}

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

interface PerQueryMetrics {
    recallAt3: number;
    recallAt5: number;
    recallAt10: number;
    precisionAt3: number;
    precisionAt5: number;
    ndcgAt3: number;
    ndcgAt5: number;
    ndcgAt10: number;
    mrr: number;
    hitRateAt5: number;
}

type MethodKey = "bm25" | "vector" | "rrf" | "minMax" | "entropy";

const CANDIDATE_LIMIT = 15;
const RRF_K = 60;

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
        if (!process.env[key]) process.env[key] = val;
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

function computeNdcgAtK(retrievedIds: string[], relSet: Set<string>, k: number): number {
    if (relSet.size === 0) return 0;
    let dcg = 0;
    const limit = Math.min(k, retrievedIds.length);
    for (let i = 0; i < limit; i++) {
        if (relSet.has(retrievedIds[i])) {
            dcg += 1 / Math.log2(i + 2);
        }
    }
    let idcg = 0;
    const idealCount = Math.min(k, relSet.size);
    for (let i = 0; i < idealCount; i++) {
        idcg += 1 / Math.log2(i + 2);
    }
    return idcg === 0 ? 0 : dcg / idcg;
}

function evaluateRanking(retrievedIds: string[], relevantIds: string[]): PerQueryMetrics {
    const relSet = new Set(relevantIds);
    if (relSet.size === 0) {
        return {
            recallAt3: 0,
            recallAt5: 0,
            recallAt10: 0,
            precisionAt3: 0,
            precisionAt5: 0,
            ndcgAt3: 0,
            ndcgAt5: 0,
            ndcgAt10: 0,
            mrr: 0,
            hitRateAt5: 0,
        };
    }

    const hits = (k: number) => retrievedIds.slice(0, k).filter((id) => relSet.has(id)).length;
    const firstRelIdx = retrievedIds.findIndex((id) => relSet.has(id));

    return {
        recallAt3: hits(3) / relSet.size,
        recallAt5: hits(5) / relSet.size,
        recallAt10: hits(10) / relSet.size,
        precisionAt3: hits(3) / 3,
        precisionAt5: hits(5) / 5,
        ndcgAt3: computeNdcgAtK(retrievedIds, relSet, 3),
        ndcgAt5: computeNdcgAtK(retrievedIds, relSet, 5),
        ndcgAt10: computeNdcgAtK(retrievedIds, relSet, 10),
        mrr: firstRelIdx === -1 ? 0 : 1 / (firstRelIdx + 1),
        hitRateAt5: hits(5) > 0 ? 1 : 0,
    };
}

function averageMetrics(list: PerQueryMetrics[]): PerQueryMetrics {
    if (list.length === 0) {
        return evaluateRanking([], []);
    }
    const keys = Object.keys(list[0]) as Array<keyof PerQueryMetrics>;
    const out = {} as PerQueryMetrics;
    for (const k of keys) {
        out[k] = list.reduce((acc, item) => acc + item[k], 0) / list.length;
    }
    return out;
}

function relevantPositions(rankedIds: string[], relevantIds: string[]): Record<string, number | null> {
    const pos: Record<string, number | null> = {};
    for (const relId of relevantIds) {
        const idx = rankedIds.indexOf(relId);
        pos[relId] = idx === -1 ? null : idx + 1;
    }
    return pos;
}

async function main() {
    loadEnvLocal();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is required in .env.local to run vector + fusion benchmark.");
    }

    const rawClauses = JSON.parse(readFileSync("tests/fixtures/cedarline-clauses.json", "utf8")) as RawClause[];
    const evalCases = JSON.parse(readFileSync("tests/fixtures/cedarline-eval.json", "utf8")) as EvalCase[];

    const clauses: RrfClauseInput[] = rawClauses.map((c) => ({
        id: c.id,
        content: `${c.title}: ${c.text}`,
        metadata: { title: c.title },
    }));

    const bm25 = new bm25Index(clauses.map((c) => c.content));

    console.log("Embedding 16 clauses and 18 eval queries via gemini-embedding-001...");
    const clauseEmbeddings = await Promise.all(clauses.map((c) => embedText(c.content, apiKey)));
    const queryEmbeddings = new Map<string, number[]>();
    await Promise.all(
        evalCases.map(async (q) => {
            queryEmbeddings.set(q.id, await embedText(q.query, apiKey));
        })
    );

    const fusionLatencyMs: Record<"rrf" | "minMax" | "entropy", number[]> = {
        rrf: [],
        minMax: [],
        entropy: [],
    };

    const queryDiagnostics: Array<Record<string, unknown>> = [];
    const metricsByMethod: Record<MethodKey, Array<{ category: EvalCase["category"]; metrics: PerQueryMetrics }>> = {
        bm25: [],
        vector: [],
        rrf: [],
        minMax: [],
        entropy: [],
    };
    const unionRecalls: Array<{ category: EvalCase["category"]; recall: number }> = [];

    for (const q of evalCases) {
        const bm25Hits = bm25.search(q.query, CANDIDATE_LIMIT);
        const qVec = queryEmbeddings.get(q.id) ?? [];
        const vectorHits: VectorSearchHit[] = clauses
            .map((c, i) => ({
                ...c,
                similarity: cosineSimilarity(qVec, clauseEmbeddings[i]),
            }))
            .sort((a, b) => {
                if (b.similarity !== a.similarity) return b.similarity - a.similarity;
                return a.id.localeCompare(b.id);
            })
            .slice(0, CANDIDATE_LIMIT);

        const bm25Ids = bm25Hits.map((h) => clauses[h.index].id);
        const vectorIds = vectorHits.map((v) => v.id);
        const unionSet = new Set([...bm25Ids, ...vectorIds]);

        // Strategy 1: Existing RRF (full candidate list before truncation)
        const tRrf0 = performance.now();
        const rrfFull = rrf(clauses, bm25Hits, vectorHits, clauses.length, RRF_K);
        fusionLatencyMs.rrf.push(performance.now() - tRrf0);
        const rrfIds = rrfFull.map((r) => r.id);

        // Strategy 2: Min-Max 0.5/0.5 (full candidate list before truncation)
        const tMm0 = performance.now();
        const minMaxResults = minMaxFusion(clauses, bm25Hits, vectorHits, { topK: clauses.length });
        fusionLatencyMs.minMax.push(performance.now() - tMm0);
        const minMaxIds = minMaxResults.map((r) => r.id);

        // Strategy 3: Shannon Entropy Dynamic Weighting
        const tEnt0 = performance.now();
        const entropyOut = entropyFusion(clauses, bm25Hits, vectorHits);
        fusionLatencyMs.entropy.push(performance.now() - tEnt0);
        const entropyIds = entropyOut.results.map((r) => r.id);

        const perQueryMetrics: Record<MethodKey, PerQueryMetrics> = {
            bm25: evaluateRanking(bm25Ids, q.relevant_ids),
            vector: evaluateRanking(vectorIds, q.relevant_ids),
            rrf: evaluateRanking(rrfIds, q.relevant_ids),
            minMax: evaluateRanking(minMaxIds, q.relevant_ids),
            entropy: evaluateRanking(entropyIds, q.relevant_ids),
        };

        if (q.relevant_ids.length > 0) {
            const unionHits = q.relevant_ids.filter((id) => unionSet.has(id)).length;
            unionRecalls.push({ category: q.category, recall: unionHits / q.relevant_ids.length });
            for (const m of Object.keys(metricsByMethod) as MethodKey[]) {
                metricsByMethod[m].push({ category: q.category, metrics: perQueryMetrics[m] });
            }
        }

        queryDiagnostics.push({
            id: q.id,
            category: q.category,
            query: q.query,
            relevantIds: q.relevant_ids,
            candidateUnionRecall:
                q.relevant_ids.length > 0
                    ? q.relevant_ids.filter((id) => unionSet.has(id)).length / q.relevant_ids.length
                    : null,
            rawBm25Scores: bm25Hits.map((h) => ({ id: clauses[h.index].id, score: h.score })),
            rawVectorScores: vectorHits.map((v) => ({ id: v.id, score: v.similarity })),
            normalizedBm25Scores: Array.from(entropyOut.bm25Norm.normalizedById.entries()).map(([id, score]) => ({
                id,
                score,
            })),
            normalizedVectorScores: Array.from(entropyOut.vectorNorm.normalizedById.entries()).map(([id, score]) => ({
                id,
                score,
            })),
            bm25Entropy: entropyOut.bm25Stats.entropy,
            vectorEntropy: entropyOut.vectorStats.entropy,
            bm25Concentration: entropyOut.bm25Stats.concentration,
            vectorConcentration: entropyOut.vectorStats.concentration,
            weightBM25: entropyOut.weightBM25,
            weightVector: entropyOut.weightVector,
            entropyFallbackReason: entropyOut.fallbackReason,
            rankings: {
                bm25: bm25Ids,
                vector: vectorIds,
                rrf: rrfIds,
                minMax: minMaxIds,
                entropy: entropyIds,
            },
            relevantPositions: {
                bm25: relevantPositions(bm25Ids, q.relevant_ids),
                vector: relevantPositions(vectorIds, q.relevant_ids),
                rrf: relevantPositions(rrfIds, q.relevant_ids),
                minMax: relevantPositions(minMaxIds, q.relevant_ids),
                entropy: relevantPositions(entropyIds, q.relevant_ids),
            },
            metrics: perQueryMetrics,
        });
    }

    const categories: Array<EvalCase["category"]> = ["exact", "paraphrase", "contrast", "multi"];
    const overall: Record<string, unknown> = {};
    for (const m of Object.keys(metricsByMethod) as MethodKey[]) {
        overall[m] = averageMetrics(metricsByMethod[m].map((x) => x.metrics));
    }

    const byCategory: Record<string, unknown> = {};
    for (const cat of categories) {
        const catUnion = unionRecalls.filter((u) => u.category === cat);
        const catResult: Record<string, unknown> = {
            queryCount: catUnion.length,
            candidateUnionRecall: catUnion.reduce((a, b) => a + b.recall, 0) / catUnion.length,
        };
        for (const m of Object.keys(metricsByMethod) as MethodKey[]) {
            const items = metricsByMethod[m].filter((x) => x.category === cat).map((x) => x.metrics);
            catResult[m] = averageMetrics(items);
        }
        byCategory[cat] = catResult;
    }

    const avgLatencyMs = {
        rrf: fusionLatencyMs.rrf.reduce((a, b) => a + b, 0) / fusionLatencyMs.rrf.length,
        minMax: fusionLatencyMs.minMax.reduce((a, b) => a + b, 0) / fusionLatencyMs.minMax.length,
        entropy: fusionLatencyMs.entropy.reduce((a, b) => a + b, 0) / fusionLatencyMs.entropy.length,
    };

    const output = {
        generatedAt: new Date().toISOString(),
        config: {
            corpus: "tests/fixtures/cedarline-clauses.json",
            evalSet: "tests/fixtures/cedarline-eval.json",
            candidateLimit: CANDIDATE_LIMIT,
            rrfK: RRF_K,
            bm25: { k1: 1.2, b: 0.75 },
            embeddingModel: "gemini-embedding-001",
            evaluatedQueryCount: unionRecalls.length,
            absentQueryCount: evalCases.length - unionRecalls.length,
        },
        overall,
        overallCandidateUnionRecall: unionRecalls.reduce((a, b) => a + b.recall, 0) / unionRecalls.length,
        avgFusionLatencyMs: avgLatencyMs,
        byCategory,
        queryDiagnostics,
    };

    mkdirSync("docs/benchmarks", { recursive: true });
    writeFileSync("docs/benchmarks/02-fusion-benchmark-results.json", JSON.stringify(output, null, 2));

    console.log("\n=== Overall Fusion Benchmark (Q01-Q16, n=16) ===");
    console.table(
        (["bm25", "vector", "rrf", "minMax", "entropy"] as MethodKey[]).map((m) => {
            const avg = overall[m] as PerQueryMetrics;
            return {
                Method: m,
                "Recall@3": `${(avg.recallAt3 * 100).toFixed(1)}%`,
                "Recall@5": `${(avg.recallAt5 * 100).toFixed(1)}%`,
                "Recall@10": `${(avg.recallAt10 * 100).toFixed(1)}%`,
                "Prec@3": `${(avg.precisionAt3 * 100).toFixed(1)}%`,
                "nDCG@3": avg.ndcgAt3.toFixed(3),
                "nDCG@5": avg.ndcgAt5.toFixed(3),
                MRR: avg.mrr.toFixed(3),
                "Hit@5": `${(avg.hitRateAt5 * 100).toFixed(1)}%`,
            };
        })
    );
    console.log("Saved raw JSON to docs/benchmarks/02-fusion-benchmark-results.json");
}

main();
