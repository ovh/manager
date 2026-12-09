import { PropsWithChildren } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  focusManager,
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { v6 } from '@ovh-ux/manager-core-api';
import { useFeatureFlag, useSwissAccountRules } from './useFeatureFlag';

vi.mock('@ovh-ux/manager-core-api', () => ({ v6: { get: vi.fn() } }));

const get = vi.mocked(v6.get);
const answer = (data: unknown, status = 200) =>
  get.mockResolvedValue({ data, status } as never);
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
const readFlag = (name = 'a-flag') =>
  renderHook(() => useFeatureFlag(name), { wrapper });

describe('useFeatureFlag', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should_ask_the_no_session_route_of_the_flag_when_the_page_opens', async () => {
    answer({ active: true });
    const { result } = readFlag('a-flag');
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(get).toHaveBeenCalledTimes(1);
    expect(get.mock.calls[0][0]).toBe('/newAccount/featureFlag/a-flag');
  });

  it('should_be_off_while_the_answer_is_not_received', () => {
    get.mockReturnValue(new Promise(() => {}));
    const { result } = readFlag();
    expect(result.current).toEqual({ active: false, isPending: true });
  });

  it('should_be_active_when_the_answer_is_active_true', async () => {
    answer({ active: true });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.active).toBe(true));
    expect(result.current.isPending).toBe(false);
  });

  it('should_ignore_the_flag_name_field_when_the_answer_is_active_true', async () => {
    answer({ flagName: 'a-flag', active: true });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.active).toBe(true));
  });

  it('should_be_off_when_the_answer_is_active_false', async () => {
    answer({ active: false });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.active).toBe(false);
  });

  it.each([
    ['active as a string', { active: 'true' }],
    ['active as a number', { active: 1 }],
    ['no active key', {}],
    ['only the flag name', { flagName: 'a-flag' }],
    [
      'the flag name and active as a string',
      { flagName: 'a-flag', active: 'true' },
    ],
    ['a non-JSON body', '<html>Not JSON</html>'],
    ['an empty body', ''],
    ['a null body', null],
  ])('should_be_off_when_the_answer_has_%s', async (_name, body) => {
    answer(body);
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.active).toBe(false);
  });

  it.each([401, 403, 404, 500, 503])(
    'should_be_off_without_retry_when_the_route_answers_%s',
    async (status) => {
      failWith(status);
      const { result } = readFlag();
      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.active).toBe(false);
      expect(get).toHaveBeenCalledTimes(1);
    },
  );

  it('should_be_off_without_retry_when_the_network_fails', async () => {
    get.mockRejectedValue(new Error('Network Error'));
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.active).toBe(false);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('should_be_off_when_the_answer_takes_more_than_2_seconds', async () => {
    vi.useFakeTimers();
    get.mockReturnValue(new Promise(() => {}));
    const { result } = readFlag();
    await act(() => vi.advanceTimersByTimeAsync(1990));
    expect(result.current.isPending).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(20));
    expect(result.current).toEqual({ active: false, isPending: false });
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
    await act(async () => late({ data: { active: true }, status: 200 }));
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(result.current).toEqual({ active: false, isPending: false });
  });

  it('should_accept_the_answer_when_it_arrives_before_2_seconds', async () => {
    vi.useFakeTimers();
    get.mockReturnValue(
      new Promise((resolve) => {
        setTimeout(
          () => resolve({ data: { active: true }, status: 200 }),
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

  it('should_not_ask_again_when_the_window_gets_the_focus_or_the_network_comes_back', async () => {
    answer({ active: true });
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

  it('should_keep_the_answer_when_the_flag_flips_after_the_page_opened', async () => {
    answer({ active: true });
    const { result } = readFlag();
    await waitFor(() => expect(result.current.active).toBe(true));
    answer({ active: false });
    const second = readFlag();
    expect(second.result.current.active).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('should_not_ask_again_when_a_failed_flag_is_read_by_another_component', async () => {
    failWith(404);
    const { result } = readFlag();
    await waitFor(() => expect(result.current.isPending).toBe(false));
    const second = readFlag();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(second.result.current.active).toBe(false);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('should_read_each_flag_on_its_own_when_several_flags_coexist', async () => {
    get.mockImplementation(async (url: string) => ({
      data: { active: url.endsWith('/flag-on') },
      status: 200,
    }));
    const on = readFlag('flag-on');
    const off = readFlag('flag-off');
    await waitFor(() => expect(on.result.current.active).toBe(true));
    await waitFor(() => expect(off.result.current.isPending).toBe(false));
    expect(off.result.current.active).toBe(false);
    expect(get).toHaveBeenCalledTimes(2);
  });
});

describe('useSwissAccountRules', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient();
  });

  it('should_read_the_flag_swiss_account_rules', async () => {
    answer({ active: true });
    const { result } = renderHook(() => useSwissAccountRules(), { wrapper });
    await waitFor(() => expect(result.current.active).toBe(true));
    expect(get.mock.calls[0][0]).toBe(
      '/newAccount/featureFlag/swiss-account-rules',
    );
  });
});
