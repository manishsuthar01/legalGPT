import React from "react";
import Link from "next/link";
import { Shield, Lock, Cloud, Server, Trash2, ArrowRight } from "lucide-react";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd, getBreadcrumbSchema } from "@/lib/seo/json-ld";

export const metadata = createMetadata({
  title: "Security, Data Handling & Architecture — LegalGPT",
  description:
"Learn how LegalGPT handles uploaded contract files, workspace isolation, TLS encryption in transit, and third-party AI API processing.",
  path: "/security",
  keywords: [
"legal AI security",
"contract data handling",
"third-party AI API disclosure",
"workspace data isolation",
  ],
});

const securityPillars = [
  {
    icon: Lock,
    title: "Authenticated Access & Ownership",
    description:
"Uploaded contracts, analysis reports, and chat sessions are scoped to your authenticated user ID with row-level security policies and server-side ownership checks.",
  },
  {
    icon: Server,
    title: "Scoped Vector Partitioning",
    description:
"Clause embeddings stored in Supabase pgvector are tagged with your contract UUID so retrieval queries stay isolated to the selected contract.",
  },
  {
    icon: Cloud,
    title: "Transparent Third-Party AI Processing",
    description:
"LegalGPT does not run AI locally on your device. Document text and queries are sent over HTTPS to third-party APIs (Google Gemini, Groq, and Tavily) strictly to perform clause analysis and answer your questions.",
  },
  {
    icon: Trash2,
    title: "User-Controlled Data Deletion",
    description:
"Your contracts are persisted in your workspace so you can revisit reports and chat history across sessions, and you can permanently delete any contract and its database records at any time.",
  },
];

export default function SecurityPage() {
  return (
    <>
      <JsonLd
        schema={getBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Security & Data Handling", href: "/security" },
        ])}
      />

      <div className="py-20 md:py-28 relative z-10">
        <div className="max-w-[var(--width-container)] mx-auto px-6">
          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F9FAFB] border border-[#DCE1E8] text-[#4A5568] mb-6 text-xs font-mono tracking-widest uppercase">
              <Shield className="w-3.5 h-3.5 text-[#1E429F]" />
              <span>Data Architecture &amp; Transparency</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0E141D] mb-6">
              Access Isolation. <br />
              <span className="text-[#583AFE] ">
                Transparent Processing.
              </span>
            </h1>
            <p className="text-[#4A5568] text-base sm:text-lg leading-relaxed">
              We believe users deserve clear, honest documentation about how their contracts are stored and processed. LegalGPT combines authenticated cloud storage with third-party AI APIs to deliver contract review and interactive Q&amp;A.
            </p>
          </div>

          {/* 4 Pillars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
            {securityPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl bg-[#FFFFFF] shadow-2xs border border-[#DCE1E8] p-8 hover:border-[#C7D2FE] transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-between p-3 mb-6">
                    <Icon className="w-6 h-6 text-[#1E429F]" />
                  </div>
                  <h2 className="text-xl font-bold text-[#0E141D] mb-3">{pillar.title}</h2>
                  <p className="text-[#4A5568] text-sm leading-relaxed">{pillar.description}</p>
                </div>
              );
            })}
          </div>

          {/* Technical Deep Dive */}
          <div className="rounded-2xl bg-[#F9FAFB] border border-[#DCE1E8] p-10 mb-20">
            <h2 className="text-2xl font-bold text-[#0E141D] mb-6">Technical Architecture &amp; Data Lifecycle</h2>
            <div className="space-y-6 text-sm text-[#4A5568] leading-relaxed">
              <p>
                <strong className="text-[#0E141D]">1. Transport Encryption:</strong> Communications between your browser, Next.js API routes, cloud storage, and external AI APIs are encrypted in transit over HTTPS/TLS.
              </p>
              <p>
                <strong className="text-[#0E141D]">2. Workspace Storage &amp; Persistence:</strong> Uploaded files are saved to your authenticated Supabase Storage folder (`userId/...`), while extracted clauses, analysis reports, and chat history are saved in PostgreSQL so your workspace persists across reloads.
              </p>
              <p>
                <strong className="text-[#0E141D]">3. Third-Party AI &amp; Search APIs:</strong> LegalGPT routes document text and queries to external APIs (such as Google Gemini, Groq, and Tavily web search) to classify documents, evaluate clauses, and generate answers. Please avoid uploading documents subject to strict non-cloud or zero-third-party-API restrictions unless permitted.
              </p>
              <p>
                <strong className="text-[#0E141D]">4. User Deletion Controls:</strong> You can delete any contract from your sidebar workspace at any time, removing the uploaded file from storage and cascading deletion across associated reports and chat sessions.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/app/contracts/mock-id"
              className="inline-flex items-center gap-2 bg-[#583AFE] hover:bg-[#4d32e6] !text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-[0_0_20px_rgba(124,92,252,0.3)]"
            >
              <span>Open Contract Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
