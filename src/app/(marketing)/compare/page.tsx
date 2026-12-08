import React from "react";
import Link from "next/link";
import { Scale, BrainCircuit, ArrowRight, ShieldCheck, Zap, DollarSign, Check, X } from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/InternalLinking";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

export const metadata = createMetadata({
  title: "LegalGPT vs Alternatives — AI Contract Review Comparison Hub",
  description:
"Compare LegalGPT against traditional law firm retainers and general LLMs like ChatGPT and Claude. Discover how multi-agent legal RAG helps speed up preliminary contract review.",
  path: "/compare",
  keywords: [
"LegalGPT vs lawyers",
"LegalGPT vs ChatGPT",
"AI contract review comparison",
"contract analysis tools comparison",
"best legal AI software",
  ],
});

export default function CompareHubPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Comparisons", href: "/compare" },
  ];

  return (
    <>
      <JsonLd schema={getBreadcrumbSchema(breadcrumbs)} />

      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          <Breadcrumbs items={breadcrumbs} />

          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F9FAFB] border border-[#DCE1E8] text-[#4A5568] mb-6 text-xs font-mono tracking-widest uppercase">
              <Scale className="w-3.5 h-3.5 text-[#1E429F]" />
              <span>Honest Product Comparisons</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0E141D] mb-6">
              How LegalGPT Compares to <br />
              <span className="text-[#583AFE] ">
                Law Firms &amp; Generic AI.
              </span>
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed">
              Founders and legal teams need to know where specialized legal AI fits into their operations. Explore our honest side-by-side breakdowns to see when to use LegalGPT, when to use ChatGPT, and when to hire an attorney.
            </p>
          </div>

          {/* Feature Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
            {/* Card 1: vs Traditional Lawyers */}
            <div className="rounded-3xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] hover:border-[#C7D2FE] p-8 flex flex-col justify-between transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-6">
                  <Scale className="w-6 h-6 text-amber-700" />
                </div>
                <span className="text-xs font-mono uppercase text-[#4A5568] tracking-wider">
                  Cost &amp; Velocity Comparison
                </span>
                <h2 className="text-2xl font-bold text-[#0E141D] mt-1 mb-3 group-hover:text-[#583AFE] transition-colors">
                  LegalGPT vs Traditional Law Firms
                </h2>
                <p className="text-[#4A5568] text-sm leading-relaxed mb-6">
                  Law firms bill $500–$1,200/hr and take 3–7 business days to review routine contracts. See how LegalGPT assists with fast preliminary issue-spotting for free, helping you prepare before engaging a licensed attorney.
                </p>

                <div className="space-y-2.5 mb-8 text-xs text-[#4A5568] font-mono">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Instant 30-second turnaround vs 3–7 business days</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>100% free access vs $800/hr open-ended attorney bills</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Automated preliminary triage before legal counsel sign-off</span>
                  </div>
                </div>
              </div>

              <Link
                href="/compare/legalgpt-vs-lawyers"
                className="inline-flex items-center justify-between px-5 py-3 rounded-xl bg-[#F9FAFB] bg-white hover:bg-[#583AFE] border border-[#DCE1E8] hover:border-[#583AFE] !text-white hover:!text-[#0E141D] text-xs font-semibold transition-all group/btn"
              >
                <span>Read Full Law Firm Comparison</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Card 2: vs General LLMs */}
            <div className="rounded-3xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] hover:border-[#C7D2FE] p-8 flex flex-col justify-between transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center mb-6">
                  <BrainCircuit className="w-6 h-6 text-[#1E429F]" />
                </div>
                <span className="text-xs font-mono uppercase text-[#4A5568] tracking-wider">
                  Accuracy &amp; RAG Architecture
                </span>
                <h2 className="text-2xl font-bold text-[#0E141D] mt-1 mb-3 group-hover:text-[#583AFE] transition-colors">
                  LegalGPT vs General LLMs (ChatGPT / Claude)
                </h2>
                <p className="text-[#4A5568] text-sm leading-relaxed mb-6">
                  Raw conversational LLMs frequently hallucinate statutory citations, miss cross-clause dependencies in 40-page agreements, and train on user prompts. Learn why our 9-node LangGraph multi-agent pipeline delivers enterprise legal grounding.
                </p>

                <div className="space-y-2.5 mb-8 text-xs text-[#4A5568] font-mono">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Verified live web statutory research &amp; citations</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Contract-scoped vector RAG with private workspace storage</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Two-tier Reviewer + Advisor multi-agent pipeline</span>
                  </div>
                </div>
              </div>

              <Link
                href="/compare/legalgpt-vs-chatgpt"
                className="inline-flex items-center justify-between px-5 py-3 rounded-xl bg-[#F9FAFB] bg-white hover:bg-[#583AFE] border border-[#DCE1E8] hover:border-[#583AFE] !text-white hover:!text-[#0E141D] text-xs font-semibold transition-all group/btn"
              >
                <span>Read Full ChatGPT Comparison</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Quick Matrix Table */}
          <div className="rounded-3xl bg-[#F9FAFB] border border-[#DCE1E8] p-8 md:p-10 mb-20 overflow-x-auto">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-2">
              Feature &amp; Capability Matrix
            </h2>
            <p className="text-[#4A5568] text-xs mb-8">
              At-a-glance comparison across traditional counsel, generic chatbots, and LegalGPT.
            </p>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DCE1E8] text-[#4A5568] font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Capability</th>
                  <th className="py-3 px-4">Traditional Law Firm</th>
                  <th className="py-3 px-4">ChatGPT / Claude (Raw)</th>
                  <th className="py-3 px-4 text-[#583AFE] font-bold">LegalGPT Specialized AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2] text-[#4A5568]">
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Turnaround Speed</td>
                  <td className="py-3.5 px-4">3–7 business days</td>
                  <td className="py-3.5 px-4">15–30 seconds</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">Under 30 seconds</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Average Cost</td>
                  <td className="py-3.5 px-4">$500–$1,200 / hour</td>
                  <td className="py-3.5 px-4">$20 / month</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">100% Free Forever</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Full Contract PDF Chunking</td>
                  <td className="py-3.5 px-4 text-emerald-700">Manual review</td>
                  <td className="py-3.5 px-4 text-red-700">Limited / context truncation</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">Automated clause vectorization</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Verified Legal Web Research</td>
                  <td className="py-3.5 px-4 text-emerald-700">LexisNexis / Westlaw</td>
                  <td className="py-3.5 px-4 text-red-700">Prone to hallucinations</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">Integrated Tavily web verification</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Data &amp; AI Processing</td>
                  <td className="py-3.5 px-4 text-emerald-700">Attorney-client privilege</td>
                  <td className="py-3.5 px-4 text-red-700">Consumer cloud prompts</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">Private workspace + third-party AI APIs</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-[#0E141D] font-medium">Attorney Liability Insurance</td>
                  <td className="py-3.5 px-4 text-emerald-700">Full malpractice insurance</td>
                  <td className="py-3.5 px-4 text-red-700">None (disclaimed)</td>
                  <td className="py-3.5 px-4 text-[#4A5568]">Informational AI only (can make mistakes)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <LegalInfoDisclaimer />
        </div>
      </div>
    </>
  );
}
