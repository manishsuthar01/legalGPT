import React from "react";
import Link from "next/link";
import { BookOpen, ArrowRight, Sparkles } from "lucide-react";
import { glossaryData } from "@/data/seo/glossary";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";
import { GlossarySearchFilter } from "./GlossarySearchFilter";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

export const metadata = createMetadata({
  title: "Legal Tech & Contract Glossary — Plain-English Definitions",
  description:
"Demystify complex legal jargon. Explore plain-English definitions and contract examples for indemnification, liability, arbitration, force majeure, and more.",
  path: "/glossary",
  keywords: [
"legal glossary",
"contract terminology",
"plain English legal terms",
"indemnification definition",
"legal jargon explained",
  ],
});

export default function GlossaryHubPage() {
  return (
    <>
      <JsonLd
        schema={getBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Legal Glossary", href: "/glossary" },
        ])}
      />

      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F9FAFB] border border-[#DCE1E8] text-[#4A5568] mb-6 text-xs font-mono tracking-widest uppercase">
              <BookOpen className="w-3.5 h-3.5 text-[#1E429F]" />
              <span>Plain-English Legal Glossary</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0E141D] mb-6">
              Legal Jargon, <br />
              <span className="text-[#583AFE] ">
                Decoded for Humans.
              </span>
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed">
              Lawyers write in dense, archaic terminology that obscures risk. Browse our interactive glossary to understand what these words actually mean in practical business deals.
            </p>
          </div>

          {/* Interactive Search & Alphabet Filter */}
          <GlossarySearchFilter terms={glossaryData} />

          {/* Bottom CTA */}
          <div className="rounded-2xl bg-[#F5F6FA] border border-[#DCE1E8] p-10 text-center">
            <Sparkles className="w-8 h-8 text-[#583AFE] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#0E141D] mb-3">
              Confused by terminology inside an active contract?
            </h2>
            <p className="text-[#4A5568] text-sm max-w-xl mx-auto mb-6">
              Upload the document into LegalGPT. Our interactive RAG assistant explains clauses in plain English and cites governing statutes on demand.
            </p>
            <Link
              href="/app/contracts/mock-id"
              className="inline-flex items-center gap-2 bg-[#583AFE] hover:bg-[#4d32e6] !text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
            >
              <span>Ask LegalGPT AI</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <LegalInfoDisclaimer className="mt-12" />
        </div>
      </div>
    </>
  );
}
