import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';

const frFR: Record<string, string> = JSON.parse(
  readFileSync(
    resolve(
      __dirname,
      '../../../../public/translations/account-details/Messages_fr_FR.json',
    ),
    'utf-8',
  ),
);

const SWISS_KEYS = [
  'uid_label',
  'uid_hint',
  'vat_choice_legend',
  'vat_choice_required',
  'vat_choice_option_1',
  'vat_choice_option_2',
  'vat_choice_option_3',
  'vat_choice_restricted',
  'group_uid_label',
  'group_uid_hint',
  'error_uid_required',
  'error_uid_required_to_be_registered',
  'error_uid_format',
  'error_uid_adm_number',
  'error_group_required',
  'error_group_same_uid',
  'error_group_format',
  'rules_error',
  'rules_retry',
].map((key) => `account_details_ch_${key}`);

describe('Swiss texts', () => {
  it('should_have_a_french_text_for_every_swiss_key_when_the_page_falls_back_to_it', () => {
    SWISS_KEYS.forEach((key) => expect(frFR[key]).toBeTruthy());
  });

  it('should_name_the_uid_ide_when_the_language_is_french', () => {
    expect(frFR.account_details_ch_uid_label).toMatch(/^IDE /);
  });

  it('should_never_say_intra_community_or_the_generic_vat_label_when_the_account_is_swiss', () => {
    SWISS_KEYS.forEach((key) => {
      expect(frFR[key]).not.toMatch(/intra/i);
      expect(frFR[key]).not.toContain('MWST / TVA / IVA');
    });
  });

  it('should_say_an_adm_number_is_not_a_vat_number_when_option_2_is_restricted', () => {
    expect(frFR.account_details_ch_vat_choice_restricted).toBe(
      "Un numéro ADM n'est pas un numéro de TVA.",
    );
  });
});
