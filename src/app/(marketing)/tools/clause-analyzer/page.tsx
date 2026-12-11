import { createMetadata } from "@/lib/seo/metadata";
import ClauseAnalyzerPage from "./ClauseAnalyzer";

export const metadata = createMetadata({
  title: "Free Contract Clause Analyzer",
  description: "Paste a contract clause to explore liability, indemnity and termination language. Review flagged phrases and compare example wording in your browser.",
  path: "/tools/clause-analyzer",
});

export default ClauseAnalyzerPage;
