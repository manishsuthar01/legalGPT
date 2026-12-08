import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Shield,
  Layers,
} from "lucide-react";
import {
  contractsData,
  getContractBySlug,
  getAllContractSlugs,
} from "@/data/seo/contracts";
import { getClauseBySlug } from "@/data/seo/clauses";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo/json-ld";
import {
  Breadcrumbs,
  RelatedClausesSection,
  RelatedContractsSection,
  RelatedJurisdictionsSection,
} from "@/components/seo/InternalLinking";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

interface PageProps {
  params: Promise<{ contractSlug: string }>;
}

export async function generateStaticParams() {
  return getAllContractSlugs().map((slug) => ({
    contractSlug: slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { contractSlug } = await params;
  const contract = getContractBySlug(contractSlug);

  if (!contract) {
    return createMetadata({
      title: "Contract Not Found",
      description: "The requested contract guide could not be found.",
      path: `/contracts/${contractSlug}`,
      noindex: true,
    });
  }

  return createMetadata({
    title: `${contract.title}: Risks, Key Clauses & Negotiation Guide`,
    description: contract.shortDescription,
    path: `/contracts/${contract.slug}`,
    keywords: [
      contract.title,
      `${contract.title} risks`,
      `${contract.title} review`,
      `${contract.title} red flags`,
"contract negotiation AI",
    ],
  });
}

export default async function ContractDetailPage({ params }: PageProps) {
  const { contractSlug } = await params;
  const contract = getContractBySlug(contractSlug);

  if (!contract) {
    notFound();
  }

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Contracts", href: "/contracts" },
    { label: contract.title, href: `/contracts/${contract.slug}` },
  ];

  return (
    <>
      <JsonLd schema={getBreadcrumbSchema(breadcrumbs)} />
      <JsonLd schema={getFaqSchema(contract.faqs)} />

      <div className="py-16 md:py-24 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          {/* Breadcrumb Navigation */}
          <Breadcrumbs items={breadcrumbs} />

          {/* Hero Section */}
          <div className="max-w-3xl mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF2FF] border border-[#C7D2FE] text-[#583AFE] mb-6 text-xs font-mono">
              <FileText className="w-3.5 h-3.5" />
              <span>Contract Teardown Guide</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0E141D] mb-6 leading-tight">
              {contract.title}
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed mb-6">
              {contract.summary}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5568]">
              <span className="font-mono text-[#6B7280]">Target Audience:</span>
              {contract.targetAudience.map((audience) => (
                <span
                  key={audience}
                  className="px-2.5 py-1 rounded-md bg-[#F9FAFB] border border-[#DCE1E8] text-[#4A5568] text-[11px]"
                >
                  {audience}
                </span>
              ))}
            </div>
          </div>

          {/* Quick CTA Card */}
          <div className="rounded-2xl bg-[#F5F6FA] border border-[#C7D2FE] p-6 sm:p-8 mb-16 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(124,92,252,0.15)]">
            <div>
              <h2 className="text-lg font-bold text-[#0E141D] mb-1">
                Have a {contract.title} to review right now?
              </h2>
              <p className="text-[#4A5568] text-xs">
                Upload your document to LegalGPT for an instant risk audit and redline suggestions.
              </p>
            </div>
            <Link
              href="/app/contracts/mock-id"
              className="shrink-0 inline-flex items-center gap-2 bg-[#583AFE] hover:bg-[#4d32e6] !text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
            >
              <span>Scan This Contract</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Critical Clauses Section */}
          <section className="mb-20">
            <div className="flex items-center gap-2.5 mb-6">
              <Layers className="w-5 h-5 text-[#1E429F]" />
              <h2 className="text-2xl font-bold text-[#0E141D]">
                Critical Clauses to Watch In This Contract
              </h2>
            </div>
            <p className="text-[#4A5568] text-sm mb-6 max-w-2xl">
              These provisions carry the highest financial and operational stakes in a {contract.title}. Click any clause for an in-depth breakdown and safer replacement language.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {contract.criticalClauseSlugs.map((clauseSlug) => {
                const clause = getClauseBySlug(clauseSlug);
                if (!clause) return null;
                return (
                  <Link
                    key={clause.slug}
                    href={`/clauses/${clause.slug}`}
                    className="group rounded-xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-6 hover:border-[#2B5EA7] hover:bg-[#F9FAFB] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EEF2FF] text-[#583AFE] border border-[#C7D2FE]">
                          {clause.category}
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase ${
                            clause.riskLevel === "high"
                              ? "text-red-600"
                              : "text-amber-700"
                          }`}
                        >
                          {clause.riskLevel} Risk
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0E141D] mb-2 group-hover:text-[#583AFE] transition-colors">
                        {clause.name}
                      </h3>
                      <p className="text-[#4A5568] text-xs line-clamp-3 leading-relaxed mb-4">
                        {clause.definition}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#583AFE] text-xs font-semibold group-hover:translate-x-1 transition-transform">
                      <span>View Clause Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Common Risks Section */}
          <section className="mb-20">
            <div className="flex items-center gap-2.5 mb-6">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h2 className="text-2xl font-bold text-[#0E141D]">
                Major Contract Risks &amp; Recommendations
              </h2>
            </div>
            <div className="space-y-6">
              {contract.commonRisks.map((risk) => (
                <div
                  key={risk.title}
                  className="rounded-xl bg-[#FFFFFF] border border-[#DCE1E8] p-6 hover:border-[#BAC3D1] transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-bold text-[#0E141D]">{risk.title}</h3>
                    <span
                      className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full ${
                        risk.severity === "high"
                          ? "bg-red-50 border border-red-200 text-red-700"
                          : "bg-amber-50 border border-amber-200 text-amber-800"
                      }`}
                    >
                      {risk.severity} Severity
                    </span>
                  </div>
                  <p className="text-[#4A5568] text-sm leading-relaxed mb-4">
                    {risk.description}
                  </p>
                  <div className="rounded-lg bg-[#F0F2F5] border border-[#DCE1E8] p-4 text-xs text-[#4A5568]">
                    <strong className="text-[#0E141D] block mb-1">
                      Common Negotiation Consideration (Informational):
                    </strong>
                    {risk.recommendation}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Red Flags & Negotiation Tips Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
            {/* Red Flags */}
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCE1E8] p-8">
              <div className="flex items-center gap-2 text-red-600 mb-4">
                <AlertTriangle className="w-5 h-5" />
                <h2 className="text-xl font-bold text-[#0E141D]">Immediate Red Flags</h2>
              </div>
              <ul className="space-y-3 text-[#4A5568] text-xs leading-relaxed">
                {contract.redFlags.map((flag) => (
                  <li key={flag} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0 mt-1.5" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Negotiation Tips */}
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCE1E8] p-8">
              <div className="flex items-center gap-2 text-emerald-700 mb-4">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="text-xl font-bold text-[#0E141D]">Negotiation Playbook</h2>
              </div>
              <ul className="space-y-3 text-[#4A5568] text-xs leading-relaxed">
                {contract.negotiationTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* When to get legal advice */}
          <div className="rounded-xl bg-[#EEF2FF]/60 border border-[#C7D2FE] p-6 mb-20 flex items-start gap-4">
            <Shield className="w-5 h-5 text-[#583AFE] shrink-0 mt-0.5" />
            <div className="text-xs text-[#4A5568] leading-relaxed">
              <strong className="text-[#0E141D] block mb-1">
                When to Seek Licensed Legal Counsel:
              </strong>
              {contract.whenToGetLegalAdvice}
            </div>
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
              {contract.faqs.map((faq) => (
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

          {/* Critical Clauses Cluster */}
          <RelatedClausesSection
            clauseSlugs={contract.criticalClauseSlugs}
            title={`High-Risk Clauses in ${contract.title}`}
            description={`Key provisions that frequently cause disputes, hidden liability, or unfair advantages in ${contract.title} negotiations.`}
          />

          {/* Related Contracts Cluster */}
          <RelatedContractsSection
            contractSlugs={contract.relatedContractSlugs}
            title="Related Commercial Agreements"
            description="Explore guides for complementary contracts often negotiated alongside this agreement."
          />

          {/* Key Jurisdictions Cross-Link */}
          <RelatedJurisdictionsSection
            jurisdictionSlugs={["india", "united-states", "california", "united-kingdom", "european-union"]}
            title={`${contract.title} Enforceability Across Key Jurisdictions`}
            description={`General statutory rules and enforceability considerations that vary when reviewing a ${contract.title} across different countries.`}
          />

          <LegalInfoDisclaimer className="mt-16" />
        </div>
      </div>
    </>
  );
}
