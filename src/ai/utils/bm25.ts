export interface TokenizerOptions {
    stopwords?: Set<string>;
    minLength?: number;
}
export interface bm25Payload {
    data: string[];
    query: string,
    tokenizerOptions?: TokenizerOptions
}

export const DEFAULT_STOPWORDS = new Set([
    "a", "an", "and", "are", "as", "at", "be", "but", "by",
    "for", "if", "in", "into", "is", "it", "of", "on", "or",
    "such", "that", "the", "their", "then", "there", "these",
    "they", "this", "to", "was", "will", "with",
]);

export function Tokenizer(text: string, options: TokenizerOptions = {}): string[] {
    if (!text || !text.trim()) {
        return [];
    }

    const stopwords = options.stopwords ?? DEFAULT_STOPWORDS;
    const minLength = options.minLength ?? 2;

    const rawTokens = text
        .toLowerCase()
        .replace(/(\d),(\d)/g, "$1$2")
        .replace(/\$/g, "")
        .replace(/[^\w.-]+/g, " ")
        .split(/\s+/);

    const tokens: string[] = [];

    for (const raw of rawTokens) {
        const token = raw.replace(/^[.-]+|[.-]+$/g, "");
        if (!token) continue;
        if (token.length < minLength && !/^\d+$/.test(token)) continue;
        if (stopwords.has(token)) continue;
        tokens.push(token);
    }

    return tokens;
}
// bm25 algo

export class bm25Index {
    private k1 = 1.2;
    private b = 0.75;
    private docs: string[];
    private docLengths: number[] = [];
    private avgDocLength = 0;
    private termFreqs: Array<Map<string, number>> = [];
    private docFreq = new Map<string, number>();

    constructor(documents: string[], tokenizerOptions?: TokenizerOptions) {
        this.docs = documents;
        let totalLength = 0;

        for (const doc of this.docs) {
            const tokens = Tokenizer(doc, tokenizerOptions);
            this.docLengths.push(tokens.length);
            totalLength += tokens.length;

            const freq = new Map<string, number>();
            for (const token of tokens) {
                freq.set(token, (freq.get(token) ?? 0) + 1);
            }
            this.termFreqs.push(freq);

            for (const uniqueToken of freq.keys()) {
                this.docFreq.set(uniqueToken, (this.docFreq.get(uniqueToken) ?? 0) + 1);
            }
        }

        this.avgDocLength = this.docs.length > 0 ? totalLength / this.docs.length : 0;
    }

    private idf(queryToken: string): number {
        const N = this.docs.length;
        const df = this.docFreq.get(queryToken) ?? 0;
        if (df === 0 || N === 0) return 0;
        return Math.log(1 + (N - df + 0.5) / (df + 0.5));
    }

    search(query: string, topK = 15, tokenizerOptions?: TokenizerOptions): Array<{ index: number; score: number; matchedTerms: string[] }> {
        if (this.docs.length === 0 || this.avgDocLength === 0) {
            return [];
        }

        const queryTerms = Array.from(new Set(Tokenizer(query, tokenizerOptions)));
        if (queryTerms.length === 0) {
            return [];
        }

        const results: Array<{ index: number; score: number; matchedTerms: string[] }> = [];

        for (let i = 0; i < this.docs.length; i++) {
            const dl = this.docLengths[i];
            if (dl === 0) continue;

            const tfMap = this.termFreqs[i];
            const lengthPenalty = 1 - this.b + this.b * (dl / this.avgDocLength);

            let score = 0;
            const matchedTerms: string[] = [];

            for (const term of queryTerms) {
                const tf = tfMap.get(term) ?? 0;
                if (tf === 0) continue;

                matchedTerms.push(term);
                const numerator = tf * (this.k1 + 1);
                const denominator = tf + this.k1 * lengthPenalty;
                score += this.idf(term) * (numerator / denominator);
            }

            if (score > 0) {
                results.push({ index: i, score, matchedTerms });
            }
        }

        results.sort((a, b) => b.score - a.score);
        return results.slice(0, topK);
    }
}


