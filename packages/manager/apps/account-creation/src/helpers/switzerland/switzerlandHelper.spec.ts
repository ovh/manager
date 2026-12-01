import { describe, expect, it } from 'vitest';
import {
  isScope,
  isSwitzerland,
  normalizeUid,
  vatFor,
} from './switzerlandHelper';

describe('switzerland scope', () => {
  it('should_recognise_switzerland_when_country_is_ch_in_any_case', () => {
    expect(isSwitzerland('CH')).toBe(true);
    expect(isSwitzerland('ch')).toBe(true);
    expect(isSwitzerland('DE')).toBe(false);
    expect(isSwitzerland(null)).toBe(false);
  });

  it.each(['corporation', 'association', 'administration'])(
    'should_be_in_scope_when_swiss_%s',
    (legalform) => {
      expect(isScope('CH', legalform)).toBe(true);
    },
  );

  it('should_be_out_of_scope_when_individual_other_or_not_swiss', () => {
    expect(isScope('CH', 'individual')).toBe(false);
    expect(isScope('CH', 'other')).toBe(false);
    expect(isScope('CH', undefined)).toBe(false);
    expect(isScope('FR', 'corporation')).toBe(false);
  });
});

describe('switzerland vatFor', () => {
  const own = 'che-123.456.788';
  const group = ' che-100.112.220 ';

  it('should_send_empty_vat_when_option_1', () => {
    expect(vatFor(1, own, group)).toBe('');
  });

  it('should_send_a_copy_of_the_uid_when_option_2', () => {
    expect(vatFor(2, own, group)).toBe('CHE123456788');
  });

  it('should_send_the_group_uid_when_option_3', () => {
    expect(vatFor(3, own, group)).toBe('CHE100112220');
  });

  it('should_send_empty_vat_when_no_option_is_chosen', () => {
    expect(vatFor(null, own, group)).toBe('');
  });

  it('should_send_empty_vat_when_option_2_and_uid_empty', () => {
    expect(vatFor(2, '', group)).toBe('');
  });

  it('should_send_empty_vat_when_option_3_and_group_uid_empty', () => {
    expect(vatFor(3, own, '')).toBe('');
  });
});

describe('switzerland normalizeUid', () => {
  it('should_trim_upper_case_and_drop_separators_when_a_uid_is_typed', () => {
    expect(normalizeUid(' che-123.456.788 ')).toBe('CHE123456788');
    expect(normalizeUid('CHE 123 456 788')).toBe('CHE123456788');
  });

  it('should_return_empty_when_nothing_is_typed', () => {
    expect(normalizeUid(undefined)).toBe('');
    expect(normalizeUid('  ')).toBe('');
  });
});
