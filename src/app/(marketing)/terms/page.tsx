import React from "react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";

export const metadata = createMetadata({
  title: "Terms of Service — LegalGPT",
  description: "Terms and conditions governing the use of the LegalGPT contract intelligence platform.",
  path: "/terms",
  noindex: false,
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        schema={getBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Terms of Service", href: "/terms" },
        ])}
      />
      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[800px] mx-auto px-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0E141D] mb-4">Terms of Service</h1>
          <p className="text-[#4A5568] text-xs font-mono mb-12">Last Updated: November 2026</p>

          <div className="space-y-8 text-[#4A5568] text-sm leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">1. Nature of the Service</h2>
              <p>
                LegalGPT is an AI-powered software application designed for informational contract understanding, educational guides, and preliminary clause analysis. LegalGPT is not a law firm, does not provide legal representation, and does not establish an attorney-client relationship.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">2. User Data &amp; Third-Party AI APIs</h2>
              <p>
                You retain ownership of the documents you upload to LegalGPT. To provide workspace history and analysis, uploaded files, extracted clauses, vector embeddings, and chat records are stored in our cloud infrastructure (Supabase), and document text and questions are transmitted to third-party AI and search APIs (such as Google Gemini, Groq, and Tavily) solely to generate your requested analysis. You are responsible for ensuring you have the right to upload documents and transmit them to third-party cloud AI services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">3. Disclaimer of Legal Advice &amp; AI Accuracy</h2>
              <p>
                LegalGPT uses third-party AI APIs for contract and clause analysis and can make mistakes, omit critical nuances, or cite outdated statutory interpretations. All AI-generated risk scores, summaries, suggested language, and static educational guides on this site are for general informational understanding only. Always verify important legal details against official government legislative portals, court resources, and a qualified licensed attorney in your jurisdiction before signing or relying on any agreement.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">4. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by applicable law, LegalGPT and its creators provide the platform &ldquo;as is&rdquo; without warranties of any kind and shall not be liable for any direct, indirect, incidental, or consequential damages resulting from reliance on AI outputs, website guides, contract negotiations, or business decisions made by you.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
