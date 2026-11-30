import React from "react";
import Link from "next/link";
import { Info } from "lucide-react";

interface LegalInfoDisclaimerProps {
  contextLabel?: string;
  className?: string;
}

export const LegalInfoDisclaimer: React.FC<LegalInfoDisclaimerProps> = ({
  contextLabel = "Educational & Informational Notice",
  className = "",
}) => {
  return (
    <aside
      aria-label={contextLabel}
      className={`rounded-2xl bg-[#F5F6F8] border border-[#DCE1E8] p-5 sm:p-6 text-xs text-[#4A5568] leading-relaxed flex items-start gap-3.5 ${className}`}
    >
      <Info className="w-4 h-4 text-[#1E429F] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-1.5">
        <p className="text-[#0E141D] font-semibold text-xs">{contextLabel}</p>
        <p>
          This content is provided strictly for general understanding and educational reference. It does not constitute formal legal advice, create an attorney-client relationship, or guarantee legal enforceability. Laws, statutory rules, and court interpretations vary by state and country and change over time. Please refer to official government legislative websites, court portals, or a qualified licensed attorney in your jurisdiction before making legal decisions or signing any contract.
        </p>
        <p className="text-[11px] text-[#6B7280]">
          Note: LegalGPT&apos;s interactive workspace uses third-party AI APIs for contract and clause analysis, and can make mistakes.{" "}
          <Link href="/disclaimer" className="text-[#1E429F] font-medium hover:underline">
            Read full disclaimer
          </Link>{" "}
          ·{" "}
          <Link href="/privacy" className="text-[#1E429F] font-medium hover:underline">
            Privacy &amp; third-party APIs
          </Link>
        </p>
      </div>
    </aside>
  );
};
