import { Rule } from '@/types/rule';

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

// Billing adds the supplement when printing: the customer never types it.
const SUPPLEMENT = /MWST|TVA|IVA|HR\/|RC\//g;

/**
 * A UID as it is sent: trimmed, upper case, no spaces, dots or dash, and no
 * pasted supplement. The check digit is the back end's.
 */
export const normalizeUid = (value?: string | null): string =>
  (value ?? '')
    .toUpperCase()
    .replace(SUPPLEMENT, '')
    .replace(/[\s.-]/g, '');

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

/** The UID is mandatory by its rule, and always once registered (option 2 or 3). */
export const isUidMandatory = (
  rule: Pick<Rule, 'mandatory'> | undefined,
  choice: VatChoice | null,
): boolean => choice === 2 || choice === 3 || rule?.mandatory === true;

/**
 * Why an empty UID is refused: the rule asks it, or the choice does (an
 * optional UID becomes mandatory once registered). `null` when allowed.
 */
export const uidIssue = (
  rule: Pick<Rule, 'mandatory'> | undefined,
  choice: VatChoice | null,
  uid: string | null | undefined,
): 'required' | 'requiredToBeRegistered' | null => {
  if (normalizeUid(uid)) return null;
  if (rule?.mandatory) return 'required';
  return choice === 2 || choice === 3 ? 'requiredToBeRegistered' : null;
};

/**
 * What the format rule cannot say about the group UID of option 3: it is
 * given, and it is not the own UID (that is option 2).
 */
export const groupUidIssue = (
  nin: string | null | undefined,
  groupUid: string | null | undefined,
): 'required' | 'sameUid' | null => {
  const group = normalizeUid(groupUid);
  if (!group) return 'required';
  return group === normalizeUid(nin) ? 'sameUid' : null;
};

/**
 * The wording of a UID the rules refused. The ADM reason is only said for a
 * Company or a Non-profit, where an ADM number is a known mistake; anywhere
 * else the format reason is. Never a decision: the rules refused the value.
 */
export const uidRefusal = (
  value: string | null | undefined,
  legalform: string | null | undefined,
): 'admNumber' | 'format' =>
  (legalform === 'corporation' || legalform === 'association') &&
  normalizeUid(value).startsWith('ADM')
    ? 'admNumber'
    : 'format';

/**
 * Whether a rule refuses a value: empty and mandatory, or a format mismatch.
 * A malformed format refuses nothing (the back end has the last word).
 */
export const isRuleValueInvalid = (
  value: string | null | undefined,
  rule:
    | (Pick<Rule, 'mandatory'> & Partial<Pick<Rule, 'regularExpression'>>)
    | undefined,
): boolean => {
  const text = value ?? '';
  if (!text) return rule?.mandatory === true;
  if (!rule?.regularExpression) return false;
  try {
    return !new RegExp(rule.regularExpression).test(text);
  } catch {
    return false;
  }
};

type Rules = Partial<Record<string, Pick<Rule, 'mandatory'> & Partial<Rule>>>;

/**
 * Option 2 copies the UID into `vat`: it is not offered when the UID passes
 * the `nin` rule and fails the format of the `vat` rule (an ADM number). An
 * empty, incomplete or refused UID restricts nothing: the UID rule refuses
 * it. The decision is the rules' formats, never the shape of the UID.
 */
export const isOption2Restricted = (
  rules: Rules | undefined,
  nin: string | null | undefined,
): boolean => {
  const uid = normalizeUid(nin);
  const ninRule = rules?.nationalIdentificationNumber;
  const vatFormat = rules?.vat?.regularExpression;
  return (
    !!uid &&
    !!ninRule &&
    !!vatFormat &&
    !isRuleValueInvalid(uid, ninRule) &&
    isRuleValueInvalid(uid, { mandatory: false, regularExpression: vatFormat })
  );
};

/** The field a back end refusal names, when its message does. */
export const refusedField = (message?: string | null): 'nin' | 'vat' | null => {
  const text = message ?? '';
  if (
    /nationalIdentificationNumber|national_identification_number/.test(text)
  ) {
    return 'nin';
  }
  return /\bvat\b/i.test(text) ? 'vat' : null;
};

/** The identifiers a Swiss account holds. */
const IDENTIFIERS = ['nationalIdentificationNumber', 'vat'] as const;

/** A `GET /me` value as text: `null` / `undefined` become `''`. */
const storedText = (
  current: Record<string, unknown> | null | undefined,
  field: string,
) => {
  const value = current?.[field];
  return value === null || value === undefined ? '' : String(value);
};

/**
 * Sends empty every identifier the rules of the category no longer describe
 * while `/me` holds it (Individual: both).
 */
export const droppedIdentifiers = (
  rules: Rules,
  current: Record<string, unknown> | null | undefined,
): Record<string, string> =>
  Object.fromEntries(
    IDENTIFIERS.filter(
      (field) => !rules[field] && storedText(current, field),
    ).map((field) => [field, '']),
  );

/**
 * A selected option 2 that the UID can no longer back is cleared: the
 * customer must choose again, and a cleared choice stays cleared.
 */
export const choiceAfterRestriction = (
  choice: VatChoice | null,
  option2Restricted: boolean,
): VatChoice | null => (option2Restricted && choice === 2 ? null : choice);
