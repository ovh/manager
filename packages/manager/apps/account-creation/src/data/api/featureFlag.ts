import { v6 } from '@ovh-ux/manager-core-api';

export const FEATURE_FLAG_TIMEOUT_MS = 2000;

/**
 * Get the state of a feature flag (no session needed). It is active only for
 * the exact answer `{"active": true}`; any failure or other answer is off.
 */
export const getFeatureFlag = async (
  name: string,
  timeout = FEATURE_FLAG_TIMEOUT_MS,
): Promise<boolean> => {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('Feature flag answer too late'));
    }, timeout);
  });
  try {
    const { data } = await Promise.race([
      v6.get<{ active?: unknown }>(
        `/newAccount/featureFlag/${encodeURIComponent(name)}`,
        { signal: controller.signal, timeout },
      ),
      expired,
    ]);
    return data?.active === true;
  } finally {
    clearTimeout(timer);
  }
};
