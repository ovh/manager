/*
 * Switzerland: only what `POST /newAccount/rules` cannot say. Which fields a
 * category shows, their formats and whether they are mandatory stay the
 * rules'.
 *
 * Copied from `@ovhcloud/manager-account-rules` `countries/ch`
 * (manager-gcj-account, `packages/libs/account-rules/src/countries/ch/index.ts`),
 * same names and behaviour: keep both in sync.
 */

/** The categories (legal forms) that give a UID and answer the VAT choice. */
const SCOPE_LEGAL_FORMS: readonly string[] = [
  'corporation',
  'association',
  'administration',
];

/** Case-insensitive: the country comes from forms and `/me`. */
export const isSwitzerland = (country?: string | null): boolean =>
  (country ?? '').toUpperCase() === 'CH';

/** A Swiss business category: Company, Non-profit or Public administration. */
export const isScope = (
  country?: string | null,
  legalform?: string | null,
): boolean =>
  isSwitzerland(country) && SCOPE_LEGAL_FORMS.includes(legalform ?? '');

/**
 * The VAT choice, one question with three options:
 * 1 not registered, 2 registered under the own UID, 3 registered under
 * another UID (the group UID).
 */
export type VatChoice = 1 | 2 | 3;

/**
 * A UID as it is sent: trimmed, upper case, no spaces, dots or dash. The
 * check digit is the back end's.
 */
export const normalizeUid = (value?: string | null): string =>
  (value ?? '').toUpperCase().replace(/[\s.-]/g, '');

/**
 * The `vat` sent for a choice: nothing, a copy of the UID, or the group UID.
 * Empty while the choice is not made or the UID it needs is empty.
 */
export const vatFor = (
  choice: VatChoice | null,
  nin: string | null | undefined,
  groupUid: string | null | undefined,
): string => {
  if (choice === 2) return normalizeUid(nin);
  if (choice === 3) return normalizeUid(groupUid);
  return '';
};
