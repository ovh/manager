import { describe, expect, it } from 'vitest';
import {
  groupUidIssue,
  choiceAfterRestriction,
  droppedIdentifiers,
  isOption2Restricted,
  refusedField,
  isRuleValueInvalid,
  isScope,
  isSwitzerland,
  isUidMandatory,
  normalizeUid,
  uidIssue,
  uidRefusal,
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

  it.each([
    'CHE-999.999.996 HR/MWST',
    'CHE-999.999.996 MWST',
    'CHE-999.999.996 TVA',
    'CHE999.999.996IVA',
    'che-999.999.996 rc/tva',
  ])('should_drop_the_supplement_when_%s_is_pasted', (pasted) => {
    expect(normalizeUid(pasted)).toBe('CHE999999996');
  });

  it('should_keep_an_adm_number_as_a_number_when_normalised', () => {
    expect(normalizeUid('adm-100.112.220')).toBe('ADM100112220');
  });

  it('should_return_empty_when_nothing_is_typed', () => {
    expect(normalizeUid(undefined)).toBe('');
    expect(normalizeUid('  ')).toBe('');
  });

  it('should_not_check_the_check_digit_when_normalising', () => {
    expect(normalizeUid('CHE123456789')).toBe('CHE123456789');
  });
});

describe('switzerland uid mandatory', () => {
  it('should_follow_the_rule_when_option_1', () => {
    expect(isUidMandatory({ mandatory: true }, 1)).toBe(true);
    expect(isUidMandatory({ mandatory: false }, 1)).toBe(false);
    expect(isUidMandatory({ mandatory: false }, null)).toBe(false);
  });

  it('should_be_mandatory_when_option_2_or_3_even_if_the_rule_says_optional', () => {
    expect(isUidMandatory({ mandatory: false }, 2)).toBe(true);
    expect(isUidMandatory({ mandatory: false }, 3)).toBe(true);
  });

  it('should_report_required_when_uid_empty_and_rule_mandatory', () => {
    expect(uidIssue({ mandatory: true }, 1, '')).toBe('required');
  });

  it('should_report_required_to_be_registered_when_optional_rule_but_option_2_or_3', () => {
    expect(uidIssue({ mandatory: false }, 2, '')).toBe(
      'requiredToBeRegistered',
    );
    expect(uidIssue({ mandatory: false }, 3, ' ')).toBe(
      'requiredToBeRegistered',
    );
  });

  it('should_report_nothing_when_non_profit_option_1_uid_empty', () => {
    expect(uidIssue({ mandatory: false }, 1, '')).toBeNull();
  });

  it('should_report_nothing_when_uid_is_given', () => {
    expect(uidIssue({ mandatory: true }, 2, 'CHE123456788')).toBeNull();
  });
});

describe('switzerland groupUidIssue', () => {
  it('should_report_required_when_group_uid_empty', () => {
    expect(groupUidIssue('CHE123456788', '')).toBe('required');
  });

  it('should_report_same_uid_when_group_uid_equals_own_uid_after_normalisation', () => {
    expect(groupUidIssue('CHE123456788', 'CHE-123.456.788')).toBe('sameUid');
  });

  it('should_report_nothing_when_group_uid_differs', () => {
    expect(groupUidIssue('CHE123456788', 'che-100.112.220')).toBeNull();
  });

  it('should_not_report_same_uid_when_own_uid_empty', () => {
    expect(groupUidIssue('', 'CHE100112220')).toBeNull();
  });
});

describe('switzerland uidRefusal', () => {
  it.each(['corporation', 'association'])(
    'should_name_an_adm_number_when_a_refused_value_is_one_in_a_%s',
    (legalform) => {
      expect(uidRefusal('ADM100112220', legalform)).toBe('admNumber');
      expect(uidRefusal(' adm-100.112.220', legalform)).toBe('admNumber');
    },
  );

  it('should_name_the_format_when_the_category_is_a_public_administration', () => {
    expect(uidRefusal('ADM12', 'administration')).toBe('format');
  });

  it('should_name_the_format_when_the_category_is_unknown', () => {
    expect(uidRefusal('ADM100112220', undefined)).toBe('format');
    expect(uidRefusal('ADM100112220', 'individual')).toBe('format');
  });

  it('should_name_the_format_when_the_refused_value_is_not_an_adm_number', () => {
    expect(uidRefusal('CHE12345678', 'corporation')).toBe('format');
    expect(uidRefusal('123456788', 'association')).toBe('format');
  });
});

describe('switzerland isRuleValueInvalid', () => {
  const rule = { mandatory: false, regularExpression: '^CHE[0-9]{9}$' };

  it('should_refuse_a_value_when_it_does_not_match_the_format', () => {
    expect(isRuleValueInvalid('CHE12345678', rule)).toBe(true);
    expect(isRuleValueInvalid('CHE123456788', rule)).toBe(false);
  });

  it('should_follow_mandatory_when_the_value_is_empty', () => {
    expect(isRuleValueInvalid('', { ...rule, mandatory: true })).toBe(true);
    expect(isRuleValueInvalid('', rule)).toBe(false);
  });

  it('should_accept_the_value_when_the_rule_has_no_format_or_a_malformed_one', () => {
    expect(isRuleValueInvalid('x', { mandatory: false })).toBe(false);
    expect(
      isRuleValueInvalid('x', { mandatory: false, regularExpression: '(' }),
    ).toBe(false);
    expect(isRuleValueInvalid('x', undefined)).toBe(false);
  });
});

