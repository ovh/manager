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
    country,
    legalForm,
  }: { country?: string | null; legalForm?: string | null },
) =>
  isScope(country, legalForm)
    ? {
        vat: z.string().optional(),
        ...(rules.nationalIdentificationNumber && {
          nationalIdentificationNumber: z.string().optional(),
        }),
      }
    : {};
