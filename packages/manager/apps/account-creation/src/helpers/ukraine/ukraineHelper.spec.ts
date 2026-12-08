import { describe, expect, it } from 'vitest';
import { Rule, RuleField } from '@/types/rule';
import {
  cleanIdentifier,
  isIndividualScope,
  isScope,
  serverErrors,
  ukraineErrorKey,
  ukraineSchemaFields,
  UKRAINE_ERRORS,
} from './ukraineHelper';

const rule = (over: Partial<Rule> = {}): Rule => ({
  defaultValue: null,
  examples: null,
  fieldName: null,
  in: null,
  mandatory: false,
  maxLength: null,
  minLength: null,
  prefix: null,
  regularExpression: null,
  ...over,
});

const RULES = {
  nationalIdentificationNumber: rule({
    mandatory: true,
    regularExpression: '^[0-9]{8,10}$',
  }),
  vat: rule({ regularExpression: '^([0-9]{12}|[0-9]{9,10})$' }),
} as Record<RuleField, Rule>;

const LEGACY_RULES = {
  vat: rule({ regularExpression: '^\\d{10}$' }),
} as Record<RuleField, Rule>;

const check = (
  field: 'nationalIdentificationNumber' | 'vat',
  value: string | undefined,
  legalForm = 'corporation',
  notVatPayer = false,
) => {
  const shape = ukraineSchemaFields(RULES, {
    country: 'UA',
    legalForm,
    notVatPayer,
  });
  const result = shape[field].safeParse(value);
  return result.success
    ? { value: result.data }
    : { error: result.error.issues[0].message };
};

describe('ukraineHelper', () => {
  it('removes spaces, dashes and non-breaking spaces, keeps leading zeros', () => {
    expect(cleanIdentifier(' 0003-2112 ')).toBe('00032112');
    expect(cleanIdentifier(undefined)).toBe('');
  });

  it.each([
    ['UA', 'corporation', RULES, true],
    ['ua', 'association', RULES, true],
    ['UA', 'administration', RULES, true],
    ['UA', 'individual', RULES, false],
    ['UA', 'other', RULES, false],
    ['UA', 'corporation', LEGACY_RULES, false],
    ['TR', 'corporation', RULES, false],
  ])('isScope(%s, %s)', (country, legalForm, rules, expected) => {
    expect(isScope(country, legalForm, rules)).toBe(expected);
  });

  it('isIndividualScope: only with the Ukrainian rules', () => {
    expect(isIndividualScope('UA', 'individual', {})).toBe(true);
    expect(isIndividualScope('UA', 'individual', LEGACY_RULES)).toBe(false);
    expect(isIndividualScope('UA', 'corporation', {})).toBe(false);
  });

  it('adds nothing out of scope', () => {
    expect(
      ukraineSchemaFields(LEGACY_RULES, {
        country: 'UA',
        legalForm: 'corporation',
        notVatPayer: false,
      }),
    ).toEqual({});
  });

  it.each([
    ['00032112', '00032112'],
    ['123456789', '123456789'],
    ['3012345678', '3012345678'],
    ['3012 3456-78', '3012345678'],
    ['3012\u00a03456\u00a078', '3012345678'],
  ])('a Company tax number %s is accepted', (nin, sent) => {
    expect(check('nationalIdentificationNumber', nin)).toEqual({
      value: sent,
    });
  });

  it.each([
    ['', UKRAINE_ERRORS.required],
    [undefined, UKRAINE_ERRORS.required],
    ['1234567', UKRAINE_ERRORS.ninPattern],
    ['30123456789', UKRAINE_ERRORS.ninPattern],
    ['3012345A', UKRAINE_ERRORS.ninPattern],
  ])('a tax number %s is refused', (nin, message) => {
    expect(check('nationalIdentificationNumber', nin)).toEqual({
      error: message,
    });
  });

  it.each(['association', 'administration'])(
    'an RNOKPP of a %s is left to the back end',
    (legalForm) => {
      expect(
        check('nationalIdentificationNumber', '3012345678', legalForm),
      ).toEqual({ value: '3012345678' });
    },
  );

  it.each([
    ['123456789012', '123456789012'],
    ['3012345678', '3012345678'],
    ['123456789', '123456789'],
    ['1234 5678 9012', '123456789012'],
    ['500000000000', '500000000000'],
  ])('an ІПН %s is accepted', (vat, sent) => {
    expect(check('vat', vat)).toEqual({ value: sent });
  });

  it.each([
    ['', UKRAINE_ERRORS.vatRequired],
    [undefined, UKRAINE_ERRORS.vatRequired],
    ['12345678901', UKRAINE_ERRORS.vatPattern],
    ['UA123456789012', UKRAINE_ERRORS.vatPattern],
    ['12345678', UKRAINE_ERRORS.vatPattern],
  ])('an ІПН %s is refused', (vat, message) => {
    expect(check('vat', vat)).toEqual({ error: message });
  });

  it('the box ticked, the ІПН is not checked', () => {
    expect(check('vat', '', 'corporation', true)).toEqual({ value: '' });
    expect(check('vat', undefined, 'corporation', true)).toEqual({
      value: undefined,
    });
  });

  it('translates the Ukraine errors only', () => {
    expect(ukraineErrorKey(UKRAINE_ERRORS.ninPattern)).toBe(
      'account_details_error_ukraine_nin_pattern',
    );
    expect(ukraineErrorKey(UKRAINE_ERRORS.required)).toBeUndefined();
  });

  it('reads the refusals of a PUT /me 400 by field', () => {
    expect(
      serverErrors(
        'parameters are not valid: national_identification_number: An RNOKPP belongs to an individual. If you are a sole trader, choose Company.\nvat: This value is a placeholder written on invoices, not a VAT number\nzip: invalid value',
      ),
    ).toEqual({
      nationalIdentificationNumber:
        'An RNOKPP belongs to an individual. If you are a sole trader, choose Company.',
      vat: 'This value is a placeholder written on invoices, not a VAT number',
    });
    expect(serverErrors(undefined)).toEqual({});
  });
});
