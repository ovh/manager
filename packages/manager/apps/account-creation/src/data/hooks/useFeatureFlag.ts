import { useQuery } from '@tanstack/react-query';
import { getFeatureFlag } from '@/data/api/featureFlag';

export const SWISS_ACCOUNT_RULES_FLAG = 'swiss-account-rules';

/**
 * The state of a feature flag, read once per page load. Off while waiting and
 * on any failure: `active` is true only after an `{"active": true}` answer.
 */
export const useFeatureFlag = (name: string) => {
  const { data, isPending } = useQuery({
    queryKey: ['/newAccount/featureFlag', name],
    queryFn: () => getFeatureFlag(name),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    retryOnMount: false,
  });
  return { active: data === true, isPending };
};

export const useSwissAccountRules = () =>
  useFeatureFlag(SWISS_ACCOUNT_RULES_FLAG);
