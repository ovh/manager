import { PropsWithChildren } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  focusManager,
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { apiClient } from '@ovh-ux/manager-core-api';
import { SWISS_F1_FEATURE, useSwissAccountRules } from './useFeatureFlag';

vi.mock('@ovh-ux/manager-core-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@ovh-ux/manager-core-api')>()),
  apiClient: { aapi: { get: vi.fn() } },
}));

const get = vi.mocked(apiClient.aapi.get);
const answer = (data: unknown) =>
  get.mockResolvedValue({ data, status: 200 } as never);
const failWith = (status: number) =>
  get.mockRejectedValue(
    Object.assign(new Error(`Request failed ${status}`), {
      response: { status },
    }),
  );

let queryClient: QueryClient;
const wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);
const readFlag = (enabled = true) =>
  renderHook(() => useSwissAccountRules(enabled), { wrapper });

describe('useSwissAccountRules', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should_ask_the_feature_availability_bff_with_the_swiss_token', async () => {
    answer({ [SWISS_F1_FEATURE]: true });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(get).toHaveBeenCalledTimes(1);
    expect(get.mock.calls[0][0]).toBe('/feature/account:f1-swiss/availability');
  });

  it('should_be_off_while_the_answer_is_not_received', () => {
    get.mockReturnValue(new Promise(() => {}));
    const { result } = readFlag();
    expect(result.current).toEqual({ active: false, isLoading: true });
  });

  it('should_be_active_when_the_bff_answers_true', async () => {
    answer({ [SWISS_F1_FEATURE]: true });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.active).toBe(true));
    expect(result.current.isLoading).toBe(false);
  });

  it('should_be_off_when_the_bff_answers_false', async () => {
    answer({ [SWISS_F1_FEATURE]: false });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.active).toBe(false);
  });

  it('should_be_off_when_the_token_is_missing_in_the_answer', async () => {
    answer({});
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.active).toBe(false);
  });

  it.each([
    ['a string', 'true'],
    ['a number', 1],
    ['null', null],
    ['an empty string', ''],
    ['an HTML string', '<html>Not JSON</html>'],
  ])('should_be_off_when_the_bff_answers_%s', async (_name, value) => {
    answer({ [SWISS_F1_FEATURE]: value });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.active).toBe(false);
  });

  it.each([404, 500])(
    'should_be_off_without_retry_when_the_bff_answers_%s',
    async (status) => {
      failWith(status);
      const { result } = readFlag();
      await waitFor(() => expect(result.current.isLoading).toBe(false));
      expect(result.current.active).toBe(false);
      expect(get).toHaveBeenCalledTimes(1);
    },
  );

  it('should_be_off_without_retry_when_the_network_fails', async () => {
    get.mockRejectedValue(new Error('Network Error'));
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.active).toBe(false);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('should_not_ask_nor_wait_when_the_call_is_not_enabled', async () => {
    answer({ [SWISS_F1_FEATURE]: true });
    const { result } = readFlag(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(get).not.toHaveBeenCalled();
    expect(result.current).toEqual({ active: false, isLoading: false });
  });

  it('should_be_off_when_the_answer_takes_more_than_2_seconds', async () => {
    vi.useFakeTimers();
    get.mockReturnValue(new Promise(() => {}));
    const { result } = readFlag();
    await act(() => vi.advanceTimersByTimeAsync(1990));
    expect(result.current.isLoading).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(20));
    expect(result.current).toEqual({ active: false, isLoading: false });
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('should_ignore_the_answer_when_it_arrives_after_2_seconds', async () => {
    vi.useFakeTimers();
    let late: (value: unknown) => void = () => {};
    get.mockReturnValue(
      new Promise((resolve) => {
        late = resolve;
      }),
    );
    const { result } = readFlag();
    await act(() => vi.advanceTimersByTimeAsync(2020));
    expect(result.current.active).toBe(false);
    await act(async () =>
      late({ data: { [SWISS_F1_FEATURE]: true }, status: 200 }),
    );
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(result.current).toEqual({ active: false, isLoading: false });
  });

  it('should_accept_the_answer_when_it_arrives_before_2_seconds', async () => {
    vi.useFakeTimers();
    get.mockReturnValue(
      new Promise((resolve) => {
        setTimeout(
          () => resolve({ data: { [SWISS_F1_FEATURE]: true }, status: 200 }),
          1500,
        );
      }),
    );
    const { result } = readFlag();
    await act(() => vi.advanceTimersByTimeAsync(1520));
    expect(result.current.active).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(result.current.active).toBe(true);
  });

  it('should_ask_again_when_the_page_is_mounted_again', async () => {
    answer({ [SWISS_F1_FEATURE]: true });
    const first = readFlag();
    await waitFor(() => expect(first.result.current.active).toBe(true));
    first.unmount();
    // gcTime 0 drops the answer on the next tick
    await new Promise((resolve) => setTimeout(resolve, 10));
    const second = readFlag();
    await waitFor(() => expect(second.result.current.active).toBe(true));
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('should_be_off_on_the_second_mount_when_the_flag_flipped_in_between', async () => {
    answer({ [SWISS_F1_FEATURE]: true });
    const first = readFlag();
    await waitFor(() => expect(first.result.current.active).toBe(true));
    first.unmount();
    // gcTime 0 drops the answer on the next tick
    await new Promise((resolve) => setTimeout(resolve, 10));
    answer({ [SWISS_F1_FEATURE]: false });
    const second = readFlag();
    expect(second.result.current.active).toBe(false);
    await waitFor(() => expect(second.result.current.isLoading).toBe(false));
    expect(second.result.current.active).toBe(false);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('should_not_ask_again_when_the_window_gets_the_focus_or_the_network_comes_back', async () => {
    answer({ [SWISS_F1_FEATURE]: true });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.active).toBe(true));
    act(() => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
      onlineManager.setOnline(false);
      onlineManager.setOnline(true);
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(get).toHaveBeenCalledTimes(1);
  });
});
