import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import {
  Hero,
  RiskDashboard,
  Features,
  HowItWorks,
  Security,
  CTA,
} from "@/features/marketing";

export const metadata: Metadata = createMetadata({
  title: "AI Contract Review and Clause Risk Analysis",
  description:
    "Review contracts with AI, find risky clauses and ask questions about your agreement. Try the free NDA checker or clause analyzer before uploading a document.",
  path: "/",
  twitterCard: "summary_large_image",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <RiskDashboard />
      <HowItWorks />
      <Security />
      <CTA />
    </>
  );
}