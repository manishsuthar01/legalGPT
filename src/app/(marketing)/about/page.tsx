import React from "react";
import Link from "next/link";
import { Scale, Users, Cpu, ShieldCheck, ArrowRight } from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";
import { LegalInfoDisclaimer } from "@/components/seo/LegalInfoDisclaimer";

export const metadata = createMetadata({
  title: "About LegalGPT — Democratizing Contract Understanding",
  description:
"Learn about LegalGPT's mission: building AI-assisted contract review tools and plain-English legal resources for founders, freelancers, and businesses.",
  path: "/about",
  keywords: [
"about legalgpt",
"legal tech mission",
"AI legal engineering",
"contract review intelligence",
  ],
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        schema={getBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "About Us", href: "/about" },
        ])}
      />

      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          {/* Header */}
          <div className="directory-intro">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-paper border border-rule text-body mb-6 text-xs font-mono tracking-widest uppercase">
              <Scale className="w-3.5 h-3.5 text-iris" />
              <span>Our Mission</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-ink mb-6">
              Making Contract Terms <br />
              <span className="text-iris ">
                Easier to Understand.
              </span>
            </h1>
            <p className="text-body text-base sm:text-lg leading-relaxed">
              Founders, freelancers, and small businesses encounter dense agreements every day containing unfamiliar liability, IP, and indemnity language. LegalGPT helps demystify contract wording before you meet with legal counsel.
            </p>
          </div>

          {/* Core Values */}
          <div className="directory-list grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
            <div className="rounded-2xl bg-sheet shadow-2xs border border-rule p-8">
              <Cpu className="w-8 h-8 text-iris mb-4" />
              <h2 className="text-lg font-bold text-ink mb-2">Structured Multi-Agent AI</h2>
              <p className="text-body text-xs leading-relaxed">
                Rather than relying on a single generic prompt, LegalGPT routes documents through a multi-node LangGraph workflow with clause extraction, web search context, and specialized review and explanation steps powered by third-party AI APIs.
              </p>
            </div>

            <div className="rounded-2xl bg-sheet shadow-2xs border border-rule p-8">
              <Users className="w-8 h-8 text-iris mb-4" />
              <h2 className="text-lg font-bold text-ink mb-2">Built for Accessibility</h2>
              <p className="text-body text-xs leading-relaxed">
                We provide free educational contract guides and preliminary issue-spotting tools so freelancers and startup teams can understand common legal concepts before engaging a licensed attorney.
              </p>
            </div>

            <div className="rounded-2xl bg-sheet shadow-2xs border border-rule p-8">
              <ShieldCheck className="w-8 h-8 text-iris mb-4" />
              <h2 className="text-lg font-bold text-ink mb-2">Transparent Data Handling</h2>
              <p className="text-body text-xs leading-relaxed">
                Your contracts belong to you. Documents are stored privately in your authenticated workspace and transmitted to third-party AI APIs strictly to perform analysis and answer your questions, with deletion available anytime.
              </p>
            </div>
          </div>

          {/* Editorial & AI Ethics */}
          <div className="rounded-2xl bg-paper border border-rule p-10 mb-12 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-ink mb-4">Our Engineering &amp; Legal Principles</h2>
            <div className="space-y-4 text-body text-sm leading-relaxed">
              <p>
                LegalGPT is engineered as an informational issue-spotting and contract-understanding assistant. It combines document parsing with third-party AI APIs and general web search context to highlight potential areas for review.
              </p>
              <p>
                Because AI systems can make mistakes and laws change across jurisdictions, LegalGPT is not a substitute for official statutory sources or a licensed attorney, and it does not establish an attorney-client relationship. Always verify key terms with official government statutes and qualified counsel.
              </p>
            </div>
          </div>

          <div className="max-w-3xl mx-auto mb-16">
            <LegalInfoDisclaimer />
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/app/contracts/mock-id"
              className="inline-flex items-center gap-2 bg-iris hover:bg-iris-deep !text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
            >
              <span>Try LegalGPT Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
