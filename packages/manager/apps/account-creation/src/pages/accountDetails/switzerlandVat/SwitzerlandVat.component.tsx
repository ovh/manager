import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  OdsFormField,
  OdsInput,
  OdsMessage,
  OdsText,
} from '@ovhcloud/ods-components/react';
import {
  Radio,
  RadioControl,
  RadioGroup,
  RadioLabel,
} from '@ovhcloud/ods-react';
import { VatChoice } from '@/helpers/switzerland/switzerlandHelper';

const OPTIONS: readonly VatChoice[] = [1, 2, 3];

const ERROR_CLASS = 'text-critical leading-[0.8]';

type SwitzerlandVatProps = {
  uid: string;
  uidMandatory: boolean;
  /** Why the UID is refused, already worded. */
  uidError?: string;
  /** Option 2 is disabled: the UID cannot be copied into `vat`. */
  option2Restricted: boolean;
  /** A back end refusal that names no field. */
  refusal?: string;
  onUid: (value: string) => void;
  onUidBlur: () => void;
  choice: VatChoice | null;
  onChoice: (choice: VatChoice) => void;
  groupUid: string;
  groupUidError?: string;
  onGroupUid: (value: string) => void;
  onGroupUidBlur: () => void;
};

/**
 * The Swiss identifiers of a business account: the UID, the VAT choice (three
 * options) and, for the third, the group UID. It renders and reports; the
 * rules of the choice are in `switzerlandHelper`.
 */
export default function SwitzerlandVat({
  uid,
  uidMandatory,
  uidError,
  option2Restricted,
  refusal,
  onUid,
  onUidBlur,
  choice,
  onChoice,
  groupUid,
  groupUidError,
  onGroupUid,
  onGroupUidBlur,
}: SwitzerlandVatProps) {
  const { t } = useTranslation('account-details');
  // The ods RadioGroup keeps its checked radio when the value is emptied:
  // remount it when a chosen option is cleared.
  const previousChoice = useRef(choice);
  const cleared = useRef(0);
  if (previousChoice.current !== null && choice === null) cleared.current += 1;
  previousChoice.current = choice;
  const legendId = 'chVatChoiceLegend';
  const requiredId = 'chVatChoiceRequired';
  const restrictedId = 'chVatChoiceRestricted';
  const describedBy =
    [choice === null && requiredId, option2Restricted && restrictedId]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <>
      <OdsFormField>
        <label
          htmlFor="nationalIdentificationNumber"
          slot="label"
          aria-label={t('account_details_ch_uid_label')}
        >
          <OdsText preset="caption">
            {t('account_details_ch_uid_label')}
            {uidMandatory && ' *'}
          </OdsText>
        </label>
        <OdsInput
          name="nationalIdentificationNumber"
          id="nationalIdentificationNumber"
          value={uid}
          hasError={!!uidError}
          onOdsChange={(event) => onUid(String(event.detail?.value ?? ''))}
          onOdsBlur={onUidBlur}
        />
        {uidError ? (
          <OdsText className={ERROR_CLASS} preset="caption">
            {uidError}
          </OdsText>
        ) : (
          <OdsText preset="caption">{t('account_details_ch_uid_hint')}</OdsText>
        )}
      </OdsFormField>
      {refusal && (
        <OdsMessage color="critical" isDismissible={false}>
          <OdsText preset="paragraph">{refusal}</OdsText>
        </OdsMessage>
      )}
      <div className="flex flex-col gap-2">
        <OdsText id={legendId} preset="caption">
          {t('account_details_ch_vat_choice_legend')}
          <span aria-hidden="true"> *</span>
        </OdsText>
        <RadioGroup
          key={cleared.current}
          aria-labelledby={legendId}
          aria-invalid={choice === null ? true : undefined}
          aria-describedby={describedBy}
          value={choice ? String(choice) : ''}
          onValueChange={({ value }) => {
            if (value) onChoice(Number(value) as VatChoice);
          }}
        >
          {OPTIONS.map((option) => (
            <Radio
              key={option}
              value={String(option)}
              invalid={choice === null}
              disabled={option2Restricted && option === 2}
            >
              <RadioControl />
              <RadioLabel>
                {t(`account_details_ch_vat_choice_option_${option}`)}
              </RadioLabel>
            </Radio>
          ))}
        </RadioGroup>
        {option2Restricted && (
          <OdsText id={restrictedId} preset="caption">
            {t('account_details_ch_vat_choice_restricted')}
          </OdsText>
        )}
        {choice === null && (
          <OdsText id={requiredId} className={ERROR_CLASS} preset="caption">
            {t('account_details_ch_vat_choice_required')}
          </OdsText>
        )}
      </div>
      {choice === 3 && (
        <OdsFormField>
          <label
            htmlFor="chGroupUid"
            slot="label"
            aria-label={t('account_details_ch_group_uid_label')}
          >
            <OdsText preset="caption">
              {t('account_details_ch_group_uid_label')}
              {' *'}
            </OdsText>
          </label>
          <OdsInput
            name="chGroupUid"
            id="chGroupUid"
            value={groupUid}
            hasError={!!groupUidError}
            onOdsChange={(event) =>
              onGroupUid(String(event.detail?.value ?? ''))
            }
            onOdsBlur={onGroupUidBlur}
          />
          {groupUidError ? (
            <OdsText className={ERROR_CLASS} preset="caption">
              {groupUidError}
            </OdsText>
          ) : (
            <OdsText preset="caption">
              {t('account_details_ch_group_uid_hint')}
            </OdsText>
          )}
        </OdsFormField>
      )}
    </>
  );
}
