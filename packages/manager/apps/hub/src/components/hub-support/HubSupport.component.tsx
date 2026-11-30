import React, { useContext, useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { OdsHTMLAnchorElementRel, OdsHTMLAnchorElementTarget } from '@ovhcloud/ods-common-core';
import { ODS_THEME_COLOR_INTENT, ODS_THEME_TYPOGRAPHY_LEVEL } from '@ovhcloud/ods-common-theming';
import {
  ODS_CHIP_SIZE,
  ODS_ICON_NAME,
  ODS_ICON_SIZE,
  ODS_TEXT_SIZE,
} from '@ovhcloud/ods-components';
import { OsdsChip, OsdsIcon, OsdsLink, OsdsText, OsdsTile } from '@ovhcloud/ods-components/react';

import { useFeatureAvailability } from '@ovh-ux/manager-react-components';
import { ShellContext } from '@ovh-ux/manager-react-shell-client';

import { Skeletons } from '@/components/skeletons/Skeletons.component';
import { useFetchHubSupport } from '@/data/hooks/apiHubSupport/useHubSupport';

import TileError from '../tile-error/TileError.component';
import { BETA_MANAGER_FEATURE, DIGITAL_AGENT_URLS, SUPPORT_URLS } from './HubSupport.constants';
import { HubSupportHelp } from './hub-support-help/HubSupportHelp.component';
import { HubSupportTable } from './hub-support-table/HubSupportTable.component';

export default function HubSupport() {
  const { t } = useTranslation('hub/support');
  const { t: tCommon } = useTranslation('hub');
  const { data, refetch, isLoading, error } = useFetchHubSupport();
  const context = useContext(ShellContext);
  const { navigation } = context.shell;
  const { environment } = context;
  const region = environment.getRegion();
  const { ovhSubsidiary } = environment.getUser();
  const isEUOrCA = ['EU', 'CA'].includes(region);
  const { data: availability } = useFeatureAvailability([BETA_MANAGER_FEATURE]);
  const isNewConsoleAvailable = Boolean(availability?.[BETA_MANAGER_FEATURE]);

  const [urlSeeAll, setUrlSeeAll] = useState<string>('');

  useEffect(() => {
    void (async () => {
      let url: string;
      if (!isEUOrCA) {
        url = (await navigation.getURL('dedicated', '#/ticket', {})) as string;
      } else if (isNewConsoleAvailable) {
        url = DIGITAL_AGENT_URLS[region];
      } else {
        url = SUPPORT_URLS.allTickets + ovhSubsidiary;
      }
      setUrlSeeAll(url);
    })();
  }, [isNewConsoleAvailable]);

  return (
    <OsdsTile className="block w-full p-6" inline>
      {isLoading ? (
        <Skeletons />
      ) : (
        <div className="flex flex-col">
          {error && (
            <TileError
              className="block p-4"
              message={t('hub_support_error')}
              refetch={void refetch}
            />
          )}
          {!error && !data.count && <HubSupportHelp />}
          {!error && !!data.count && (
            <>
              <div className="mb-2 flex items-center gap-4">
                <OsdsText
                  color={ODS_THEME_COLOR_INTENT.primary}
                  level={ODS_THEME_TYPOGRAPHY_LEVEL.heading}
                  className="block"
                  size={ODS_TEXT_SIZE._400}
                >
                  {t('hub_support_title')}
                </OsdsText>
                <OsdsChip color={ODS_THEME_COLOR_INTENT.primary} size={ODS_CHIP_SIZE.sm}>
                  {data.count}
                </OsdsChip>
                <div className="ml-auto flex items-center gap-4">
                  <OsdsIcon
                    hoverable
                    data-testid="refresh-icon"
                    className="cursor-pointer"
                    onClick={() => void refetch()}
                    name={ODS_ICON_NAME.REFRESH}
                    size={ODS_ICON_SIZE.xs}
                    color={ODS_THEME_COLOR_INTENT.primary}
                  />
                  <OsdsLink
                    href={urlSeeAll}
                    target={
                      isEUOrCA
                        ? OdsHTMLAnchorElementTarget._blank
                        : OdsHTMLAnchorElementTarget._self
                    }
                    rel={isEUOrCA ? OdsHTMLAnchorElementRel.noreferrer : undefined}
                    color={ODS_THEME_COLOR_INTENT.primary}
                    className="text-right font-bold"
                  >
                    {tCommon('hub_support_see_more')}
                    <span slot="end">
                      <OsdsIcon
                        hoverable
                        name={ODS_ICON_NAME.EXTERNAL_LINK}
                        size={ODS_ICON_SIZE.xs}
                        color={ODS_THEME_COLOR_INTENT.primary}
                      />
                    </span>
                  </OsdsLink>
                </div>
              </div>
              <div className="w-full">
                <HubSupportTable tickets={data.data} />
              </div>
            </>
          )}
        </div>
      )}
    </OsdsTile>
  );
}
