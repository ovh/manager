import { useTranslation } from 'react-i18next';
import { Control, Controller, FieldErrors } from 'react-hook-form';
import {
  OdsCheckbox,
  OdsFormField,
  OdsInput,
  OdsText,
} from '@ovhcloud/ods-components/react';
import { ODS_TEXT_PRESET } from '@ovhcloud/ods-components';
import { NAMESPACES } from '@ovh-ux/manager-common-translations';
import { Rule, RuleField } from '@/types/rule';
import {
  cleanIdentifier,
  ukraineErrorKey,
  UkraineServerErrors,
} from '@/helpers/ukraine/ukraineHelper';

type UkraineIdentifierFieldsProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors: FieldErrors<any>;
  rules: Record<RuleField, Rule>;
  legalForm?: string;
  notVatPayer: boolean;
  onNotVatPayerChange: (notVatPayer: boolean) => void;
  serverErrors: UkraineServerErrors;
  onFieldChange: (name: keyof UkraineServerErrors) => void;
};

type FieldName = 'nationalIdentificationNumber' | 'vat';

export default function UkraineIdentifierFields({
  control,
  errors,
  rules,
  legalForm,
  notVatPayer,
  onNotVatPayerChange,
  serverErrors,
  onFieldChange,
}: UkraineIdentifierFieldsProps) {
  const { t } = useTranslation(['account-details', NAMESPACES.FORM]);

  const errorText = (name: FieldName) => {
    const message = errors[name]?.message as string | undefined;
    if (message) {
      const key = ukraineErrorKey(message);
      return key ? t(key) : t(message, { ns: NAMESPACES.FORM });
    }
    return serverErrors[name];
  };

  const identifierField = (
    name: FieldName,
    label: string,
    hint: string,
    mandatory: boolean,
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur } }) => {
        const error = errorText(name);
        return (
          <OdsFormField>
            <label htmlFor={name} slot="label" aria-label={label}>
              <OdsText preset="caption">
                {label}
                {mandatory && ' *'}
              </OdsText>
            </label>
            <OdsInput
              name={name}
              id={name}
              value={value ?? ''}
              hasError={!!error}
              onOdsChange={(event) => {
                onFieldChange(name);
                onChange(cleanIdentifier(String(event.detail?.value ?? '')));
              }}
              onOdsBlur={onBlur}
            />
            <OdsText preset="caption">{hint}</OdsText>
            {error && (
              <OdsText className="text-critical leading-[0.8]" preset="caption">
                {error}
              </OdsText>
            )}
          </OdsFormField>
        );
      }}
    />
  );

  return (
    <>
      {identifierField(
        'nationalIdentificationNumber',
        t('account_details_ua_nin_label'),
        t(
          legalForm === 'corporation'
            ? 'account_details_ua_nin_hint_corporation'
            : 'account_details_ua_nin_hint_organisation',
        ),
        rules.nationalIdentificationNumber.mandatory,
      )}
      {rules.vat && (
        <>
          <OdsFormField>
            <div className="w-full flex flex-row gap-4 items-center cursor-pointer">
              <OdsCheckbox
                inputId="notVatPayer"
                id="notVatPayer"
                name="notVatPayer"
                isChecked={notVatPayer}
                onClick={() => onNotVatPayerChange(!notVatPayer)}
                className="flex-[0]"
              ></OdsCheckbox>
              <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                <label htmlFor="notVatPayer">
                  {t('account_details_ua_not_vat_payer')}
                </label>
              </OdsText>
            </div>
          </OdsFormField>
          {!notVatPayer &&
            identifierField(
              'vat',
              t('account_details_ua_vat_label'),
              t('account_details_ua_vat_hint'),
              true,
            )}
        </>
      )}
    </>
  );
}
