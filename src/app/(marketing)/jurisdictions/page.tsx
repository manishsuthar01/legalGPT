import React from "react";
import Link from "next/link";
import {
  Globe,
  Scale,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Landmark,
  CheckCircle2,
  FileCheck,
  Zap,
} from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/InternalLinking";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";
import { jurisdictionsData } from "@/data/seo/jurisdictions";

export const metadata = createMetadata({
  title: "Jurisdiction-Specific Contract Law Guides & Compliance Hub — LegalGPT",
  description:
"Master local contract enforceability, statutory bans, mandatory stamping, and red flags across India, Delaware (US), California, the UK, and European Union.",
  path: "/jurisdictions",
  keywords: [
"contract law by country",
"India contract act compliance",
"Delaware corporate law contracts",
"California Section 16600 non compete",
"UK contract law UCTA reasonableness",
"EU GDPR commercial contract compliance",
"cross border contract review",
  ],
});

export default function JurisdictionsHubPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Jurisdictions", href: "/jurisdictions" },
  ];

  return (
    <>
      <JsonLd schema={getBreadcrumbSchema(breadcrumbs)} />

      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          <Breadcrumbs items={breadcrumbs} />

          {/* Header */}
          <div className="directory-intro">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-paper border border-rule text-body mb-6 text-xs font-mono tracking-widest uppercase">
              <Globe className="w-3.5 h-3.5 text-iris" />
              <span>Global Contract Intelligence</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-ink mb-6">
              Contract Law &amp; Enforceability Across{" "}
              <span className="text-iris ">
                Key Global Jurisdictions.
              </span>
            </h1>
            <p className="text-body text-base sm:text-lg leading-relaxed">
              Commercial contracts are not borderless. What constitutes market-standard boilerplate in Delaware may be strictly void against public policy in California or rendered inadmissible in court without state stamp duty in India. Explore local statutory standards before signing.
            </p>
          </div>

          {/* Jurisdictions Grid */}
          <div className="directory-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {jurisdictionsData.map((jurisdiction) => (
              <div
                key={jurisdiction.slug}
                className="rounded-3xl bg-sheet shadow-2xs border border-rule hover:border-lilac-line p-7 flex flex-col justify-between transition-all duration-300 group hover:shadow-[0_0_30px_rgba(124,92,252,0.08)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl" role="img" aria-label={jurisdiction.name}>
                        {jurisdiction.flag}
                      </span>
                      <div>
                        <h2 className="text-xl font-bold text-ink group-hover:text-iris transition-colors">
                          {jurisdiction.name}
                        </h2>
                        <span className="text-[11px] font-mono text-body">
                          {jurisdiction.countryCode} &bull; {jurisdiction.legalSystem}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-body text-xs sm:text-sm leading-relaxed mb-6">
                    {jurisdiction.shortDescription}
                  </p>

                  {/* Governing Statutes Pill List */}
                  <div className="mb-6">
                    <span className="text-[11px] font-mono uppercase text-body tracking-wider block mb-2.5">
                      Key Statutes &amp; Precedents
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {jurisdiction.keyStatutes.map((statute) => (
                        <span
                          key={statute.code}
                          className="text-[10px] font-mono px-2 py-1 rounded-md bg-wash border border-rule text-body"
                        >
                          {statute.code}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mandatory Execution Preview */}
                  <div className="mb-6 pt-4 border-t border-rule">
                    <span className="text-[11px] font-mono uppercase text-body tracking-wider block mb-2">
                      Mandatory Execution Formalities
                    </span>
                    <ul className="space-y-1.5 text-xs text-body">
                      {jurisdiction.mandatoryRequirements.slice(0, 2).map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href={`/jurisdictions/${jurisdiction.slug}`}
                  className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-sheet hover:bg-ink border border-rule hover:border-ink text-ink hover:text-white text-xs font-semibold transition-all group/btn mt-2"
                >
                  <span>Explore {jurisdiction.name} Guide</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </div>
            ))}
          </div>

          {/* Educational / Why Jurisdiction Matters Section */}
          <div className="rounded-3xl bg-paper border border-rule p-8 md:p-12 mb-20">
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 text-iris text-xs font-mono uppercase tracking-wider mb-2">
                <Landmark className="w-4 h-4" />
                <span>Multi-Jurisdiction Risk Factors</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
                Why Governing Law &amp; Jurisdiction Make or Break Contracts
              </h2>
              <p className="text-body text-sm leading-relaxed">
                A clause that is legally ironclad in New York may trigger statutory fines in San Francisco, prove completely void in Bengaluru, or fail judicial reasonableness in London. Here is why legal AI must be jurisdiction-aware.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-sheet shadow-2xs border border-rule">
                <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-700 mb-4">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3 className="text-ink font-bold text-base mb-2">
                  Non-Waivable Public Policy
                </h3>
                <p className="text-body text-xs leading-relaxed">
                  Clauses like California Section 16600 and Indian Contract Act Section 27 void employee non-compete covenants unconditionally. Including them not only fails in court, but can expose employers to unfair competition and statutory damage claims.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-sheet shadow-2xs border border-rule">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-4">
                  <FileCheck className="w-5 h-5" />
                </div>
                <h3 className="text-ink font-bold text-base mb-2">
                  Stamp Duty &amp; Admissibility
                </h3>
                <p className="text-body text-xs leading-relaxed">
                  In jurisdictions like India, unstamped commercial agreements cannot be admitted into evidence or enforced in arbitration under Section 35 of the Indian Stamp Act until punitive deficit fees (up to 10x) are cleared.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-sheet shadow-2xs border border-rule">
                <div className="w-10 h-10 rounded-xl bg-accent/20 border border-lilac-line flex items-center justify-center text-iris mb-4">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-ink font-bold text-base mb-2">
                  Statutory Reasonableness
                </h3>
                <p className="text-body text-xs leading-relaxed">
                  Under the UK Unfair Contract Terms Act 1977 (UCTA), standard liability caps and negligence waivers are subjected to strict judicial reasonableness tests. Unbalanced caps will be struck down entirely, leaving vendors with uncapped liability.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive CTA Banner */}
          <div className="rounded-3xl bg-wash border border-lilac-line p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="text-xs font-mono uppercase text-iris tracking-widest block mb-2">
                Jurisdiction-Aware AI Review
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-ink mb-3">
                Review Your Contract Against Specific Country Statutes
              </h3>
              <p className="text-body text-sm leading-relaxed">
                LegalGPT uses third-party AI APIs to tailor informational risk summaries around general concepts in Indian, Delaware, California, UK, and EU contract law. Always verify statutory rules against official government sites and consult a licensed attorney.
              </p>
            </div>

            <Link
              href="/app/contracts/new"
              className="px-6 py-3.5 rounded-xl bg-iris hover:bg-iris-deep !text-white text-sm font-semibold transition-all shadow-[0_0_25px_rgba(124,92,252,0.3)] hover:shadow-[0_0_35px_rgba(124,92,252,0.5)] shrink-0 flex items-center gap-2"
            >
              <span>Upload Contract for Review</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <LegalInfoDisclaimer className="mt-12" />
        </div>
      </div>
    </>
  );
}
