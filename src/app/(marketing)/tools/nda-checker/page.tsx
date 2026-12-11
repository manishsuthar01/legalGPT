import { createMetadata } from "@/lib/seo/metadata";
import NdaCheckerPage from "./NdaChecker";

export const metadata = createMetadata({
  title: "Free NDA Checker for Confidentiality Agreements",
  description: "Paste an NDA to check for perpetual confidentiality terms, non-compete language and IP assignments. Explore flagged wording in your browser without signing up.",
  path: "/tools/nda-checker",
});

export default NdaCheckerPage;
