import React from 'react';
import { RiskCard } from './RiskCard';
import { ShieldCheck } from 'lucide-react';

interface RiskItem {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  clauseTitle: string;
  explanation: string;
  suggestedFix: string;
  likelihood?: number;
  impact?: number;
  whyItMatters?: string;
}

interface RiskListProps {
  risks: RiskItem[];
}

export const RiskList: React.FC<RiskListProps> = ({ risks }) => {
  if (!risks || risks.length === 0) {
    return (
      <div className="bg-surface-base border border-border-default rounded-xl p-8 text-center flex flex-col items-center justify-center shadow-xs">
        <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-2">
          <ShieldCheck size={20} className="text-emerald-800" />
        </div>
        <p className="text-fg-primary text-xs font-medium mb-1">
          No Major Risks Flagged
        </p>
        <p className="text-fg-secondary text-xs max-w-sm">
          Automated AI review did not flag significant risks. Always verify key terms with counsel.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {risks.map((risk) => (
        <RiskCard 
          key={risk.id}
          severity={risk.severity}
          clauseTitle={risk.clauseTitle}
          explanation={risk.explanation}
          suggestedFix={risk.suggestedFix}
          likelihood={risk.likelihood}
          impact={risk.impact}
          whyItMatters={risk.whyItMatters}
        />
      ))}
    </div>
  );
};

