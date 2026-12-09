import { z } from 'zod';
import { Rule } from '@/types/rule';
import { isScope } from '@/helpers/switzerland/switzerlandHelper';

/**
 * The form schema of a Swiss business account: the UID and the VAT are not
 * checked by their rules here. The VAT is a copy of the choice, and the UID
 * depends on it, so `useSwitzerlandVat` checks both and sends them.
 */
export const switzerlandSchemaFields = (
  rules: Partial<Record<string, Rule>>,
  {
    active,
    country,
    legalForm,
  }: { active: boolean; country?: string | null; legalForm?: string | null },
): z.ZodRawShape =>
  // Without a UID rule the generic fields stay, so their rules still apply.
  active && isScope(country, legalForm) && rules.nationalIdentificationNumber
    ? {
        vat: z.string().optional(),
        nationalIdentificationNumber: z.string().optional(),
      }
    : {};
