import React from "react";
import Link from "next/link";
import {
  Scale,
  Clock,
  DollarSign,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/InternalLinking";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

export const metadata = createMetadata({
  title: "LegalGPT vs Traditional Law Firms — Cost, Speed & Review Accuracy",
  description:
"Compare LegalGPT AI contract analysis with hiring an outside corporate law firm. Analyze turnaround velocity, hourly billable costs ($800/hr vs 100% Free AI), and discover the hybrid AI-first legal workflow.",
  path: "/compare/legalgpt-vs-lawyers",
  keywords: [
"LegalGPT vs law firms",
"AI contract review vs attorney",
"law firm hourly rates contract review",
"cheaper alternative to corporate lawyer",
"hybrid AI legal workflow",
  ],
});

export default function LegalGptVsLawyersPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Comparisons", href: "/compare" },
    { label: "LegalGPT vs Law Firms", href: "/compare/legalgpt-vs-lawyers" },
  ];

  const faqs = [
    {
      question: "Can LegalGPT replace my outside corporate law firm?",
      answer:
"No. LegalGPT is designed to automate routine contract triage, preliminary redlining, and risk detection. For high-stakes M&A, patent filings, or active courtroom disputes, you should always consult licensed legal counsel.",
    },
    {
      question: "How can a startup use LegalGPT before sending a draft to a lawyer?",
      answer:
"By flagging common red flags (unilateral indemnity, perpetual terms, missing liability caps) and reviewing plain-English summaries beforehand, founders can organize questions and walk into legal counsel reviews better prepared.",
    },
    {
      question: "Does LegalGPT carry legal malpractice insurance?",
      answer:
"No. LegalGPT is an advanced software analysis platform, not a law firm. Law firms charge premium rates in part to carry substantial malpractice insurance policies.",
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
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 mb-6 text-xs font-mono">
              <Scale className="w-3.5 h-3.5" />
              <span>Direct Comparison • Cost &amp; Velocity</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0E141D] mb-6 leading-tight">
              LegalGPT vs Traditional Law Firms: <br />
              <span className="text-[#583AFE] ">
                The Honest Breakdown
              </span>
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed">
              Paying a corporate law firm $800/hr to redline a 5-page NDA or vendor MSA is inefficient for modern startups. Here is a direct breakdown of costs, turnaround times, and how high-growth companies use a hybrid &ldquo;AI First, Attorney Final&rdquo; approach.
            </p>
          </div>

          {/* Key Metric Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center mb-4">
                <Clock className="w-5 h-5 text-[#1E429F]" />
              </div>
              <h3 className="text-xs font-mono uppercase text-[#4A5568] mb-1">Turnaround Velocity</h3>
              <div className="text-2xl font-bold text-[#0E141D] mb-2">30s vs 5 Days</div>
              <p className="text-[#4A5568] text-xs leading-relaxed">
                LegalGPT returns a line-by-line risk report in under 30 seconds. Law firms typically require 3 to 7 business days to return initial redlines.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
                <DollarSign className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-xs font-mono uppercase text-[#4A5568] mb-1">Cost Per Review</h3>
              <div className="text-2xl font-bold text-[#0E141D] mb-2">Free vs $2,500+</div>
              <p className="text-[#4A5568] text-xs leading-relaxed">
                Law firm reviews average 2–4 billable hours ($1,200–$3,500). LegalGPT is 100% free with unlimited workspace contract audits and interactive tools.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5 text-indigo-700" />
              </div>
              <h3 className="text-xs font-mono uppercase text-[#4A5568] mb-1">Ideal Workflow</h3>
              <div className="text-2xl font-bold text-[#0E141D] mb-2">Hybrid AI Triage</div>
              <p className="text-[#4A5568] text-xs leading-relaxed">
                Use LegalGPT to flag common clause risks for discussion first, then take complex, binding decisions to licensed counsel.
              </p>
            </div>
          </div>

          {/* Side-by-Side Detailed Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
            {/* Column 1: Where Traditional Law Firms Win */}
            <div className="rounded-3xl bg-[#F9FAFB] border border-[#DCE1E8] p-8">
              <div className="flex items-center gap-2.5 mb-4 text-amber-700">
                <Scale className="w-5 h-5" />
                <h2 className="text-xl font-bold text-[#0E141D]">When to Hire a Law Firm</h2>
              </div>
              <p className="text-[#4A5568] text-xs leading-relaxed mb-6">
                Certain high-stakes legal situations strictly require human judgment, bespoke regulatory structuring, and professional liability coverage:
              </p>

              <div className="space-y-4 text-xs text-[#4A5568]">
                <div className="p-4 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0E141D] block mb-0.5">High-Stakes M&amp;A &amp; Financings ($1M+)</strong>
                    Complex equity financings, venture debt, and company sales involve bespoke tax structuring that demands certified legal specialists.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0E141D] block mb-0.5">Live Courtroom Litigation &amp; Disputes</strong>
                    If you are being sued or initiating a lawsuit, only licensed attorneys can represent your company in court.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0E141D] block mb-0.5">Attorney-Client Privileged Communications</strong>
                    Discussions with your retained attorney are protected by legal evidentiary privilege in court proceedings.
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Where LegalGPT Wins */}
            <div className="rounded-3xl bg-[#F9FAFB] border border-[#C7D2FE] p-8">
              <div className="flex items-center gap-2.5 mb-4 text-[#1E429F]">
                <Sparkles className="w-5 h-5" />
                <h2 className="text-xl font-bold text-[#0E141D]">When to Use LegalGPT</h2>
              </div>
              <p className="text-[#4A5568] text-xs leading-relaxed mb-6">
                For routine, high-volume day-to-day contract analysis, LegalGPT outperforms traditional retainers on speed, accessibility, and cost:
              </p>

              <div className="space-y-4 text-xs text-[#4A5568]">
                <div className="p-4 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#583AFE] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0E141D] block mb-0.5">Instant Pre-Signature Risk Triage</strong>
                    Scan 40-page SaaS agreements, MSAs, and NDAs in 30 seconds before signing or forwarding to your team.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#583AFE] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0E141D] block mb-0.5">Redline Replacement Language Ideas</strong>
                    Get AI-suggested counter-proposals for indemnity, liability caps, and termination clauses to review with your counsel.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F0F2F5] border border-[#ECEEF2] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#583AFE] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0E141D] block mb-0.5">Negotiation Leverage &amp; Talking Points</strong>
                    Understand the exact business impact of every clause with plain-English summaries so you can negotiate with confidence.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* The Hybrid Workflow */}
          <div className="rounded-3xl bg-[#F5F6FA] border border-[#C7D2FE] p-10 mb-20">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-4">
              The Winning Formula: The &ldquo;AI-First, Attorney-Final&rdquo; Workflow
            </h2>
            <p className="text-[#4A5568] text-sm max-w-3xl mb-8 leading-relaxed">
              Fast-moving startups don&apos;t abandon lawyers—they prepare better questions for them. Here is how teams use AI-assisted review alongside counsel:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#4A5568]">
              <div className="p-5 rounded-2xl bg-[#F0F2F5] border border-[#ECEEF2]">
                <span className="text-[#583AFE] font-mono font-bold text-sm block mb-2">Step 1: Automated Triage</span>
                <p className="leading-relaxed">
                  Run the counterparty&apos;s contract through LegalGPT. Flag missing liability caps, unilateral terms, and governing law references for further review.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F0F2F5] border border-[#ECEEF2]">
                <span className="text-[#583AFE] font-mono font-bold text-sm block mb-2">Step 2: Organize Notes</span>
                <p className="leading-relaxed">
                  Review LegalGPT&apos;s suggested replacement wording as informational talking points to clarify your commercial priorities.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F0F2F5] border border-[#ECEEF2]">
                <span className="text-[#583AFE] font-mono font-bold text-sm block mb-2">Step 3: Attorney Review</span>
                <p className="leading-relaxed">
                  Share your draft and priority questions with a licensed attorney to verify statutory enforceability before signing.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#DCE1E8] flex flex-wrap items-center justify-between gap-4">
              <span className="text-[#0E141D] font-semibold text-sm">
                Ready to cut hours of tedious contract review?
              </span>
              <Link
                href="/app/contracts/new"
                className="inline-flex items-center gap-2 bg-[#583AFE] hover:bg-[#4d32e6] !text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
              >
                <span>Upload Contract to LegalGPT</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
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
