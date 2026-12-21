begin;

ALTER TABLE public.clauses
ADD COLUMN IF NOT EXISTS contract_id UUID
REFERENCES public.contracts(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_clauses_contract_id ON public.clauses(contract_id);

-- Backfill contract_id from metadata where it is a valid UUID referencing an existing contract
UPDATE public.clauses cl
SET contract_id = COALESCE(cl.metadata->>'contract_id', cl.metadata->>'contractId')::uuid
WHERE cl.contract_id IS NULL
  AND COALESCE(cl.metadata->>'contract_id', cl.metadata->>'contractId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (
    SELECT 1
    FROM public.contracts c
    WHERE c.id = COALESCE(cl.metadata->>'contract_id', cl.metadata->>'contractId')::uuid
  );

-- Clean up orphaned mock/test clauses that do not belong to any contract
DELETE FROM public.clauses
WHERE contract_id IS NULL
  AND metadata->>'source' = 'mock-id';

commit;

