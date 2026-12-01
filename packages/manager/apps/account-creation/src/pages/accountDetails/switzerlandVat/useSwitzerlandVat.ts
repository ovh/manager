import { useState } from 'react';
import { Rule } from '@/types/rule';
import {
  isScope,
  normalizeUid,
  VatChoice,
  vatFor,
} from '@/helpers/switzerland/switzerlandHelper';

type Params = {
  country?: string | null;
  legalForm?: string | null;
  rules: Partial<Record<string, Rule>>;
  /** The UID as typed in the form. */
  uid: string;
  setUid: (value: string) => void;
};

/**
 * The state of the Swiss block (VAT choice and group UID) and what it adds to
 * the creation request. The rules decide what shows; the page only wires it.
 */
export function useSwitzerlandVat({
  country,
  legalForm,
  rules,
  uid,
  setUid,
}: Params) {
  const scope = isScope(country, legalForm);
  // The rules decide: without a UID rule nothing is shown or sent.
  const shown = scope && !!rules.nationalIdentificationNumber;
  const [choice, setChoice] = useState<VatChoice | null>(null);
  const [groupUid, setGroupUid] = useState('');

  const groupMissing = shown && choice === 3 && !normalizeUid(groupUid);

  /** The identifiers of the request: `vat` always, an empty UID never. */
  const withIdentifiers = <T extends Record<string, unknown>>(data: T) => {
    const { nationalIdentificationNumber: typed, ...rest } = data;
    const nin = normalizeUid(String(typed ?? uid));
    return {
      ...rest,
      ...(nin && { nationalIdentificationNumber: nin }),
      vat: vatFor(choice, uid, groupUid),
    };
  };

  return {
    /** A Swiss business category: the generic UID and VAT fields never show. */
    scope,
    shown,
    saveBlocked: shown && (choice === null || groupMissing),
    withIdentifiers,
    block: {
      uid,
      uidMandatory: !!rules.nationalIdentificationNumber?.mandatory,
      onUid: setUid,
      onUidBlur: () => {},
      choice,
      onChoice: setChoice,
      groupUid,
      onGroupUid: setGroupUid,
      onGroupUidBlur: () => {},
    },
  };
}
