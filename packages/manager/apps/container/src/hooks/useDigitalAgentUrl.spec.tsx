import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useDigitalAgentUrl, DIGITAL_AGENT_URLS } from './useDigitalAgentUrl';

const mockGetRegion = vi.fn();
const mockUseFeatureAvailability = vi.fn();

vi.mock('@/context', () => ({
  useShell: () => ({
    getPlugin: () => ({
      getEnvironment: () => ({ getRegion: mockGetRegion }),
    }),
  }),
}));

vi.mock('@ovh-ux/manager-react-components', () => ({
  useFeatureAvailability: (features: string[]) =>
    mockUseFeatureAvailability(features),
}));

describe('useDigitalAgentUrl', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each(['EU', 'CA'] as const)(
    'should return the %s Console v8 support URL when pnr:beta-manager is available',
    (region) => {
      mockGetRegion.mockReturnValue(region);
      mockUseFeatureAvailability.mockReturnValue({
        data: { 'pnr:beta-manager': true },
      });
      const { result } = renderHook(() => useDigitalAgentUrl());
      expect(result.current).toBe(DIGITAL_AGENT_URLS[region]);
      expect(mockUseFeatureAvailability).toHaveBeenCalledWith([
        'pnr:beta-manager',
      ]);
    },
  );

  it('should return undefined when pnr:beta-manager is not available', () => {
    mockGetRegion.mockReturnValue('EU');
    mockUseFeatureAvailability.mockReturnValue({
      data: { 'pnr:beta-manager': false },
    });
    const { result } = renderHook(() => useDigitalAgentUrl());
    expect(result.current).toBeUndefined();
  });

  it('should return undefined while feature availability is loading', () => {
    mockGetRegion.mockReturnValue('EU');
    mockUseFeatureAvailability.mockReturnValue({ data: undefined });
    const { result } = renderHook(() => useDigitalAgentUrl());
    expect(result.current).toBeUndefined();
  });

  it('should return undefined on US region', () => {
    mockGetRegion.mockReturnValue('US');
    mockUseFeatureAvailability.mockReturnValue({
      data: { 'pnr:beta-manager': true },
    });
    const { result } = renderHook(() => useDigitalAgentUrl());
    expect(result.current).toBeUndefined();
  });
});
