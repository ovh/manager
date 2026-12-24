import { useEffect, useState } from 'react';
import { useFeatureAvailability } from '@ovh-ux/manager-react-components';

export const SWISS_F1_FEATURE = 'account:f1-swiss';
export const FEATURE_FLAG_TIMEOUT_MS = 2000;

/**
 * The Swiss rules flag, read from the feature availability BFF. Off while
 * waiting and on any failure: `active` is true only for an answer `true`.
 * No call is made while `enabled` is false.
 */
export const useSwissAccountRules = (enabled: boolean) => {
  const { data, isLoading } = useFeatureAvailability([SWISS_F1_FEATURE], {
    enabled,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });
  const [expired, setExpired] = useState(false);

  // After the limit the flag is off, a late answer is ignored.
  useEffect(() => {
    if (!isLoading) return undefined;
    const timer = setTimeout(() => setExpired(true), FEATURE_FLAG_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return {
    active: !expired && data?.[SWISS_F1_FEATURE] === true,
    isLoading: isLoading && !expired,
  };
};
