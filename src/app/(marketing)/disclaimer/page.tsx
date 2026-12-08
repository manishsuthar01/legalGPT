import React from "react";
import { Scale, AlertTriangle } from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";

export const metadata = createMetadata({
  title: "Legal Disclaimer — LegalGPT",
  description: "Important legal disclaimers regarding the AI contract review features and educational resources of LegalGPT.",
  path: "/disclaimer",
  noindex: false,
});

export default function DisclaimerPage() {
  return (
    <>
      <JsonLd
        schema={getBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Disclaimer", href: "/disclaimer" },
        ])}
      />
      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[800px] mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-risk-medium/30 text-amber-700 mb-6 text-xs font-mono">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Not an Attorney-Client Relationship</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0E141D] mb-6">Legal Disclaimer</h1>

          <div className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-8 mb-10 text-[#4A5568] text-sm space-y-4 leading-relaxed">
            <p className="text-[#0E141D] font-medium">
              LegalGPT is an artificial intelligence-assisted informational software tool. All contract scores, summaries, redlines, chat responses, tools, and educational guides published on this website are intended solely for general understanding and informational purposes.
            </p>
            <p>
              LegalGPT uses third-party AI APIs (such as Google Gemini, Groq, and Tavily) for contract and clause analysis, and can make mistakes or produce inaccurate interpretations. Automated outputs and static legal guides must not be treated as authoritative or error-free.
            </p>
            <p>
              LegalGPT does not offer formal legal advice, legal opinions, or attorney representation, and no attorney-client relationship is created or implied by your use of this software or website.
            </p>
            <p>
              Laws, statutory requirements, and judicial decisions vary substantially across states and countries and change over time. Always refer to official government legislative portals, official court websites, or a qualified licensed attorney in your governing jurisdiction before making legal decisions or signing any contract.
            </p>
          </div>

          <div className="flex items-center gap-3 text-[#4A5568] text-xs">
            <Scale className="w-4 h-4 text-[#1E429F]" />
            <span>Questions regarding this policy can be directed to legal@legalgpt.ai</span>
          </div>
        </div>
      </div>
    </>
  );
}
