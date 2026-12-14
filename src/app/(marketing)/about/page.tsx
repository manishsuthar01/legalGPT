import React from "react";
import Link from "next/link";
import { Scale, Users, Cpu, ShieldCheck, ArrowRight } from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";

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
              <h2 className="text-lg font-bold text-ink mb-2">Clause-by-clause review</h2>
              <p className="text-body text-xs leading-relaxed">
                LegalGPT highlights terms that may affect you, explains what they mean and suggests wording you can compare with the original.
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
                You can revisit or delete contracts in your workspace. Learn how we store files and process your questions in our{" "}
                <Link href="/privacy" className="text-iris underline">privacy policy</Link>.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/app/contracts/new"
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
