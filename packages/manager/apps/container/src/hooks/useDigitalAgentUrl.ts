import { Region } from '@ovh-ux/manager-config';
import { useFeatureAvailability } from '@ovh-ux/manager-react-components';
import { useShell } from '@/context';
import { BETA_MANAGER_FEATURE } from '@/container/common/nav-reshuffle-switch-back/BetaManagerButton.constants';

export const DIGITAL_AGENT_URLS: Partial<Record<Region, string>> = {
  EU: 'https://console.eu.ovhcloud.com/#/digital-agent',
  CA: 'https://console.ca.ovhcloud.com/#/digital-agent',
};

/**
 * Returns the Console v8 support page (digital agent) URL to use for the
 * support tickets links, or undefined when the legacy links must be kept.
 * Follows the new Console invitation modal gating (`pnr:beta-manager`).
 */
export const useDigitalAgentUrl = (): string | undefined => {
  const shell = useShell();
  const region: Region = shell
    .getPlugin('environment')
    .getEnvironment()
    .getRegion();
  const { data: availability } = useFeatureAvailability([
    BETA_MANAGER_FEATURE,
  ]);

  return availability?.[BETA_MANAGER_FEATURE]
    ? DIGITAL_AGENT_URLS[region]
    : undefined;
};

export default useDigitalAgentUrl;
