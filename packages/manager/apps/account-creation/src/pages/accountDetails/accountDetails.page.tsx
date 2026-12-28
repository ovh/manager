import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Controller, SubmitHandler, useForm, useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BaseLayout,
  Links,
  LinkType,
  Notifications,
  OvhSubsidiary,
  useNotifications,
} from '@ovh-ux/manager-react-components';
import {
  OdsButton,
  OdsCheckbox,
  OdsFormField,
  OdsInput,
  OdsRadio,
  OdsSelect,
  OdsSkeleton,
  OdsText,
  OdsMessage,
  OdsDatepicker,
} from '@ovhcloud/ods-components/react';
import {
  PHONE_NUMBER_COUNTRY_ISO_CODE,
  PhoneNumber,
  PhoneNumberControl,
  PhoneNumberCountryChangeDetail,
  PhoneNumberCountryList,
  PhoneNumberValueChangeDetail,
} from '@ovhcloud/ods-react';
import {
  ODS_BUTTON_COLOR,
  ODS_BUTTON_VARIANT,
  ODS_PHONE_NUMBER_COUNTRY_ISO_CODE,
  ODS_TEXT_PRESET,
} from '@ovhcloud/ods-components';
import { User } from '@ovh-ux/manager-config';
import { NAMESPACES } from '@ovh-ux/manager-common-translations';
import {
  ButtonType,
  PageLocation,
  PageType,
  usePageTracking,
} from '@ovh-ux/manager-react-shell-client';
import { useRules } from '@/data/hooks/useRules';
import { useSwissAccountRules } from '@/data/hooks/useFeatureFlag';
import { RulesParam } from '@/data/api/rules';
import { useEinvoicingRules } from '@/data/hooks/useEinvoicingRules';
import { useUserContext } from '@/context/user/useUser';
import { useMe } from '@/data/hooks/useMe';
import { Rule, RuleField } from '@/types/rule';
import {
  getZodSchemaFromRule,
  useZodTranslatedError,
} from '@/hooks/zod/useZod';
import { putMe } from '@/data/api/me';
import { putSmsConsent } from '@/data/api/marketing';
import { urls } from '@/routes/routes.constant';
import { useTrackingContext } from '@/context/tracking/useTracking';
import {
  FR_COUNTRIES,
  getSirenFromSiret,
  isIndividualLegalForm,
  shouldAccessOrganizationSearch,
  shouldEnableSIRENDisplay,
} from '@/helpers/flowHelper';
import {
  isTurkishCompany,
  KdvChoice,
  turkeyKdvValue,
  turkeySchemaFields,
  TurkeyServerErrors,
  turkeyServerErrors,
} from '@/helpers/turkeyHelper';
import { useDetailsRedirection } from '@/hooks/redirection/useDetailsRedirection';
import {
  useTrackError,
  useTrackBackButtonClick,
} from '@/hooks/tracking/useTracking';
import {
  COUNTRIES_VAT_LABEL,
  TRACKING_GOAL_TYPE,
} from './accountDetails.constants';
import {
  FormGroupSkeleton,
  AddressFormGroupSkeleton,
  ContactFormGroupSkeleton,
  ButtonSkeleton,
  CheckboxSkeleton,
  HeaderSkeleton,
} from '@/components/formSkeleton';
import ExitGuard from '@/components/exitGuard/ExitGuard.component';
import InvalidationRedirectGuard from '@/components/invalidationRedirectGuard/InvalidationRedirectGuard.component';
import * as germany from '@/helpers/germany/germanyHelper';
import {
  isScope,
  isSwitzerland,
} from '@/helpers/switzerland/switzerlandHelper';
import { useSwitzerlandVat } from './switzerlandVat/useSwitzerlandVat';
import { switzerlandSchemaFields } from './switzerlandVat/switzerlandSchema';
import SwitzerlandVat from './switzerlandVat/SwitzerlandVat.component';
import SwitzerlandRulesError from './switzerlandVat/SwitzerlandRulesError.component';
import { useGermanRegisterCourts } from '@/data/hooks/useGermanRegisterCourts';
import VatSelect from './vatSelect/VatSelect.component';
import TurkeyIdentifierFields from './turkeyIdentifiers/TurkeyIdentifierFields.component';
import EinvoicingAddressSelect from './einvoicingAddressSelect/EinvoicingAddressSelect.component';
import GermanRegisterId, {
  GermanRegisterIdValue,
} from './germanRegisterId/GermanRegisterId.component';

type AccountDetailsFormProps = {
  rules: Record<RuleField, Rule>;
  isLoading: boolean;
  currentUser: Partial<User>;
  updateRulesParams: (key: keyof RulesParam, value: string) => void;
  /** The rules could not be refreshed: nothing can be sent. */
  isSubmitBlocked?: boolean;
  /** The Swiss account rules apply (feature flag). */
  swissRulesActive: boolean;
};

