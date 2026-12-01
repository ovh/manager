import { useTranslation } from 'react-i18next';
import { OdsButton, OdsMessage, OdsText } from '@ovhcloud/ods-components/react';

/** The rules of a Swiss account could not be read: say so, and offer a retry. */
export default function SwitzerlandRulesError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  const { t } = useTranslation('account-details');
  return (
    <div className="flex flex-col gap-4">
      <OdsMessage color="critical" isDismissible={false}>
        <OdsText preset="paragraph">
          {t('account_details_ch_rules_error')}
        </OdsText>
      </OdsMessage>
      <OdsButton
        type="button"
        variant="outline"
        label={t('account_details_ch_rules_retry')}
        onClick={onRetry}
      />
    </div>
  );
}
