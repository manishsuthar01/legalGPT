import React from 'react';
import { FileText, ShieldAlert, FileQuestion } from 'lucide-react';

interface DocumentMetadataProps {
  clauseCount: number;
  riskScore: number;
  isLegalDocument?: boolean;
  documentType?: string;
}

export const DocumentMetadata: React.FC<DocumentMetadataProps> = ({ 
  clauseCount, 
  riskScore,
  isLegalDocument = true,
  documentType
}) => {
  const getRiskStatus = (score: number) => {
    if (score >= 70) return { label: 'High Risk', color: 'text-rose-800 bg-rose-500/15 border-rose-500/30' };
    if (score >= 40) return { label: 'Medium Risk', color: 'text-amber-800 bg-amber-500/15 border-amber-500/30' };
    return { label: 'Low Risk', color: 'text-emerald-800 bg-emerald-500/15 border-emerald-500/30' };
  };

  const riskStatus = getRiskStatus(riskScore);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5 select-none">
      {/* Metric 1: Clauses */}
      <div className="bg-surface-base border border-border-default rounded-xl p-3.5 sm:p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-fg-secondary text-xs font-medium">
            Clauses Analyzed
          </span>
          <FileText size={15} className="text-fg-muted" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-1.5 mt-1">
          <span className="text-fg-primary text-xl font-bold font-sans">
            {isLegalDocument ? clauseCount : 0}
          </span>
          <span className="text-fg-muted text-xs">
            {isLegalDocument ? 'clauses' : 'legal clauses'}
          </span>
        </div>
      </div>

      {/* Metric 2: Risk Score */}
      <div className="bg-surface-base border border-border-default rounded-xl p-3.5 sm:p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-fg-secondary text-xs font-medium">
            Risk Score
          </span>
          {isLegalDocument ? (
            <ShieldAlert 
              size={15} 
              className={riskScore >= 70 ? 'text-rose-800' : riskScore >= 40 ? 'text-amber-800' : 'text-emerald-800'}
              aria-hidden="true" 
            />
          ) : (
            <FileQuestion size={15} className="text-amber-700" aria-hidden="true" />
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          {isLegalDocument ? (
            <>
              <span className="text-fg-primary text-xl font-bold font-sans">
                {riskScore}
              </span>
              <span className="text-fg-muted text-xs font-sans">/ 100</span>
              <span className={`ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${riskStatus.color}`}>
                {riskStatus.label}
              </span>
            </>
          ) : (
            <>
              <span className="text-fg-secondary text-xl font-bold font-sans">
                N/A
              </span>
              <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border text-amber-800 bg-amber-500/10 border-amber-500/25">
                Non-Legal File
              </span>
            </>
          )}
        </div>
      </div>

      {/* Metric 3: Assessment summary */}
      <div className="col-span-2 sm:col-span-1 bg-surface-base border border-border-default rounded-xl p-3.5 sm:p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-fg-secondary text-xs font-medium">
            Review Status
          </span>
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-xs font-medium text-fg-primary truncate">
            {isLegalDocument ? (
              riskScore >= 70 ? 'Requires Redlines' : riskScore >= 40 ? 'Review Recommended' : 'Standard Terms'
            ) : (
              documentType || 'Non-Contract Document'
            )}
          </span>
        </div>
      </div>
    </div>
  );
};