function AccountDetailsForm({
  rules,
  isLoading,
  currentUser,
  updateRulesParams,
  isSubmitBlocked = false,
  swissRulesActive,
}: AccountDetailsFormProps) {
  const { t, i18n } = useTranslation([
    'account-details',
    'area',
    NAMESPACES.FORM,
    NAMESPACES.LANGUAGE,
    NAMESPACES.COUNTRY,
  ]);
  const { addError, addSuccess } = useNotifications();
  const {
    url: redirectionUrl,
    isLoading: isRedirectionUrlLoading,
  } = useDetailsRedirection();
  const pageTracking = usePageTracking();
  const { trackClick, trackPage } = useTrackingContext();
  const { trackError } = useTrackError('final-step');

  const {
    legalForm,
    companyDetails,
    ovhSubsidiary,
    language,
    isSMSConsentAvailable,
  } = useUserContext();

  type FormData = Partial<User> & {
    confirmSend?: boolean;
    phoneType?: string;
    smsConsent?: boolean;
    einvoicingBillingAddress?: string;
    kdvChoice?: KdvChoice;
  };

  // Türkiye — the address country and the category decide where the Turkish
  // identifiers are laid out; the API rules decide which ones, and how.
  const [formCountry, setFormCountry] = useState<string | undefined>(
    currentUser.country,
  );
  const turkishCompany = isTurkishCompany(formCountry, legalForm);
  const [turkeyRefusals, setTurkeyRefusals] = useState<TurkeyServerErrors>({});
  // Germany, spec §3: « no USt-IdNr. », unticked on creation. Ticked, no
  // USt-IdNr. is asked: its rule is not checked and the VAT is sent empty.
  const [noVat, setNoVat] = useState(false);
  const noVatSwitched = useRef(false);

  const zodSchema = useMemo(() => {
    const baseSchema = getZodSchemaFromRule(
      noVat
        ? (Object.fromEntries(
            Object.entries(rules).filter(([field]) => field !== 'vat'),
          ) as typeof rules)
        : rules,
    );
    return baseSchema.extend({
      confirmSend: z.literal(true),
      smsConsent: z.boolean().optional(),
      // requiredness is enforced by isEinvoicingSelectionMissing, not the schema
      einvoicingBillingAddress: z.string().optional(),
      ...turkeySchemaFields(rules, { country: formCountry, legalForm }),
      ...switzerlandSchemaFields(rules, {
        active: swissRulesActive,
        country: formCountry,
        legalForm,
      }),
    });
  }, [rules, noVat, formCountry, legalForm, swissRulesActive]);

  function renderTranslatedZodError(message: string | undefined, rule: Rule) {
    if (!message) return undefined;
    const { key, options } = useZodTranslatedError(message, rule);
    return t(key as string, { ...options, ...{ ns: NAMESPACES.FORM } });
  }

  type FormValues = z.infer<typeof zodSchema>;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isValid, isDirty, touchedFields },
  } = useForm<FormValues>({
    defaultValues: {
      country: currentUser.country || 'GB',
      language: currentUser.language || 'en_GB',
      phoneType: 'mobile',
      phoneCountry: currentUser.phoneCountry || 'GB',
      organisation: companyDetails?.name,
      companyNationalIdentificationNumber: companyDetails?.secondaryCNIN,
      nationalIdentificationNumber: companyDetails?.primaryCNIN,
      vat: companyDetails?.vatID,
      address: companyDetails?.address || currentUser.address || '',
      zip: companyDetails?.zipCode || currentUser.zip || '',
      city: companyDetails?.city || currentUser.city || '',
      legalform: legalForm,
      smsConsent: false,
      einvoicingBillingAddress: '',
    } as Partial<FormValues>,
    mode: 'onTouched',
    resolver: zodResolver(zodSchema),
  });

  const [phoneNumberLocale] = i18n.language.split('_');
  const vatLabel = useMemo(
    () => (ovhSubsidiary && COUNTRIES_VAT_LABEL[ovhSubsidiary]) || 'VAT',
    [ovhSubsidiary],
  );
  const shouldDisplaySIREN = useMemo(
    () => shouldEnableSIRENDisplay(currentUser.country, legalForm),
    [currentUser.country, legalForm],
  );

  const corporationIdValue = useWatch({
    control,
    name: 'companyNationalIdentificationNumber',
  });

  const sirenValue = useMemo(
    () =>
      getSirenFromSiret(
        corporationIdValue,
        rules?.companyNationalIdentificationNumber?.regularExpression,
      ),
    [
      corporationIdValue,
      rules?.companyNationalIdentificationNumber?.regularExpression,
    ],
  );

  const areaLabel = useMemo(() => {
    if (
      currentUser?.country &&
      ['AU', 'US', 'IN'].includes(currentUser.country)
    )
      return 'state';
    return currentUser?.country === 'CA' ? 'province' : 'area';
  }, [currentUser.country]);

  const phoneCountry = watch('phoneCountry');
  const phoneType = watch('phoneType');
  const phone = watch('phone');
  const country = watch('country');

  const separateSIRENAndSIRET = useMemo(() => {
    return country === 'FR' && rules?.companyNationalIdentificationNumber;
  }, [country, rules?.companyNationalIdentificationNumber]);

  // FR + DROM (FR_COUNTRIES) B2B/B2G: VAT + e-invoicing address grouped in a
  // "Facturation" section
  const showEinvoicingSection =
    FR_COUNTRIES.includes(country || '') &&
    Boolean(rules?.companyNationalIdentificationNumber);

  const {
    data: einvoicingRules,
    refetch: refetchEinvoicingRules,
  } = useEinvoicingRules(
    corporationIdValue,
    legalForm,
    country,
    // sirenValue is only set when the SIRET matches the rules regularExpression
    showEinvoicingSection && !!sirenValue,
  );
  const einvoicingRule = einvoicingRules?.einvoicingBillingAddress;

  // A selection is only required when the picker is shown (several addresses):
  // the empty and single-address cases are informational only. Empty entries are
  // ignored, /newAccount/rules answers in: [''] when it knows no address.
  const einvoicingAddressValue = watch('einvoicingBillingAddress');
  const isEinvoicingSelectionMissing =
    Boolean(einvoicingRule?.mandatory) &&
    (einvoicingRule?.in?.filter(Boolean).length ?? 0) > 1 &&
    !einvoicingAddressValue;

  // Germany (spec « 06 Germany Customer Master Data: Front End »): the rules
  // decide which identifiers show, their formats (the register id as its EUID)
  // and whether they are mandatory; `germany` adds what they cannot say.
  const germanScope = germany.isScope(country, legalForm);
  // The box switched the VAT rule on or off: check the VAT again with it
  // (never on mount, an untouched field shows no error).
  useEffect(() => {
    if (noVatSwitched.current) trigger('vat');
  }, [noVat, trigger]);
  const [registerId, setRegisterId] = useState<GermanRegisterIdValue>({
    court: '',
    number: '',
  });
  const registerIdShown =
    germanScope && Boolean(rules?.companyNationalIdentificationNumber);
  const {
    data: germanCourts,
    isError: isGermanCourtsError,
  } = useGermanRegisterCourts(registerIdShown);
  const germanRegisterIdIssue = registerIdShown
    ? germany.registerIdIssue(registerId.court, registerId.number)
    : null;
  const vatValue = watch('vat');
  const ninValue = watch('nationalIdentificationNumber');
  const swiss = useSwitzerlandVat({
    active: swissRulesActive,
    country,
    legalForm,
    rules,
    uid: String(ninValue ?? ''),
    current: currentUser,
    setUid: (value) =>
      setValue('nationalIdentificationNumber', value, {
        shouldDirty: true,
        shouldValidate: true,
      }),
  });
  /** Spec §3: a USt-IdNr., or the « no USt-IdNr. » box ticked. */
  const germanVatMissing =
    germanScope &&
    Boolean(rules?.vat) &&
    !noVat &&
    !germany.cleanIdentifier(vatValue);
  /** Spec §1: a Company gives at least one identifier. */
  const germanIdentifierMissing =
    germanScope &&
    germany.isIdentifierMissing(
      legalForm,
      {
        nationalIdentificationNumber: ninValue,
        companyNationalIdentificationNumber: corporationIdValue,
        vat: vatValue,
      },
      rules,
    );
  const germanSaveBlocked =
    Boolean(germanRegisterIdIssue) ||
    germanVatMissing ||
    germanIdentifierMissing;
  /** As in account edition: a German identifier loses its spaces, its format is the rules'. */
  const toIdentifier = (onChange: (value: string) => void) => (event: {
    detail?: { value?: unknown };
  }) => onChange(germany.cleanIdentifier(String(event.detail?.value ?? '')));

  // VAT field, rendered in the "Facturation" (FR B2B/B2G) or legal section
  const vatField = (
    <Controller
      control={control}
      name="vat"
      render={({ field: { name, value, onChange, onBlur } }) => (
        <OdsFormField>
          <label
            htmlFor={name}
            slot="label"
            aria-label={t('account_details_field_vat', {
              vatLabel,
              interpolation: { escapeValue: false },
            })}
          >
            <OdsText preset="caption">
              {t('account_details_field_vat', {
                vatLabel,
                interpolation: { escapeValue: false },
              })}
              {rules?.vat?.mandatory && ' *'}
            </OdsText>
          </label>

          {separateSIRENAndSIRET && companyDetails?.vatID ? (
            <VatSelect vatId={companyDetails.vatID} onValueChange={onChange} />
          ) : (
            <>
              <OdsInput
                name="vat"
                id={name}
                value={value}
                hasError={!!errors[name]}
                onOdsChange={germanScope ? toIdentifier(onChange) : onChange}
                onOdsBlur={onBlur}
              />
              {errors.vat && rules?.vat && (
                <OdsText
                  className="text-critical leading-[0.8]"
                  preset="caption"
                >
                  {renderTranslatedZodError(errors.vat.message, rules?.vat)}
                </OdsText>
              )}
              {!errors.vat && germanVatMissing && touchedFields.vat && (
                <OdsText
                  className="text-critical leading-[0.8]"
                  preset="caption"
                >
                  {t('account_details_de_error_vat_required_or_tick')}
                </OdsText>
              )}
            </>
          )}
        </OdsFormField>
      )}
    />
  );

  const cninLabel = separateSIRENAndSIRET
    ? t('account_details_field_siret')
    : t('account_details_field_companyNationalIdentificationNumber');

  useEffect(() => {
    setValue('phone', '');
    if (phoneType === 'landline' && isSMSConsentAvailable) {
      setValue('smsConsent', false);
    }
  }, [phoneType, isSMSConsentAvailable, setValue]);

  useEffect(() => {
    if (phoneCountry) {
      updateRulesParams('phoneCountry', phoneCountry);
    }
  }, [phoneCountry]);

  // Türkiye — the KDV is never typed: `vat` holds the VKN when the organisation
  // has a KDV number (and the VKN is valid), `''` otherwise. No `vat` rule: no
  // KDV, nothing to derive.
  const kdvChoice = (watch('kdvChoice' as never) as unknown) as
    | KdvChoice
    | undefined;
  const vkn = watch('nationalIdentificationNumber');
  useEffect(() => {
    if (!turkishCompany || !rules?.vat) return;
    setValue(
      'vat',
      turkeyKdvValue(kdvChoice, vkn, rules?.nationalIdentificationNumber),
      { shouldValidate: false },
    );
  }, [turkishCompany, rules, kdvChoice, vkn]);

  useEffect(() => {
    if (country) {
      setFormCountry(country);
      updateRulesParams('country', country);
      // Another head office, another « no USt-IdNr. » answer.
      setNoVat(false);
      setTurkeyRefusals({});
      if (country !== currentUser.country) {
        setValue('language', '');
      }
      if (!phone && country !== phoneCountry) {
        setValue('phoneCountry', country);
      }
    }
  }, [country]);

  const { mutate: addAccountDetails, isPending: isFormPending } = useMutation({
    mutationFn: async (payload: FormData) => {
      const {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        confirmSend,
        smsConsent,
        einvoicingBillingAddress,
        // Türkiye — the KDV choice only decides `vat`; it is never sent.
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        kdvChoice: unsentKdvChoice,
        ...updatedUser
      } = payload;

      // TODO(back): add einvoicingBillingAddress to the shared User type.
      await putMe(({
        ...updatedUser,
        // PUT /me only accepts an empty string or a VAT validated by
        // /newAccount/rules. The zod schema turns the "no VAT" selection (and
        // any empty optional field) back into undefined, which would drop the
        // attribute from the payload and leave the detected VAT untouched.
        ...('vat' in updatedUser && { vat: updatedUser.vat ?? '' }),
        einvoicingBillingAddress,
      } as unknown) as Partial<User>);

      if (isSMSConsentAvailable && payload.phoneType === 'mobile') {
        await putSmsConsent(smsConsent);
      }
    },
    onSuccess: () => {
      trackPage({
        pageName: `final-step_${i18n.language}_${language}_${legalForm}`,
        pageType: PageType.bannerSuccess,
        pageCategory: 'banner',
        goalType: TRACKING_GOAL_TYPE,
      });
      addSuccess(
        <OdsText preset={ODS_TEXT_PRESET.paragraph}>
          {t('account_details_success_message')}
        </OdsText>,
        true,
      );
      window.location.assign(redirectionUrl!);
    },
    onError: (error, variables) => {
      if (turkishCompany) {
        setTurkeyRefusals(
          turkeyServerErrors(
            (error as { response?: { data?: { message?: string } } })?.response
              ?.data?.message,
          ),
        );
      }
      // Any 400 while an address was selected is treated as "address no longer
      // active in the PPF directory" (RG6): re-prompt instead of the generic
      // error. TODO(back): use the backend's specific error code once available.
      if (
        variables?.einvoicingBillingAddress &&
        (error as { status?: number })?.status === 400
      ) {
        setValue('einvoicingBillingAddress', '');
        refetchEinvoicingRules();
        addError(
          <OdsText preset={ODS_TEXT_PRESET.paragraph}>
            {t('account_details_einvoicing_stale_address')}
          </OdsText>,
          true,
        );
        return;
      }
      trackError(error.message);
      // A Swiss account shows the reason of the refusal in the form.
      if (swiss.showRefusal(error)) return;
      addError(
        <OdsText preset={ODS_TEXT_PRESET.paragraph}>
          {t('account_details_error_message')}
        </OdsText>,
        true,
      );
    },
  });

  const handleValidateClick: SubmitHandler<FormValues> = (formData) => {
    if (pageTracking) {
      trackClick(pageTracking, {
        location: PageLocation.page,
        buttonType: ButtonType.button,
        actions: [
          'account-create-check-customer-informations',
          'confirm',
          `${ovhSubsidiary}_${language}_${legalForm}`,
        ],
        goalType: TRACKING_GOAL_TYPE,
      });
    }
    addAccountDetails(({
      // Spec §7: the identifiers the rules of the legal form do not describe
      // while /me holds them, sent empty (individual: all three).
      ...(germany.isGermany(country)
        ? germany.droppedIdentifiers(rules, currentUser)
        : {}),
      ...swiss.dropped,
      ...(swiss.shown ? swiss.withIdentifiers(formData) : formData),
      // Spec §3: the box ticked, the VAT (out of the schema) is sent empty.
      ...(germanScope && noVat && { vat: '' }),
    } as unknown) as FormData);
  };

  // National identification number: in the personal section, or the German
  // W-IdNr., first of the German identifiers (spec §2).
  const ninLabel = germanScope
    ? t('account_details_de_nin_label')
    : t('account_details_field_nationalIdentificationNumber');
  const ninField = (
    <Controller
      control={control}
      name="nationalIdentificationNumber"
      render={({ field: { name, value, onChange, onBlur } }) => (
        <OdsFormField>
          <label htmlFor={name} slot="label" aria-label={ninLabel}>
            <OdsText preset="caption">
              {ninLabel}
              {rules?.nationalIdentificationNumber?.mandatory && ' *'}
            </OdsText>
          </label>
          <OdsInput
            isReadonly={!rules}
            name={name}
            id={name}
            value={value}
            maxlength={
              rules?.nationalIdentificationNumber?.maxLength || undefined
            }
            hasError={!!errors[name]}
            onOdsChange={germanScope ? toIdentifier(onChange) : onChange}
            onOdsBlur={onBlur}
          />
          {germanScope && (
            <OdsText preset="caption">
              {t('account_details_de_nin_hint')}
            </OdsText>
          )}
          {errors.nationalIdentificationNumber &&
            rules?.nationalIdentificationNumber && (
              <OdsText className="text-critical leading-[0.8]" preset="caption">
                {germanScope &&
                errors.nationalIdentificationNumber.message === 'error_pattern'
                  ? t('account_details_de_error_nin_format')
                  : renderTranslatedZodError(
                      errors.nationalIdentificationNumber.message,
                      rules?.nationalIdentificationNumber,
                    )}
              </OdsText>
            )}
        </OdsFormField>
      )}
    />
  );

  return (
    <>
      {!isValid && <ExitGuard />}
      <Notifications />
      <form
        onSubmit={handleSubmit(handleValidateClick)}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col">
          <OdsText className="block" preset={ODS_TEXT_PRESET.heading4}>
            {t('account_details_section_personal')}
          </OdsText>
          <Controller
            control={control}
            name="firstname"
            render={({ field: { name, value, onChange, onBlur } }) => {
              const labelFirstName = !isIndividualLegalForm(legalForm)
                ? t('account_details_field_corporation_firstname')
                : t('account_details_field_firstname');
              return (
                <OdsFormField>
                  <label
                    htmlFor={name}
                    slot="label"
                    aria-label={labelFirstName}
                  >
                    <OdsText preset="caption">
                      {labelFirstName}
                      {rules?.firstname?.mandatory && ' *'}
                    </OdsText>
                  </label>
                  <OdsInput
                    isReadonly={!rules}
                    name={name}
                    id={name}
                    value={value}
                    maxlength={rules?.firstname?.maxLength || undefined}
                    hasError={!!errors[name]}
                    onOdsChange={onChange}
                    onOdsBlur={onBlur}
                  />
                  {errors.firstname && rules?.firstname && (
                    <OdsText
                      className="text-critical leading-[0.8]"
                      preset="caption"
                    >
                      {renderTranslatedZodError(
                        errors.firstname.message,
                        rules?.firstname,
                      )}
                    </OdsText>
                  )}
                </OdsFormField>
              );
            }}
          />
          <Controller
            control={control}
            name="name"
            render={({ field: { name, value, onChange, onBlur } }) => {
              const labelName = !isIndividualLegalForm(legalForm)
                ? t('account_details_field_corporation_lastname')
                : t('account_details_field_name');
              return (
                <OdsFormField>
                  <label htmlFor={name} slot="label" aria-label={labelName}>
                    <OdsText preset="caption">
                      {labelName}
                      {rules?.name?.mandatory && ' *'}
                    </OdsText>
                  </label>
                  <OdsInput
                    isReadonly={!rules}
                    name={name}
                    id={name}
                    value={value}
                    maxlength={rules?.name?.maxLength || undefined}
                    hasError={!!errors[name]}
                    onOdsChange={onChange}
                    onOdsBlur={onBlur}
                  />
                  {errors.name && rules?.name && (
                    <OdsText
                      className="text-critical leading-[0.8]"
                      preset="caption"
                    >
                      {renderTranslatedZodError(
                        errors.name.message,
                        rules?.name,
                      )}
                    </OdsText>
                  )}
                </OdsFormField>
              );
            }}
          />
          {rules?.displayName && (
            <Controller
              control={control}
              name="displayName"
              render={({ field: { name, value, onChange, onBlur } }) => (
                <OdsFormField>
                  <label
                    htmlFor={name}
                    slot="label"
                    aria-label={t('account_details_field_displayName')}
                  >
                    <OdsText preset="caption">
                      {t('account_details_field_displayName')}
                      {rules?.displayName?.mandatory && ' *'}
                    </OdsText>
                  </label>
                  <OdsInput
                    isReadonly={!rules}
                    name={name}
                    id={name}
                    value={value}
                    maxlength={rules?.displayName?.maxLength || undefined}
                    hasError={!!errors[name]}
                    onOdsChange={onChange}
                    onOdsBlur={onBlur}
                  />
                  {errors.displayName && rules?.displayName && (
                    <OdsText
                      className="text-critical leading-[0.8]"
                      preset="caption"
                    >
                      {renderTranslatedZodError(
                        errors.displayName.message,
                        rules?.displayName,
                      )}
                    </OdsText>
                  )}
                </OdsFormField>
              )}
            />
          )}
          {/* Display national identification number if legal form is individual and national identification number rule is present */}
          {/* Türkiye — the VKN is rendered at the top of the legal block. */}
          {rules?.nationalIdentificationNumber &&
            !separateSIRENAndSIRET &&
            !turkishCompany &&
            !germanScope &&
            !swiss.shown &&
            ninField}
          {rules?.sex?.mandatory && (
            <Controller
              control={control}
              name="sex"
              render={({ field }) => (
                <OdsFormField>
                  <label
                    htmlFor={field.name}
                    slot="label"
                    aria-label={t('account_details_field_sex')}
                  >
                    <OdsText preset="caption">
                      {t('account_details_field_sex')}
                      {rules?.sex?.mandatory && ' *'}
                    </OdsText>
                  </label>
                  <div className="w-full flex flex-row gap-4 mb-4">
                    {rules?.sex.in?.map((sex: string) => (
                      <div key={sex} className="flex leading-none gap-4">
                        <OdsRadio
                          name={field.name}
                          id={field.name}
                          value={sex}
                          isChecked={field.value === sex}
                          onOdsChange={field.onChange}
                          className="cursor-pointer"
                        ></OdsRadio>
                        <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                          {t(`account_details_sex_option_${sex}`)}
                        </OdsText>
                      </div>
                    ))}
                  </div>
                </OdsFormField>
              )}
            />
          )}
          {rules?.birthDay?.mandatory && (
            <Controller
              control={control}
              name="birthDay"
              render={({ field }) => {
                const birthDayRegex = rules?.birthDay?.regularExpression
                  ? new RegExp(rules.birthDay.regularExpression)
                  : null;
                return (
                  <OdsFormField>
                    <label
                      htmlFor={field.name}
                      slot="label"
                      aria-label={t('account_details_field_birthDay')}
                    >
                      <OdsText preset="caption">
                        {t('account_details_field_birthDay')}
                        {rules?.birthDay?.mandatory && ' *'}
                      </OdsText>
                    </label>
                    <OdsDatepicker
                      name={field.name}
                      id={field.name}
                      value={
                        field.value &&
                        (!birthDayRegex ||
                          birthDayRegex.test(String(field.value)))
                          ? new Date(field.value as string)
                          : undefined
                      }
                      hasError={!!errors.birthDay}
                      onOdsChange={(e) => {
                        const date = e.detail?.value as Date | undefined;
                        if (
                          date instanceof Date &&
                          !Number.isNaN(date.getTime())
                        ) {
                          const y = date.getFullYear();
                          const m = String(date.getMonth() + 1).padStart(
                            2,
                            '0',
                          );
                          const d = String(date.getDate()).padStart(2, '0');
                          field.onChange(`${y}-${m}-${d}`);
                        }
                      }}
                      onOdsBlur={field.onBlur}
                    />
                    {errors.birthDay && rules?.birthDay && (
                      <OdsText
                        className="text-critical leading-[0.8]"
                        preset="caption"
                      >
                        {errors.birthDay.message === 'error_pattern'
                          ? t('account_details_error_birthDay_under_18')
                          : renderTranslatedZodError(
                              errors.birthDay.message,
                              rules?.birthDay,
                            )}
                      </OdsText>
                    )}
                  </OdsFormField>
                );
              }}
            />
          )}
        </div>

        {(rules?.organisation ||
          rules?.vat ||
          rules?.companyNationalIdentificationNumber) && (
          <div className="flex flex-col">
            <OdsText className="block" preset={ODS_TEXT_PRESET.heading4}>
              {t('account_details_section_legal')}
            </OdsText>
            {/* Türkiye — VKN, the KDV choice, the read-only KDV, then MERSİS No
                or DETSİS No, at the top of the legal block. */}
            {turkishCompany && (
              <TurkeyIdentifierFields
                control={control}
                errors={errors}
                rules={rules}
                legalForm={legalForm}
                kdvChoice={kdvChoice}
                vat={watch('vat') ?? ''}
                serverErrors={turkeyRefusals}
                onFieldChange={(name) =>
                  setTurkeyRefusals((previous) => ({
                    ...previous,
                    [name]: undefined,
                    // The KDV follows the tax number.
                    ...(name === 'nationalIdentificationNumber' && {
                      vat: undefined,
                    }),
                  }))
                }
              />
            )}
            <Controller
              control={control}
              name="organisation"
              render={({ field: { name, value, onChange, onBlur } }) => (
                <OdsFormField>
                  <label
                    htmlFor={name}
                    slot="label"
                    aria-label={t('account_details_field_corporation_name')}
                  >
                    <OdsText preset="caption">
                      {t('account_details_field_corporation_name')}
                      {rules?.organisation?.mandatory && ' *'}
                    </OdsText>
                  </label>
                  <OdsInput
                    isReadonly={Boolean(companyDetails?.name)}
                    name="organisation"
                    id={name}
                    value={value}
                    maxlength={rules?.organisation?.maxLength || undefined}
                    hasError={!!errors[name]}
                    onOdsChange={onChange}
                    onOdsBlur={onBlur}
                  />
                  {errors.organisation && rules?.organisation && (
                    <OdsText
                      className="text-critical leading-[0.8]"
                      preset="caption"
                    >
                      {renderTranslatedZodError(
                        errors.organisation.message,
                        rules?.organisation,
                      )}
                    </OdsText>
                  )}
                </OdsFormField>
              )}
            />
            {rules?.corporationType && (
              <Controller
                control={control}
                name="corporationType"
                render={({ field: { name, value, onChange, onBlur } }) => (
                  <OdsFormField className="w-full">
                    <OdsText
                      preset="caption"
                      aria-label={t('account_details_field_corporationType')}
                    >
                      <label htmlFor={name}>
                        {t('account_details_field_corporationType')}
                        {rules?.corporationType?.mandatory && ' *'}
                      </label>
                    </OdsText>
                    {!isLoading && (
                      <>
                        <OdsSelect
                          name={name}
                          id={name}
                          value={value}
                          onOdsChange={onChange}
                          onOdsBlur={onBlur}
                          isDisabled={!rules}
                          className="flex-1"
                          key={`corporation_type_${rules?.corporationType?.in?.join(
                            '_',
                          ) || 'empty'}`}
                        >
                          {rules?.corporationType?.in?.map((type) => (
                            <option key={type} value={type}>
                              {t(
                                `account_details_field_corporationType_${type}`,
                              )}
                            </option>
                          ))}
                        </OdsSelect>
                      </>
                    )}
                  </OdsFormField>
                )}
              />
            )}
            {germanScope && (
              // Spec §2: W-IdNr., register id, « no USt-IdNr. », USt-IdNr. —
              // each one only when the rules describe it.
              <>
                {germany.requiresIdentifier(legalForm) && (
                  <OdsMessage
                    color={
                      germanIdentifierMissing && noVat
                        ? 'critical'
                        : 'information'
                    }
                    isDismissible={false}
                    className="my-2"
                  >
                    <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                      {t('account_details_de_info')}
                    </OdsText>
                  </OdsMessage>
                )}
                {rules?.nationalIdentificationNumber && ninField}
                {registerIdShown && (
                  <Controller
                    control={control}
                    name="companyNationalIdentificationNumber"
                    render={({ field: { onChange, onBlur } }) => (
                      <GermanRegisterId
                        court={registerId.court}
                        number={registerId.number}
                        courts={germanCourts}
                        courtsError={isGermanCourtsError}
                        issue={germanRegisterIdIssue}
                        error={renderTranslatedZodError(
                          errors.companyNationalIdentificationNumber?.message,
                          rules.companyNationalIdentificationNumber,
                        )}
                        mandatory={
                          rules.companyNationalIdentificationNumber.mandatory
                        }
                        onChange={(next) => {
                          setRegisterId(next);
                          // Spec §4: sent as one EUID, checked by the rules.
                          onChange(
                            germany.toEuid(
                              next.court,
                              next.number,
                              germany.REGISTER_TYPES,
                            ),
                          );
                        }}
                        onBlur={onBlur}
                      />
                    )}
                  />
                )}
                {rules?.vat && (
                  <>
                    <OdsFormField>
                      <div className="w-full flex flex-row gap-4 items-center cursor-pointer">
                        <OdsCheckbox
                          inputId="noVat"
                          id="noVat"
                          name="noVat"
                          isChecked={noVat}
                          onClick={() => {
                            // Spec §3: ticked, the USt-IdNr. is hidden and
                            // emptied; unticked, it is asked again.
                            noVatSwitched.current = true;
                            setValue('vat', '', {
                              shouldDirty: true,
                              shouldTouch: noVat,
                            });
                            setNoVat(!noVat);
                          }}
                          className="flex-[0]"
                        ></OdsCheckbox>
                        <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                          <label htmlFor="noVat">
                            {t(`account_details_de_no_vat_${legalForm}`)}
                          </label>
                        </OdsText>
                      </div>
                    </OdsFormField>
                    {!noVat && vatField}
                  </>
                )}
              </>
            )}
            {swiss.shown && <SwitzerlandVat {...swiss.block} />}
            {rules?.companyNationalIdentificationNumber &&
              !turkishCompany &&
              !germanScope && (
                <Controller
                  control={control}
                  name="companyNationalIdentificationNumber"
                  render={({ field: { name, value, onChange, onBlur } }) => (
                    <>
                      <OdsFormField>
                        <label
                          htmlFor={name}
                          slot="label"
                          aria-label={cninLabel}
                        >
                          <OdsText preset="caption">
                            {cninLabel}
                            {rules?.companyNationalIdentificationNumber
                              ?.mandatory && ' *'}
                          </OdsText>
                        </label>
                        <OdsInput
                          isReadonly={Boolean(companyDetails?.secondaryCNIN)}
                          name="companyNationalIdentificationNumber"
                          id={name}
                          value={value}
                          maxlength={
                            rules?.companyNationalIdentificationNumber
                              ?.maxLength || undefined
                          }
                          hasError={!!errors[name]}
                          onOdsChange={(event) => {
                            const nextValue = String(
                              event.detail?.value ?? '',
                            ).replace(/\s+/g, '');
                            onChange(nextValue);
                          }}
                          onOdsBlur={onBlur}
                        />
                        {errors.companyNationalIdentificationNumber &&
                          rules?.companyNationalIdentificationNumber && (
                            <OdsText
                              className="text-critical leading-[0.8]"
                              preset="caption"
                            >
                              {renderTranslatedZodError(
                                errors.companyNationalIdentificationNumber
                                  .message,
                                rules?.companyNationalIdentificationNumber,
                              )}
                            </OdsText>
                          )}
                      </OdsFormField>
                      {shouldDisplaySIREN && (
                        <OdsFormField>
                          <label
                            htmlFor="nationalIdentificationNumber"
                            slot="label"
                            aria-label={t('account_details_field_siren')}
                          >
                            <OdsText preset="caption">
                              {t('account_details_field_siren')}
                            </OdsText>
                          </label>
                          <OdsInput
                            isReadonly
                            name="nationalIdentificationNumber"
                            id="nationalIdentificationNumber"
                            value={sirenValue}
                          />
                        </OdsFormField>
                      )}
                    </>
                  )}
                />
              )}
            {rules?.italianSDI && (
              <Controller
                control={control}
                name="italianSDI"
                render={({ field: { name, value, onChange, onBlur } }) => (
                  <OdsFormField>
                    <label
                      htmlFor={name}
                      slot="label"
                      aria-label={t('account_details_field_italian_sdi')}
                    >
                      <OdsText preset="caption">
                        {t('account_details_field_italian_sdi')}
                        {rules?.italianSDI?.mandatory && ' *'}
                      </OdsText>
                    </label>
                    <OdsInput
                      name="italianSDI"
                      id={name}
                      value={value}
                      maxlength={rules?.italianSDI?.maxLength || undefined}
                      hasError={!!errors[name]}
                      onOdsChange={onChange}
                      onOdsBlur={onBlur}
                    />
                    {errors.italianSDI && rules?.italianSDI && (
                      <OdsText
                        className="text-critical leading-[0.8]"
                        preset="caption"
                      >
                        {renderTranslatedZodError(
                          errors.italianSDI.message,
                          rules?.italianSDI,
                        )}
                      </OdsText>
                    )}
                  </OdsFormField>
                )}
              />
            )}
            {/* Türkiye — the KDV is the read-only field of the Turkish block. */}
            {!showEinvoicingSection &&
              !turkishCompany &&
              !germanScope &&
              !swiss.shown &&
              vatField}
            {rules?.purposeOfPurchase && (
              <Controller
                control={control}
                name="purposeOfPurchase"
                render={({ field: { name, value, onChange, onBlur } }) => (
                  <OdsFormField className="w-full">
                    <OdsText
                      preset="caption"
                      aria-label={t('account_details_field_purchase_purpose')}
                    >
                      <label htmlFor={name}>
                        {t('account_details_field_purchase_purpose')}
                        {rules?.purposeOfPurchase?.mandatory && ' *'}
                      </label>
                    </OdsText>
                    {!isLoading && (
                      <>
                        <OdsSelect
                          name={name}
                          id={name}
                          value={value}
                          onOdsChange={onChange}
                          onOdsBlur={onBlur}
                          isDisabled={!rules}
                          className="flex-1"
                          key={`purpose_purchase_${rules?.purposeOfPurchase?.in?.join(
                            '_',
                          ) || 'empty'}`}
                        >
                          {rules?.purposeOfPurchase?.in?.map((type) => (
                            <option key={type} value={type}>
                              {t(
                                `account_details_field_purchase_purpose_reason_for_${type}`,
                              )}
                            </option>
                          ))}
                        </OdsSelect>
                      </>
                    )}
                  </OdsFormField>
                )}
              />
            )}
          </div>
        )}

        {showEinvoicingSection && (
          <div className="flex flex-col">
            <OdsText className="block" preset={ODS_TEXT_PRESET.heading4}>
              {t('account_details_einvoicing_section_title')}
            </OdsText>

            {vatField}

            {einvoicingRule && (
              <Controller
                control={control}
                name="einvoicingBillingAddress"
                render={({ field: { value, onChange } }) => (
                  <EinvoicingAddressSelect
                    rule={einvoicingRule}
                    legalForm={legalForm}
                    value={value as string | undefined}
                    onValueChange={onChange}
                  />
                )}
              />
            )}
          </div>
        )}

        <div className="flex flex-col">
          <OdsText className="block" preset={ODS_TEXT_PRESET.heading4}>
            {t(`account_details_section_address_${legalForm}`)}
          </OdsText>
          {currentUser.ovhSubsidiary === OvhSubsidiary.IN && (
            <OdsMessage color="warning" isDismissible={false} className="my-2">
              <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                <Trans
                  t={t}
                  i18nKey="account_details_section_address_kyc_info"
                  components={{
                    strong: <strong />,
                    ul: <ul />,
                    li: <li />,
                  }}
                />
              </OdsText>
            </OdsMessage>
          )}
          <Controller
            control={control}
            name="country"
            render={({ field: { name, value, onChange, onBlur } }) => (
              <OdsFormField className="w-full">
                <OdsText preset="caption">
                  <label htmlFor={name}>
                    {t('account_details_field_country')}
                    {rules?.country?.mandatory && ' *'}
                  </label>
                </OdsText>
                {!isLoading ? (
                  <OdsSelect
                    isDisabled={currentUser.country !== 'UNKNOWN'}
                    name={name}
                    id={name}
                    value={value}
                    onOdsChange={onChange}
                    onOdsBlur={onBlur}
                    className="flex-1"
                  >
                    {rules?.country?.in?.map((countryCode: string) => (
                      <option key={countryCode} value={countryCode}>
                        {t(`country_${countryCode}`, {
                          ns: NAMESPACES.COUNTRY,
                        })}
                      </option>
                    ))}
                  </OdsSelect>
                ) : (
                  <OdsSkeleton className="w-full" />
                )}
              </OdsFormField>
            )}
          />
          <Controller
            control={control}
            name="address"
            render={({ field: { name, value, onChange, onBlur } }) => (
              <OdsFormField>
                <label
                  htmlFor={name}
                  slot="label"
                  aria-label={t('account_details_section_address_individual')}
                >
                  <OdsText preset="caption">
                    {t('account_details_section_address_individual')}
                    {rules?.address?.mandatory && ' *'}
                  </OdsText>
                </label>
                <OdsInput
                  isReadonly={Boolean(companyDetails?.address)}
                  name="address"
                  id={name}
                  value={value}
                  maxlength={rules?.address?.maxLength || undefined}
                  hasError={!!errors[name]}
                  onOdsChange={onChange}
                  onOdsBlur={onBlur}
                />
                {errors.address && rules?.address && (
                  <OdsText
                    className="text-critical leading-[0.8]"
                    preset="caption"
                  >
                    {renderTranslatedZodError(
                      errors.address.message,
                      rules?.address,
                    )}
                  </OdsText>
                )}
              </OdsFormField>
            )}
          />
          {rules.area && (
            <Controller
              control={control}
              name="area"
              render={({ field: { name, value, onChange, onBlur } }) => (
                <OdsFormField className="w-full">
                  <OdsText
                    preset="caption"
                    aria-label={t('account_details_field_area')}
                  >
                    <label htmlFor={name}>
                      {t(`account_details_field_${areaLabel}`)}
                      {rules?.area?.mandatory && ' *'}
                    </label>
                  </OdsText>
                  {!isLoading && (
                    <OdsSelect
                      name={name}
                      id={name}
                      value={value}
                      onOdsChange={onChange}
                      onOdsBlur={onBlur}
                      isDisabled={!rules}
                      className="flex-1"
                      hasError={!!errors[name]}
                      key={`areas_for_${country}_${rules?.area.in?.length ||
                        0}`}
                    >
                      {rules?.area.in?.map((area: string) => (
                        <option key={area} value={area}>
                          {t(`area_${currentUser.country}_${area}`, {
                            ns: 'area',
                          })}
                        </option>
                      ))}
                    </OdsSelect>
                  )}
                  {errors.area && rules?.area && (
                    <OdsText
                      className="text-critical leading-[0.8]"
                      preset="caption"
                    >
                      {renderTranslatedZodError(
                        errors.area.message,
                        rules?.area,
                      )}
                    </OdsText>
                  )}
                </OdsFormField>
              )}
            />
          )}
          <Controller
            control={control}
            name="zip"
            render={({ field: { name, value, onChange, onBlur } }) => (
              <OdsFormField>
                <label
                  htmlFor={name}
                  slot="label"
                  aria-label={t('account_details_field_zip')}
                >
                  <OdsText preset="caption">
                    {t('account_details_field_zip')}
                    {rules?.zip?.mandatory && ' *'}
                  </OdsText>
                </label>
                <OdsInput
                  isReadonly={Boolean(companyDetails?.zipCode)}
                  name="zip"
                  id={name}
                  value={value}
                  maxlength={rules?.zip?.maxLength || undefined}
                  hasError={!!errors[name]}
                  onOdsChange={onChange}
                  onOdsBlur={onBlur}
                />
                {errors.zip && rules?.zip && (
                  <OdsText
                    className="text-critical leading-[0.8]"
                    preset="caption"
                  >
                    {renderTranslatedZodError(errors.zip.message, rules?.zip)}
                  </OdsText>
                )}
              </OdsFormField>
            )}
          />
          <Controller
            control={control}
            name="city"
            render={({ field: { name, value, onChange, onBlur } }) => (
              <OdsFormField>
                <label
                  htmlFor={name}
                  slot="label"
                  aria-label={t('account_details_field_city')}
                >
                  <OdsText preset="caption">
                    {t('account_details_field_city')}
                    {rules?.city?.mandatory && ' *'}
                  </OdsText>
                </label>
                <OdsInput
                  isReadonly={Boolean(companyDetails?.city)}
                  name="address"
                  id={name}
                  value={value}
                  maxlength={rules?.city?.maxLength || undefined}
                  hasError={!!errors[name]}
                  onOdsChange={onChange}
                  onOdsBlur={onBlur}
                />
                {errors.city && rules?.city && (
                  <OdsText
                    className="text-critical leading-[0.8]"
                    preset="caption"
                  >
                    {renderTranslatedZodError(errors.city.message, rules?.city)}
                  </OdsText>
                )}
              </OdsFormField>
            )}
          />
        </div>

        <div className="flex flex-col">
          <OdsText className="block" preset={ODS_TEXT_PRESET.heading4}>
            {t('account_details_section_contact')}
          </OdsText>
          {rules?.phoneType ? (
            <Controller
              control={control}
              name="phoneType"
              render={({ field }) => (
                <OdsFormField className="w-full mt-8 mb-4 flex flex-row gap-4">
                  {rules?.phoneType.in?.map((type: string) => (
                    <div key={type} className="flex leading-none gap-4">
                      <OdsRadio
                        name={field.name}
                        id={field.name}
                        value={type}
                        isChecked={field.value === type}
                        onOdsChange={field.onChange}
                        className="cursor-pointer"
                      ></OdsRadio>
                      <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                        {t(`account_details_phone_type_option_${type}`)}
                      </OdsText>
                    </div>
                  ))}
                </OdsFormField>
              )}
            />
          ) : (
            <div className="flex flex-row gap-4 mt-8 mb-4">
              <OdsSkeleton className="w-full" />
              <OdsSkeleton className="w-full" />
            </div>
          )}
          <Controller
            control={control}
            name="phone"
            render={({ field: { name, onBlur } }) => (
              <OdsFormField>
                <OdsText
                  preset="caption"
                  aria-label={t('account_details_field_phone')}
                >
                  <label htmlFor={name}>
                    {t('account_details_field_phone')}
                    {rules?.phone?.mandatory && ' *'}
                  </label>
                </OdsText>
                <PhoneNumber
                  name={name}
                  id={name}
                  key={phoneType}
                  countries={
                    rules?.phoneCountry && rules?.phoneCountry.in
                      ? [
                          ...rules?.phoneCountry.in
                            .filter(
                              (countryCode: string) =>
                                ODS_PHONE_NUMBER_COUNTRY_ISO_CODE[
                                  countryCode.toLowerCase() as keyof typeof ODS_PHONE_NUMBER_COUNTRY_ISO_CODE
                                ],
                            )
                            .map(
                              (countryCode: string) =>
                                countryCode.toLowerCase() as ODS_PHONE_NUMBER_COUNTRY_ISO_CODE,
                            ),
                        ]
                      : []
                  }
                  locale={phoneNumberLocale}
                  invalid={!!errors[name]}
                  onCountryChange={(e: PhoneNumberCountryChangeDetail) => {
                    setValue('phoneCountry', e.value?.toUpperCase() as string);
                  }}
                  onValueChange={(e: PhoneNumberValueChangeDetail) => {
                    setValue('phone', e.formattedValue || '');
                  }}
                  onBlur={onBlur}
                  country={
                    phoneCountry?.toLocaleLowerCase() as
                      | PHONE_NUMBER_COUNTRY_ISO_CODE
                      | undefined
                  }
                  className="w-full flex flex-row"
                >
                  <PhoneNumberCountryList />
                  <PhoneNumberControl loading={isLoading} />
                </PhoneNumber>
                {errors.phone && rules?.phone && (
                  <OdsText
                    className="text-critical leading-[0.8]"
                    preset="caption"
                  >
                    {renderTranslatedZodError(
                      errors.phone.message,
                      rules?.phone,
                    )}
                  </OdsText>
                )}
              </OdsFormField>
            )}
          />
        </div>

        <div className="flex flex-col">
          <OdsText className="block" preset={ODS_TEXT_PRESET.heading4}>
            {t('account_details_section_support')}
          </OdsText>
          <Controller
            control={control}
            name="language"
            render={({ field: { name, value, onChange, onBlur } }) => (
              <OdsFormField className="w-full">
                <OdsText
                  preset="caption"
                  aria-label={t('account_details_field_preferred_language')}
                >
                  <label htmlFor={name}>
                    {t('account_details_field_preferred_language')}
                    {rules?.language?.mandatory && ' *'}
                  </label>
                </OdsText>
                {!isLoading && (
                  <>
                    <OdsSelect
                      name={name}
                      id={name}
                      value={value}
                      onOdsChange={onChange}
                      onOdsBlur={onBlur}
                      isDisabled={!rules}
                      className="flex-1"
                      key={`languages_for_${country}_${rules?.language.in
                        ?.length || 0}`}
                    >
                      {rules?.language
                        ? rules?.language.in?.map((lang: string) => (
                            <option key={lang} value={lang}>
                              {t(`language_${lang}`, {
                                ns: NAMESPACES.LANGUAGE,
                              })}
                            </option>
                          ))
                        : null}
                    </OdsSelect>
                    {errors.language && rules?.language && (
                      <OdsText
                        className="text-critical leading-[0.8]"
                        preset="caption"
                      >
                        {renderTranslatedZodError(
                          errors.language.message,
                          rules?.language,
                        )}
                      </OdsText>
                    )}
                  </>
                )}
              </OdsFormField>
            )}
          />
        </div>

        {isSMSConsentAvailable && phoneType === 'mobile' && (
          <div className="flex flex-col">
            <Controller
              control={control}
              name="smsConsent"
              render={({ field: { name, value, onChange, onBlur } }) => (
                <OdsFormField>
                  <div className="w-full flex flex-row gap-4 items-center cursor-pointer ">
                    <OdsCheckbox
                      inputId={name}
                      hasError={!!errors[name]}
                      id={name}
                      name={name}
                      onOdsBlur={onBlur}
                      isChecked={Boolean(value)}
                      value={(value as unknown) as string}
                      onClick={() => onChange(!value)}
                      className="flex-[0]"
                    ></OdsCheckbox>
                    <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                      <label htmlFor={name}>
                        {t('account_details_field_sms_consent')}
                      </label>
                    </OdsText>
                  </div>
                  {errors.smsConsent && (
                    <OdsText
                      className="text-critical leading-[0.8]"
                      preset="caption"
                    >
                      {t('required_field', { ns: NAMESPACES.FORM })}
                    </OdsText>
                  )}
                </OdsFormField>
              )}
            />
          </div>
        )}

        <div className="flex flex-col">
          <Controller
            control={control}
            name="confirmSend"
            render={({ field: { name, value, onChange, onBlur } }) => (
              <OdsFormField>
                <div className="w-full flex flex-row gap-4 items-center cursor-pointer ">
                  <OdsCheckbox
                    inputId={name}
                    hasError={!!errors[name]}
                    id={name}
                    name={name}
                    onOdsBlur={onBlur}
                    isChecked={Boolean(value)}
                    value={(value as unknown) as string}
                    onClick={() => onChange(!value)}
                    className="flex-[0]"
                  ></OdsCheckbox>
                  <OdsText preset={ODS_TEXT_PRESET.paragraph}>
                    <label htmlFor={name}>
                      {t('account_details_field_confirm_send')}
                    </label>
                  </OdsText>
                </div>
                {errors.confirmSend && (
                  <OdsText
                    className="text-critical leading-[0.8]"
                    preset="caption"
                  >
                    {t('required_field', { ns: NAMESPACES.FORM })}
                  </OdsText>
                )}
              </OdsFormField>
            )}
          />
        </div>
        <OdsButton
          type="submit"
          slot="actions"
          className="w-full"
          isDisabled={
            !isValid ||
            !isDirty ||
            isEinvoicingSelectionMissing ||
            germanSaveBlocked ||
            swiss.saveBlocked ||
            isSubmitBlocked
          }
          color={ODS_BUTTON_COLOR.primary}
          variant={ODS_BUTTON_VARIANT.default}
          isLoading={
            isFormPending || isRedirectionUrlLoading || !redirectionUrl
          }
          data-testid="confirm-btn"
          label={t('account_details_button_validate')}
        ></OdsButton>
      </form>
    </>
  );
}

