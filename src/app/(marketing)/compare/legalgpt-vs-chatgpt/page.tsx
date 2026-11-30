import React from "react";
import Link from "next/link";
import {
  BrainCircuit,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Search,
  Lock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/InternalLinking";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

export const metadata = createMetadata({
  title: "LegalGPT vs ChatGPT & General LLMs — Why Specialized Legal AI Wins",
  description:
"Why raw ChatGPT struggles with 40-page contract analysis. Compare LegalGPT's 9-node LangGraph multi-agent architecture, web statutory context, and contract-scoped vector RAG.",
  path: "/compare/legalgpt-vs-chatgpt",
  keywords: [
"LegalGPT vs ChatGPT",
"can ChatGPT review contracts",
"ChatGPT legal hallucinations",
"specialized legal AI vs Claude",
"AI contract analysis multi-agent",
  ],
});

export default function LegalGptVsChatGptPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Comparisons", href: "/compare" },
    { label: "LegalGPT vs ChatGPT", href: "/compare/legalgpt-vs-chatgpt" },
  ];

  const faqs = [
    {
      question: "Why shouldn't I just paste contracts into ChatGPT or Claude?",
      answer:
"General chatbots lack recursive legal chunking, meaning they lose track of defined terms across long documents. Furthermore, free and consumer tiers of general LLMs may use your proprietary contract disclosures to train future AI models unless strict enterprise opt-outs are configured.",
    },
    {
      question: "How does LegalGPT prevent legal hallucinations?",
      answer:
"LegalGPT uses a 9-node LangGraph workflow that pairs extracted clauses with live web legal research (via Tavily) to verify statutes before passing evidence to two independent agents: a strict Legal Reviewer and a commercial Legal Advisor.",
    },
    {
      question: "How does LegalGPT handle the contracts I upload?",
      answer:
"LegalGPT stores your uploaded documents in your private Supabase workspace so you can revisit reports and chat history, and sends document text to third-party AI APIs (such as Google Gemini and Groq) solely to generate analysis and responses. Because external AI APIs are used and AI can make mistakes, avoid uploading restricted secrets unless authorized and verify outputs with counsel.",
    },
  ];

  return (
    <>
      <JsonLd schema={getBreadcrumbSchema(breadcrumbs)} />
      <JsonLd schema={getFaqSchema(faqs)} />

      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          <Breadcrumbs items={breadcrumbs} />

          {/* Header */}
          <div className="max-w-3xl mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF2FF] border border-[#C7D2FE] text-[#583AFE] mb-6 text-xs font-mono">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Specialized Legal RAG vs Generic AI</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0E141D] mb-6 leading-tight">
              LegalGPT vs ChatGPT: <br />
              <span className="text-[#583AFE] ">
                Why Specialized Architecture Matters
              </span>
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed">
              Pasting a 40-page enterprise contract into a generic chatbot like ChatGPT or Claude seems convenient—until it hallucinates a fake statute, misses a buried indemnity carve-out, or trains on your company&apos;s confidential IP. Here is how LegalGPT is engineered differently.
            </p>
          </div>

          {/* Core Architectural Differences Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center mb-4">
                <Search className="w-5 h-5 text-[#1E429F]" />
              </div>
              <h3 className="text-xs font-mono uppercase text-[#4A5568] mb-1">Citation Grounding</h3>
              <div className="text-2xl font-bold text-[#0E141D] mb-2">Live Statutory Verification</div>
              <p className="text-[#4A5568] text-xs leading-relaxed">
                Generic LLMs guess legal citations from static training weights. LegalGPT conducts live statutory research on every flagged clause to verify enforceable precedent.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mb-4">
                <FileText className="w-5 h-5 text-indigo-700" />
              </div>
              <h3 className="text-xs font-mono uppercase text-[#4A5568] mb-1">Document Scale</h3>
              <div className="text-2xl font-bold text-[#0E141D] mb-2">Hierarchical Chunking</div>
              <p className="text-[#4A5568] text-xs leading-relaxed">
                Chatbots suffer from &ldquo;lost in the middle&rdquo; syndrome on 40-page PDFs. LegalGPT isolates, embeds, and traces each individual clause to its exact definitions.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-xs font-mono uppercase text-[#4A5568] mb-1">Workspace Isolation</h3>
              <div className="text-2xl font-bold text-[#0E141D] mb-2">Scoped Vector Access</div>
              <p className="text-[#4A5568] text-xs leading-relaxed">
                Documents are stored privately in your authenticated workspace and sent to third-party AI APIs solely for analysis, with user-controlled deletion anytime.
              </p>
            </div>
          </div>

          {/* Deep Architectural Teardown */}
          <div className="rounded-3xl bg-[#F9FAFB] border border-[#DCE1E8] p-8 md:p-12 mb-20">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-3">
              The 3 Critical Flaws of Using Generic Chatbots for Legal Work
            </h2>
            <p className="text-[#4A5568] text-xs mb-10 max-w-2xl">
              Why general-purpose foundation models are dangerous when applied to legally binding documents without domain scaffolding.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-[#4A5568]">
              {/* Flaw 1 */}
              <div className="space-y-3">
                <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-700 font-bold font-mono">
                  1
                </div>
                <h3 className="text-base font-bold text-[#0E141D]">The Hallucination Danger</h3>
                <p className="leading-relaxed">
                  General LLMs are trained to generate persuasive text, not truth. In high-profile legal incidents (e.g. Mata v. Avianca), generic models fabricated non-existent judicial decisions and statutory codes.
                </p>
                <div className="p-3 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] text-[11px] text-[#1E429F]">
                  <strong>LegalGPT Defense:</strong> Live web retrieval via Tavily verifies governing statutes before generating review findings.
                </div>
              </div>

              {/* Flaw 2 */}
              <div className="space-y-3">
                <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-700 font-bold font-mono">
                  2
                </div>
                <h3 className="text-base font-bold text-[#0E141D]">Cross-Clause Blindness</h3>
                <p className="leading-relaxed">
                  A limitation of liability clause in Section 11 is completely altered by an uncapped indemnity carve-out buried in Section 18. Generic chatbots review linearly and often miss critical cross-sectional interactions.
                </p>
                <div className="p-3 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] text-[11px] text-[#1E429F]">
                  <strong>LegalGPT Defense:</strong> Multi-node LangGraph splits clauses, maps global dependencies, and scores aggregate contract exposure.
                </div>
              </div>

              {/* Flaw 3 */}
              <div className="space-y-3">
                <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-700 font-bold font-mono">
                  3
                </div>
                <h3 className="text-base font-bold text-[#0E141D]">Lack of Domain Prompt Engineering</h3>
                <p className="leading-relaxed">
                  A generic prompt like &ldquo;review this contract&rdquo; returns vague bullet points. It fails to calculate standard super-caps, identify missing arbitration rules, or evaluate local employment covenants.
                </p>
                <div className="p-3 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] text-[11px] text-[#1E429F]">
                  <strong>LegalGPT Defense:</strong> Two-tier architecture with separate Reviewer (strict auditor) and Advisor (commercial redlines) agents.
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Capability Table */}
          <div className="rounded-3xl bg-[#F9FAFB] border border-[#DCE1E8] p-8 md:p-10 mb-20 overflow-x-auto">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-2">Direct Technical Comparison</h2>
            <p className="text-[#4A5568] text-xs mb-8">Detailed architectural specifications.</p>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DCE1E8] text-[#4A5568] font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Feature</th>
                  <th className="py-3 px-4">ChatGPT / Claude (Standard)</th>
                  <th className="py-3 px-4 text-[#583AFE] font-bold">LegalGPT Specialized Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2] text-[#4A5568]">
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Architecture</td>
                  <td className="py-3.5 px-4">Single conversational LLM prompt</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">9-node LangGraph Multi-Agent Pipeline</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">External Legal Verification</td>
                  <td className="py-3.5 px-4 text-red-700">None (static pre-training data)</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">Tavily Search + Statutory Grounding</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Clause Risk Scoring</td>
                  <td className="py-3.5 px-4 text-red-700">Subjective text descriptions</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">0–100 Quantitative Aggregate Risk Metric</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Replacement Language</td>
                  <td className="py-3.5 px-4">Generic summaries</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">AI-drafted balanced redline suggestions</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Data &amp; AI Processing</td>
                  <td className="py-3.5 px-4 text-amber-700">Consumer cloud prompts</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">Private workspace + third-party AI APIs</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* CTA */}
          <div className="rounded-3xl bg-[#F5F6FA] border border-[#C7D2FE] p-10 text-center mb-20">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-3">
              Experience the Multi-Agent Legal Difference
            </h2>
            <p className="text-[#4A5568] text-sm max-w-xl mx-auto mb-6 leading-relaxed">
              Stop guessing with generic chatbots. Upload your contract to LegalGPT for grounded risk detection, verified citations, and instant redlines.
            </p>
            <Link
              href="/app/contracts/new"
              className="inline-flex items-center gap-2 bg-[#583AFE] hover:bg-[#4d32e6] !text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
            >
              <span>Scan Contract in LegalGPT</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* FAQs */}
          <section className="border-t border-[#DCE1E8] pt-14 mb-14">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-6">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {faqs.map((faq) => (
                <div key={faq.question} className="p-6 rounded-2xl bg-[#F9FAFB] border border-[#DCE1E8]">
                  <h3 className="text-[#0E141D] text-sm font-semibold mb-2">{faq.question}</h3>
                  <p className="text-[#4A5568] text-xs leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <LegalInfoDisclaimer />
        </div>
      </div>
    </>
  );
}
