import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Rule } from '@/types/rule';
import {
  choiceAfterRestriction,
  droppedIdentifiers,
  groupUidIssue,
  isOption2Restricted,
  isRuleValueInvalid,
  isScope,
  isSwitzerland,
  isUidMandatory,
  normalizeUid,
  refusedField,
  uidIssue,
  uidRefusal,
  VatChoice,
  vatFor,
} from '@/helpers/switzerland/switzerlandHelper';

/** `requiredToBeRegistered` as the key part `required_to_be_registered`. */
const snake = (code: string) =>
  code.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

type Params = {
  /** The Swiss rules apply (feature flag): inactive, nothing is shown or sent. */
  active: boolean;
  country?: string | null;
  legalForm?: string | null;
  rules: Partial<Record<string, Rule>>;
  /** The UID as typed in the form. */
  uid: string;
  setUid: (value: string) => void;
  /** `GET /me`: what it holds and the category drops is sent empty. */
  current?: Record<string, unknown> | null;
};

/** The reason of a 400 from the back end, when it gives one. */
const refusalMessage = (error: unknown): string | undefined => {
  const response = (error as {
    response?: { status?: number; data?: { message?: unknown } };
  })?.response;
  const message = response?.data?.message;
  return response?.status === 400 && typeof message === 'string' && message
    ? message
    : undefined;
};

/**
 * The state of the Swiss block (VAT choice and group UID) and what it adds to
 * the creation request. The rules decide what shows; the page only wires it.
 */
export function useSwitzerlandVat({
  active,
  country,
  legalForm,
  rules,
  uid,
  setUid,
  current,
}: Params) {
  const { t } = useTranslation('account-details');
  const scope = active && isScope(country, legalForm);
  const uidRule = rules.nationalIdentificationNumber;
  // The rules decide: without a UID rule nothing is shown or sent.
  const shown = scope && !!uidRule;
  const [picked, setChoice] = useState<VatChoice | null>(null);
  // Option 2 copies the UID into `vat`: not offered for a UID the `vat`
  // format refuses (an ADM number). Option 2 selected is then cleared.
  const option2Restricted = shown && isOption2Restricted(rules, uid);
  const choice = choiceAfterRestriction(picked, option2Restricted);
  useEffect(() => {
    if (choice !== picked) setChoice(choice);
  }, [choice, picked]);
  const [groupUid, setGroupUid] = useState('');
  /** The back end refused the request: its reason and the field it names. */
  const [refusal, setRefusal] = useState<{
    field: 'nin' | 'vat' | null;
    message: string;
  } | null>(null);
  const [left, setLeft] = useState({ uid: false, group: false });

  /** Why the UID is refused: empty, or a value its rule refuses. */
  const uidProblem = shown
    ? uidIssue(uidRule, choice, uid) ??
      (isRuleValueInvalid(normalizeUid(uid), uidRule)
        ? uidRefusal(uid, legalForm)
        : null)
    : null;
  /**
   * Why the group UID of option 3 is refused. The `vat` format comes before
   * "same UID": an ADM number is refused as such, option 2 is not offered.
   */
  const groupFormatRefused =
    shown &&
    choice === 3 &&
    isRuleValueInvalid(normalizeUid(groupUid), {
      mandatory: false,
      regularExpression: rules.vat?.regularExpression ?? null,
    });
  let groupProblem: 'required' | 'sameUid' | 'format' | null = null;
  if (shown && choice === 3) {
    groupProblem = groupFormatRefused ? 'format' : groupUidIssue(uid, groupUid);
  }

  // A reason waits until the customer has left the field, or answered the
  // choice (the UID), or typed something (the group UID).
  const showUidProblem = left.uid || choice !== null;
  const showGroupProblem = left.group || !!groupUid;

  // The back end reason replaces ours under the field it names. A `vat`
  // refusal is the UID's when the VAT is a copy of it.
  const groupRefused = refusal?.field === 'vat' && choice === 3;
  const uidRefused =
    refusal?.field === 'nin' || (refusal?.field === 'vat' && !groupRefused);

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
    shown,
    saveBlocked: shown && (choice === null || !!uidProblem || !!groupProblem),
    withIdentifiers,
    /** Identifiers `/me` holds that a Swiss category no longer describes. */
    dropped:
      active && isSwitzerland(country)
        ? droppedIdentifiers(rules, current)
        : {},
    /** Shows the back end reason of a refusal; `false` when it gives none. */
    showRefusal: (error: unknown): boolean => {
      const message = shown ? refusalMessage(error) : undefined;
      if (!message) return false;
      setRefusal({ field: refusedField(message), message });
      return true;
    },
    block: {
      uid,
      uidMandatory: isUidMandatory(uidRule, choice),
      uidError: uidRefused
        ? refusal?.message
        : (showUidProblem &&
            uidProblem &&
            t(`account_details_ch_error_uid_${snake(uidProblem)}`)) ||
          undefined,
      refusal: refusal && !refusal.field ? refusal.message : undefined,
      option2Restricted,
      onUid: (value: string) => {
        setRefusal(null);
        setUid(value);
      },
      onUidBlur: () => {
        setLeft((state) => ({ ...state, uid: true }));
        setUid(normalizeUid(uid));
      },
      choice,
      onChoice: (next: VatChoice) => {
        setRefusal(null);
        setChoice(next);
      },
      groupUid,
      groupUidError: groupRefused
        ? refusal?.message
        : (showGroupProblem &&
            groupProblem &&
            t(`account_details_ch_error_group_${snake(groupProblem)}`)) ||
          undefined,
      onGroupUid: (value: string) => {
        setRefusal(null);
        setGroupUid(value);
      },
      onGroupUidBlur: () => {
        setLeft((state) => ({ ...state, group: true }));
        setGroupUid(normalizeUid(groupUid));
      },
    },
  };
}
