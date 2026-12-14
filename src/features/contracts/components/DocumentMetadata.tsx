import { StatusBadge, type RiskLevel } from '@/components/ui/StatusBadge';

interface DocumentMetadataProps {
  clauseCount: number;
  overallRisk: string;
  isLegalDocument: boolean;
  documentType?: string;
}

const levels: Record<string, RiskLevel> = {
  CRITICAL: 'critical', HIGH: 'high', MEDIUM: 'medium', LOW: 'low',
};

export function DocumentMetadata({ clauseCount, overallRisk, isLegalDocument, documentType }: DocumentMetadataProps) {
  const level = levels[overallRisk?.toUpperCase()] ?? 'neutral';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
      <span className="flex items-center gap-2 text-[13px] text-fg-muted">
        <span className="text-brand-accent font-semibold tracking-[0.1em] uppercase text-[11px]">
          {isLegalDocument ? 'Contract review' : 'Document review'}
        </span>
        {isLegalDocument && <>· {clauseCount} {clauseCount === 1 ? 'clause' : 'clauses'} analyzed</>}
      </span>
      {isLegalDocument && level !== 'neutral' ? (
        <StatusBadge level={level} label={`${level[0].toUpperCase()}${level.slice(1)} risk`} />
      ) : !isLegalDocument && (
        <StatusBadge level="neutral" label={documentType || 'Non-legal document'} />
      )}
    </div>
  );
}