describe('switzerland isOption2Restricted', () => {
  const rules = {
    nationalIdentificationNumber: {
      mandatory: true,
      regularExpression: '^(CHE|ADM)[0-9]{9}$',
    },
    vat: { mandatory: true, regularExpression: '^CHE[0-9]{9}$' },
  };

  it('should_restrict_option_2_when_the_uid_passes_the_nin_rule_and_fails_the_vat_format', () => {
    expect(isOption2Restricted(rules, 'ADM100112220')).toBe(true);
    expect(isOption2Restricted(rules, ' adm-100.112.220')).toBe(true);
  });

  it('should_not_restrict_option_2_when_the_uid_passes_both_formats', () => {
    expect(isOption2Restricted(rules, 'CHE100112220')).toBe(false);
  });

  it('should_not_restrict_option_2_when_the_uid_is_empty_incomplete_or_refused_by_the_nin_rule', () => {
    expect(isOption2Restricted(rules, '')).toBe(false);
    expect(isOption2Restricted(rules, 'ADM12')).toBe(false);
    expect(isOption2Restricted(rules, 'XYZ100112220')).toBe(false);
  });

  it('should_follow_the_vat_rule_when_its_format_changes', () => {
    const flipped = {
      ...rules,
      vat: { mandatory: true, regularExpression: '^CHE1[0-9]{8}$' },
    };
    expect(isOption2Restricted(flipped, 'CHE200000000')).toBe(true);
    expect(isOption2Restricted(flipped, 'CHE100000000')).toBe(false);
  });

  it('should_not_restrict_option_2_when_the_rules_are_not_known_or_have_no_vat_format', () => {
    expect(isOption2Restricted(undefined, 'ADM100112220')).toBe(false);
    expect(
      isOption2Restricted(
        { nationalIdentificationNumber: rules.nationalIdentificationNumber },
        'ADM100112220',
      ),
    ).toBe(false);
  });
});

describe('switzerland refusedField', () => {
  it('should_find_the_uid_when_the_refusal_names_nationalIdentificationNumber', () => {
    expect(
      refusedField('Invalid nationalIdentificationNumber: check digit'),
    ).toBe('nin');
  });

  it('should_find_the_uid_when_the_refusal_names_national_identification_number', () => {
    expect(
      refusedField('Invalid national_identification_number: check digit'),
    ).toBe('nin');
  });

  it('should_keep_the_uid_when_the_refusal_names_both_snake_case_fields', () => {
    expect(
      refusedField('vat must differ from national_identification_number'),
    ).toBe('nin');
  });

  it('should_not_take_vat_declared_none_for_the_vat', () => {
    expect(refusedField('Unknown field vat_declared_none')).toBeNull();
  });

  it('should_find_the_vat_when_the_refusal_names_vat', () => {
    expect(refusedField('Invalid value for field "vat"')).toBe('vat');
  });

  it('should_find_nothing_when_the_refusal_names_no_field', () => {
    expect(refusedField('Bad request')).toBeNull();
    expect(refusedField(undefined)).toBeNull();
  });
});

describe('switzerland droppedIdentifiers', () => {
  const rule = { mandatory: false };

  it('should_send_empty_the_uid_and_the_vat_when_the_new_rules_describe_neither_and_the_account_holds_them', () => {
    expect(
      droppedIdentifiers(
        {},
        { nationalIdentificationNumber: 'CHE123456788', vat: 'CHE123456788' },
      ),
    ).toEqual({ nationalIdentificationNumber: '', vat: '' });
  });

  it('should_keep_what_the_new_rules_still_describe', () => {
    expect(
      droppedIdentifiers(
        { nationalIdentificationNumber: rule },
        { nationalIdentificationNumber: 'CHE123456788', vat: 'CHE123456788' },
      ),
    ).toEqual({ vat: '' });
  });

  it('should_drop_nothing_when_the_account_holds_nothing', () => {
    expect(
      droppedIdentifiers({}, { nationalIdentificationNumber: null, vat: '' }),
    ).toEqual({});
    expect(droppedIdentifiers({}, null)).toEqual({});
  });
});

describe('switzerland choiceAfterRestriction', () => {
  it('should_clear_the_choice_when_option_2_is_selected_and_becomes_restricted', () => {
    expect(choiceAfterRestriction(2, true)).toBeNull();
  });

  it('should_keep_option_1_and_option_3_when_option_2_is_restricted', () => {
    expect(choiceAfterRestriction(1, true)).toBe(1);
    expect(choiceAfterRestriction(3, true)).toBe(3);
  });

  it('should_keep_the_choice_when_nothing_is_restricted', () => {
    expect(choiceAfterRestriction(2, false)).toBe(2);
    expect(choiceAfterRestriction(null, false)).toBeNull();
  });

  it('should_keep_a_cleared_choice_cleared_when_the_restriction_is_lifted', () => {
    expect(choiceAfterRestriction(null, true)).toBeNull();
    expect(choiceAfterRestriction(null, false)).toBeNull();
  });
});
