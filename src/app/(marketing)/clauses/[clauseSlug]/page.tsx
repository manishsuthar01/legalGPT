import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Layers,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Copy,
} from "lucide-react";
import {
  clausesData,
  getClauseBySlug,
  getAllClauseSlugs,
} from "@/data/seo/clauses";
import { getContractBySlug } from "@/data/seo/contracts";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo/json-ld";
import {
  Breadcrumbs,
  RelatedClausesSection,
  RelatedContractsSection,
} from "@/components/seo/InternalLinking";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

interface PageProps {
  params: Promise<{ clauseSlug: string }>;
}

export async function generateStaticParams() {
  return getAllClauseSlugs().map((slug) => ({
    clauseSlug: slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { clauseSlug } = await params;
  const clause = getClauseBySlug(clauseSlug);

  if (!clause) {
    return createMetadata({
      title: "Clause Not Found",
      description: "The requested legal clause guide could not be found.",
      path: `/clauses/${clauseSlug}`,
      noindex: true,
    });
  }

  return createMetadata({
    title: `${clause.name}: Definition, Red Flags & Safer Replacement Language`,
    description: `${clause.name} breakdown: Learn what it means, why it matters, aggressive traps to watch for, and protective counter-clause wording.`,
    path: `/clauses/${clause.slug}`,
    keywords: [
      clause.name,
      `${clause.name} example`,
      `${clause.name} red flags`,
      `${clause.name} risk`,
      `${clause.name} alternative language`,
"contract clause redlines",
    ],
  });
}

export default async function ClauseDetailPage({ params }: PageProps) {
  const { clauseSlug } = await params;
  const clause = getClauseBySlug(clauseSlug);

  if (!clause) {
    notFound();
  }

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Clauses", href: "/clauses" },
    { label: clause.name, href: `/clauses/${clause.slug}` },
  ];

  return (
    <>
      <JsonLd schema={getBreadcrumbSchema(breadcrumbs)} />
      <JsonLd schema={getFaqSchema(clause.faqs)} />

      <div className="py-16 md:py-24 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbs} />

          {/* Hero Header */}
          <div className="max-w-3xl mb-16">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs font-mono text-[#583AFE] bg-[#EEF2FF] px-3 py-1 rounded-full border border-[#C7D2FE] uppercase">
                {clause.category}
              </span>
              <span
                className={`text-xs font-mono uppercase px-3 py-1 rounded-full ${
                  clause.riskLevel === "high"
                    ? "bg-red-50 border border-red-200 text-red-700"
                    : "bg-amber-50 border border-amber-200 text-amber-800"
                }`}
              >
                {clause.riskLevel} Risk Severity
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0E141D] mb-6 leading-tight">
              {clause.name}
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed mb-6">
              {clause.whyItMatters}
            </p>
          </div>

          {/* Definition Box */}
          <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-8 mb-16">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[#583AFE] mb-3">
              Plain-English Definition
            </h2>
            <p className="text-[#0E141D] text-base sm:text-lg leading-relaxed">
              {clause.definition}
            </p>
          </div>

          {/* Side-by-Side Clause Comparison */}
          <section className="mb-20">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0E141D] mb-3">
                Standard vs. Protective Language
              </h2>
              <p className="text-[#4A5568] text-xs sm:text-sm">
                Compare typical counterparty-favored phrasing against an illustrative balanced alternative for educational reference.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Typical / Aggressive Language */}
              <div className="rounded-2xl bg-[#FFFFFF] border border-red-200 p-8 relative flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono uppercase text-red-600 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Typical Aggressive Language</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#6B7280]">Favor: Counterparty</span>
                  </div>
                  <div className="rounded-xl bg-[#F0F2F5] border border-[#DCE1E8] p-5 font-mono text-xs text-[#374151] leading-relaxed select-all mb-4">
                    {clause.standardLanguageExample}
                  </div>
                </div>
                <p className="text-xs text-[#4A5568] italic">
                  ⚠ Often leaves you exposed to uncapped liabilities or third-party indemnities without defense control.
                </p>
              </div>

              {/* Protective / Safer Alternative */}
              <div className="rounded-2xl bg-white border-2 border-[#1E429F] p-8 relative flex flex-col justify-between shadow-[0_0_30px_rgba(124,92,252,0.15)]">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono uppercase text-[#583AFE] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Illustrative Safer Sample</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#1E429F]">Sample Only</span>
                  </div>
                  <div className="rounded-xl bg-[#EEF2FF]/60 border border-[#C7D2FE] p-5 font-mono text-xs text-[#0E141D] leading-relaxed select-all mb-4">
                    {clause.saferAlternative}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-[#4A5568]">
                  <span className="flex items-center gap-1 text-[#1E429F]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Balanced mutual liability &amp; defense control</span>
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Red Flags To Watch For */}
          <section className="rounded-2xl bg-[#FFFFFF] border border-[#DCE1E8] p-8 mb-20">
            <div className="flex items-center gap-2.5 mb-6 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="text-xl font-bold text-[#0E141D]">
                Dangerous Red Flags in this Clause
              </h2>
            </div>
            <p className="text-[#4A5568] text-xs sm:text-sm mb-6 max-w-2xl">
              If you spot any of these phrases or omissions in your contract, consider reviewing them carefully and consulting a licensed attorney before signing:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {clause.redFlags.map((flag) => (
                <div
                  key={flag}
                  className="rounded-xl bg-[#F0F2F5] border border-[#DCE1E8] p-4 flex items-start gap-3"
                >
                  <span className="w-2 h-2 rounded-full bg-red-600 shrink-0 mt-1.5" />
                  <span className="text-[#4A5568] text-xs leading-relaxed">{flag}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Mid-page CTA */}
          <div className="rounded-2xl bg-[#F5F6FA] border border-[#DCE1E8] p-8 sm:p-10 mb-20 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-[#0E141D] mb-2">
                Need to redline a {clause.name} right now?
              </h2>
              <p className="text-[#4A5568] text-xs sm:text-sm max-w-xl">
                Upload your contract to LegalGPT. Our autonomous multi-agent pipeline spots aggressive variations of this clause and drafts custom substitute language.
              </p>
            </div>
            <Link
              href="/app/contracts/mock-id"
              className="shrink-0 inline-flex items-center gap-2 bg-[#583AFE] hover:bg-[#4d32e6] !text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
            >
              <span>Scan Contract Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* FAQs */}
          <section className="mb-20">
            <div className="flex items-center gap-2 mb-6">
              <HelpCircle className="w-5 h-5 text-[#1E429F]" />
              <h2 className="text-2xl font-bold text-[#0E141D]">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-4">
              {clause.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl bg-[#F9FAFB] border border-[#DCE1E8] p-6"
                >
                  <h3 className="text-[#0E141D] text-base font-semibold mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-[#4A5568] text-sm leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Affected Contracts Cluster */}
          <RelatedContractsSection
            contractSlugs={clause.relatedContractSlugs}
            title="Agreements Containing This Clause"
            description={`Commercial and employment contracts where the ${clause.name} is routinely included and negotiated.`}
          />

          {/* Related Companion Clauses */}
          <RelatedClausesSection
            clauseSlugs={clause.relatedClauseSlugs}
            title="Related Companion Clauses"
            description="When reviewing this provision, check these related clauses to understand how liability is allocated across the agreement."
          />

          <LegalInfoDisclaimer className="mt-16" />
        </div>
      </div>
    </>
  );
}
