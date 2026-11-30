import React from "react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";

export const metadata = createMetadata({
  title: "Privacy Policy — LegalGPT",
  description:
"Learn how LegalGPT handles uploaded contract documents, workspace storage, third-party AI APIs, and data deletion controls.",
  path: "/privacy",
  noindex: false,
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        schema={getBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Privacy Policy", href: "/privacy" },
        ])}
      />
      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[800px] mx-auto px-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0E141D] mb-4">Privacy Policy</h1>
          <p className="text-[#4A5568] text-xs font-mono mb-12">Last Updated: November 2026</p>

          <div className="space-y-8 text-[#4A5568] text-sm leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">1. Our Privacy Approach</h2>
              <p>
                LegalGPT is committed to transparency about how your documents and account information are handled. We do not sell your personal information or uploaded contracts to third parties, and we do not operate our own foundation model training pipelines on user documents.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">2. Information We Process &amp; Store</h2>
              <p className="mb-3">
                To provide persistent contract analysis, clause inspection, and interactive chat across sessions, LegalGPT stores and processes the following data in our cloud database and storage infrastructure (Supabase):
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Uploaded document files (e.g., PDF, DOCX, TXT) and extracted clause segments.</li>
                <li>Vector embeddings generated from document text to support contract-scoped semantic search.</li>
                <li>Generated risk scores, analysis reports, chat sessions, and conversation messages.</li>
                <li>Basic authentication details (such as email address and user ID) and privacy-friendly web analytics.</li>
              </ul>
              <p className="mt-3">
                All data transmitted between your browser, our servers, and subprocessors is encrypted in transit using HTTPS/TLS.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">3. Third-Party AI APIs &amp; Subprocessors</h2>
              <p className="mb-3">
                LegalGPT does <strong className="text-[#0E141D]">not</strong> process uploaded files locally on your device. When you upload a contract or send a chat question, document text, excerpts, and prompts are transmitted to third-party APIs to run clause analysis, embeddings, statutory web queries, and conversational Q&amp;A:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong className="text-[#0E141D]">AI Model Providers:</strong> Google Gemini, Groq, and OpenAI (where configured) for document classification, clause review, advisory generation, vector embeddings, and chat responses.</li>
                <li><strong className="text-[#0E141D]">Web Search APIs:</strong> Tavily search API for checking general statutory concepts and legal context (using abstracted clause queries).</li>
                <li><strong className="text-[#0E141D]">Cloud Infrastructure:</strong> Supabase (database, pgvector, authentication, and file storage) and Vercel (application hosting and analytics).</li>
              </ul>
              <p className="mt-3">
                Each third-party provider processes requests subject to its own API terms and privacy policies. Because external third-party APIs are used, please do not upload highly restricted documents, government-classified materials, or sensitive personal data unless you are authorized to process them via cloud AI services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0E141D] mb-3">4. Data Retention &amp; Deletion (GDPR &amp; CCPA)</h2>
              <p>
                Your uploaded files, reports, and chat history remain stored in your workspace so you can revisit them anytime until you choose to remove them. You can delete any contract directly from your workspace sidebar, which deletes the stored file, analysis report, and associated clause embeddings from our database. For additional data requests, contact{" "}
                <span className="text-[#0E141D]">privacy@legalgpt.ai</span>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