export default function AccountDetailsPage() {
  const { t } = useTranslation('account-details');
  const { t: tCommon } = useTranslation('common');
  const { t: tAction } = useTranslation(NAMESPACES.ACTIONS);
  const [searchParams] = useSearchParams();
  const { legalForm, companyDetails, country } = useUserContext();
  const { data: currentUser, isLoading: isCurrentUserLoading } = useMe();
  const wentThroughOrganizationSearch = shouldAccessOrganizationSearch(
    country,
    legalForm,
  );
  const { trackBackButtonClick } = useTrackBackButtonClick();
  const { trackError } = useTrackError('check-customer-informations');

  const header = {
    title: t(
      `account_details_title_${legalForm}${
        companyDetails?.name ? '_prefilled' : ''
      }`,
    ),
  };

  const [rulesParams, setRulesParams] = useState<RulesParam>({
    country,
    language: currentUser?.language || undefined,
    legalform: legalForm,
    ovhSubsidiary: currentUser?.ovhSubsidiary,
    phoneCountry: country,
  });

  const swissRulesFlag = useSwissAccountRules(Boolean(currentUser));
  const swissRulesActive = swissRulesFlag.active;

  const {
    data: rules,
    refetch: refetchRules,
    isLoading: isRulesLoading,
    error,
    isEnabled: isRulesEnabled,
  } = useRules(
    rulesParams,
    undefined,
    Boolean(currentUser) && Boolean(country) && Boolean(legalForm),
  );

  const updateRulesParams = useCallback(
    (key: keyof RulesParam, value: string) => {
      setRulesParams((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    [],
  );

  useEffect(() => {
    if (!currentUser) return;
    setRulesParams({
      country: country ?? currentUser.country,
      language: currentUser.language || undefined,
      legalform: legalForm ?? currentUser.legalform,
      ovhSubsidiary: currentUser.ovhSubsidiary || undefined,
      phoneCountry: country ?? currentUser.country,
    });
  }, [currentUser, country, legalForm]);

  useEffect(() => {
    if (!isRulesEnabled) return;
    refetchRules();
  }, [rulesParams]);

  useEffect(() => {
    if (error) {
      trackError(error.message);
    }
  }, [error]);

  // A Swiss account is told when its rules cannot be read, and can retry;
  // every other country keeps the skeleton.
  const swissRulesFailed =
    swissRulesActive && isSwitzerland(country) && !!error;
  // A Swiss business screen waits for the flag (2 s at most), others never.
  const swissFlagPending =
    isScope(country, legalForm) && swissRulesFlag.isLoading;

  const formSkeleton = (
    <div className="flex flex-col gap-8">
      <FormGroupSkeleton />
      <FormGroupSkeleton />
      <AddressFormGroupSkeleton />
      <ContactFormGroupSkeleton />
      <CheckboxSkeleton />
      <ButtonSkeleton />
    </div>
  );

  return (
    <>
      <Links
        label={tAction('back')}
        type={LinkType.back}
        href={`#${
          wentThroughOrganizationSearch ? urls.company : urls.accountType
        }?${searchParams.toString()}`}
        className="flex mb-6"
        onClickReturn={() => trackBackButtonClick()}
      />
      {wentThroughOrganizationSearch && (
        <OdsText preset={ODS_TEXT_PRESET.caption}>
          {tCommon('step', { current: 2, total: 2 })}
        </OdsText>
      )}
      <BaseLayout header={header}>
        <InvalidationRedirectGuard
          fallback={
            <>
              <HeaderSkeleton />
              {formSkeleton}
            </>
          }
        >
          <OdsText preset={ODS_TEXT_PRESET.paragraph} className="mb-6">
            {t('account_details_info_message')}
          </OdsText>
          {swissRulesFailed && (
            <SwitzerlandRulesError onRetry={() => refetchRules()} />
          )}
          {!rules ||
          isRulesLoading ||
          isCurrentUserLoading ||
          swissFlagPending ? (
            !swissRulesFailed && formSkeleton
          ) : (
            <AccountDetailsForm
              isSubmitBlocked={swissRulesFailed}
              swissRulesActive={swissRulesActive}
              rules={rules}
              isLoading={isRulesLoading || isCurrentUserLoading}
              currentUser={{
                ...(currentUser || {}),
                country: country ?? currentUser?.country,
              }}
              updateRulesParams={updateRulesParams}
            />
          )}
        </InvalidationRedirectGuard>
      </BaseLayout>
    </>
  );
}
