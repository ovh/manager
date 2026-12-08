import { z } from 'zod';
import { Rule, RuleField } from '@/types/rule';

/*
 * The rules of the tax number and the ІПН come from `POST /newAccount/rules`;
 * any other refusal comes from the back end and is shown under its field.
 */

export const UKRAINE_COUNTRY = 'UA';

export const UKRAINE_COMPANY_LEGAL_FORMS = [
  'corporation',
  'association',
  'administration',
];

export const isUkraine = (country?: string | null) =>
  (country ?? '').toUpperCase() === UKRAINE_COUNTRY;

type Rules = Partial<Record<RuleField, Rule>>;

/** The rules served before the Ukrainian ones ask no tax number: the form stays as it was. */
export const isScope = (
  country: string | null | undefined,
  legalForm: string | null | undefined,
  rules: Rules | undefined,
) =>
  isUkraine(country) &&
  UKRAINE_COMPANY_LEGAL_FORMS.includes(legalForm ?? '') &&
  Boolean(rules?.nationalIdentificationNumber);

export const isIndividualScope = (
  country: string | null | undefined,
  legalForm: string | null | undefined,
  rules: Rules | undefined,
) =>
  isUkraine(country) &&
  legalForm === 'individual' &&
  !rules?.nationalIdentificationNumber &&
  !rules?.vat;

export const cleanIdentifier = (value?: string | null) =>
  (value ?? '').replace(/[\s\- ]/g, '').toUpperCase();

const matchesRule = (value: string, rule: Rule) => {
  if (!rule.regularExpression) return true;
  try {
    return new RegExp(rule.regularExpression).test(value);
  } catch {
    return true;
  }
};

export const UKRAINE_ERRORS = {
  required: 'required_field',
  ninPattern: 'error_ukraine_nin_pattern',
  vatRequired: 'error_ukraine_vat_required_or_tick',
  vatPattern: 'error_ukraine_vat_pattern',
} as const;

const ninSchema = (rule: Rule) => {
  const checked = z
    .string({ required_error: UKRAINE_ERRORS.required })
    .superRefine((value, ctx) => {
      const nin = cleanIdentifier(value);
      if (!nin) {
        if (rule.mandatory) {
          ctx.addIssue({ code: 'custom', message: UKRAINE_ERRORS.required });
        }
        return;
      }
      if (!matchesRule(nin, rule)) {
        ctx.addIssue({ code: 'custom', message: UKRAINE_ERRORS.ninPattern });
      }
    })
    .transform((value) => cleanIdentifier(value) || undefined);
  return rule.mandatory ? checked : checked.optional();
};

/** Unticked box: the ІПН is asked, whatever the rule says of `mandatory`. */
const vatSchema = (rule: Rule) =>
  z
    .string({ required_error: UKRAINE_ERRORS.vatRequired })
    .superRefine((value, ctx) => {
      const vat = cleanIdentifier(value);
      if (!vat) {
        ctx.addIssue({ code: 'custom', message: UKRAINE_ERRORS.vatRequired });
        return;
      }
      if (!matchesRule(vat, rule)) {
        ctx.addIssue({ code: 'custom', message: UKRAINE_ERRORS.vatPattern });
      }
    })
    .transform((value) => cleanIdentifier(value));

/**
 * The Ukraine schema fields, merged over the rules-driven schema. Ticked, the
 * ІПН is not checked: it is sent empty.
 */
export const ukraineSchemaFields = (
  rules: Rules | undefined,
  input: {
    country?: string | null;
    legalForm?: string | null;
    notVatPayer: boolean;
  },
): z.ZodRawShape => {
  if (!rules || !isScope(input.country, input.legalForm, rules)) return {};
  return {
    nationalIdentificationNumber: ninSchema(
      rules.nationalIdentificationNumber as Rule,
    ),
    ...(rules.vat && {
      vat: input.notVatPayer ? z.string().optional() : vatSchema(rules.vat),
    }),
  };
};

/** The translation key of a Ukraine error, `undefined` for the generic ones. */
export const ukraineErrorKey = (message?: string) => {
  switch (message) {
    case UKRAINE_ERRORS.ninPattern:
    case UKRAINE_ERRORS.vatRequired:
    case UKRAINE_ERRORS.vatPattern:
      return `account_details_${message}`;
    default:
      return undefined;
  }
};

export type UkraineServerErrors = Partial<
  Record<'nationalIdentificationNumber' | 'vat', string>
>;

const SERVER_FIELDS = {
  national_identification_number: 'nationalIdentificationNumber',
  vat: 'vat',
} as const;

/**
 * The refusals of a `PUT /me` 400 for the tax number and the ІПН, one line per
 * field (`national_identification_number: message`), by form field.
 */
export const serverErrors = (message?: string | null): UkraineServerErrors =>
  (message ?? '').split('\n').reduce((acc, line) => {
    const match = /(?:^|\s)(national_identification_number|vat):\s*(.+)$/.exec(
      line,
    );
    if (match) {
      acc[SERVER_FIELDS[match[1] as keyof typeof SERVER_FIELDS]] = match[2];
    }
    return acc;
  }, {} as UkraineServerErrors);
