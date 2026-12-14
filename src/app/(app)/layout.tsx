import { WorkspaceSession } from "@/features/auth/components/WorkspaceSession";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WorkspaceSession>{children}</WorkspaceSession>;
}
