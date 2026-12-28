import { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userContext, { UserContext } from '@/context/user/user.context';
import { getRules, RulesParam } from '@/data/api/rules';
import { putMe } from '@/data/api/me';
import { Rule } from '@/types/rule';
import AccountDetailsPage from './accountDetails.page';

// `POST /newAccount/rules` is mocked per legal form as the API answers for Türkiye.

const mocks = vi.hoisted(() => ({
  me: {} as Record<string, unknown>,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { name?: string }) =>
      options?.name ? `${key}:${options.name}` : key,
    i18n: { language: 'en_GB' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));

vi.mock('@/data/api/rules', () => ({ getRules: vi.fn() }));
vi.mock('@/data/api/me', () => ({ putMe: vi.fn() }));
vi.mock('@/data/api/marketing', () => ({ putSmsConsent: vi.fn() }));
vi.mock('@/data/hooks/useMe', () => ({
  useMe: () => ({ data: mocks.me, isLoading: false }),
}));
vi.mock('@/hooks/redirection/useDetailsRedirection', () => ({
  useDetailsRedirection: () => ({ url: '#done', isLoading: false }),
}));
vi.mock('@/hooks/tracking/useTracking', () => ({
  useTrackError: () => ({ trackError: vi.fn() }),
  useTrackBackButtonClick: () => ({ trackBackButtonClick: vi.fn() }),
}));
vi.mock('@/context/tracking/useTracking', () => ({
  useTrackingContext: () => ({ trackClick: vi.fn(), trackPage: vi.fn() }),
}));
vi.mock('@/components/exitGuard/ExitGuard.component', () => ({
  default: () => null,
}));
vi.mock(
  '@/components/invalidationRedirectGuard/InvalidationRedirectGuard.component',
  () => ({ default: ({ children }: { children: ReactNode }) => children }),
);
vi.mock('@ovh-ux/manager-react-components', () => ({
  BaseLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Links: () => null,
  LinkType: { back: 'back' },
  Notifications: () => null,
  OvhSubsidiary: { IN: 'IN' },
  useNotifications: () => ({ addError: vi.fn(), addSuccess: vi.fn() }),
}));
vi.mock('@ovhcloud/ods-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@ovhcloud/ods-react')>()),
  PhoneNumber: () => null,
  PhoneNumberControl: () => null,
  PhoneNumberCountryList: () => null,
}));

/* eslint-disable @typescript-eslint/no-explicit-any */
vi.mock('@ovhcloud/ods-components/react', () => {
  const odsEvent = (event: any) => ({
    detail: { value: event.target.value },
    target: event.target,
  });
  return {
    OdsFormField: ({ children }: any) => <div>{children}</div>,
    OdsText: ({ children }: any) => <span>{children}</span>,
    OdsMessage: ({ children, color }: any) => (
      <div role="status" data-color={color}>
        {children}
      </div>
    ),
    OdsSkeleton: () => <div />,
    OdsRadio: (props: any) => (
      <input
        type="radio"
        id={props.inputId}
        name={props.name}
        value={props.value}
        checked={Boolean(props.isChecked)}
        onChange={(event) => props.onOdsChange?.(odsEvent(event))}
      />
    ),
    OdsDatepicker: () => null,
    OdsInput: (props: any) => (
      <input
        id={props.id}
        name={props.name}
        value={props.value ?? ''}
        readOnly={props.isReadonly}
        onChange={(event) => props.onOdsChange?.(odsEvent(event))}
        onBlur={(event) => {
          props.onOdsBlur?.(event);
          props.onBlur?.(event);
        }}
      />
    ),
    OdsSelect: (props: any) => (
      <select
        id={props.id}
        name={props.name}
        value={props.value ?? ''}
        disabled={props.isDisabled}
        onChange={(event) => props.onOdsChange?.(odsEvent(event))}
        onBlur={(event) => props.onOdsBlur?.(event)}
      >
        {/* As ODS 18: no empty choice of its own. */}
        {props.children}
      </select>
    ),
    OdsCheckbox: (props: any) => (
      <input
        type="checkbox"
        id={props.inputId}
        name={props.name}
        checked={Boolean(props.isChecked)}
        onChange={() => {}}
        onClick={props.onClick}
      />
    ),
    OdsButton: (props: any) => (
      <button
        type={props.type}
        disabled={props.isDisabled}
        data-testid={props['data-testid']}
      >
        {props.label}
      </button>
    ),
  };
});
/* eslint-enable @typescript-eslint/no-explicit-any */

const rule = (fieldName: string, over: Partial<Rule> = {}): Rule => ({
  fieldName: fieldName as Rule['fieldName'],
  mandatory: false,
  defaultValue: null,
  examples: null,
  in: null,
  maxLength: null,
  minLength: null,
  prefix: null,
  regularExpression: null,
  ...over,
});

const turkishRules = (legalform?: string) => {
  if (!legalform || legalform === 'individual') return [];
  const regularExpression =
    legalform === 'corporation' ? '^(\\d{10}|\\d{11})$' : '^\\d{10}$';
  return [
    rule('organisation', { mandatory: true, maxLength: 60 }),
    rule('nationalIdentificationNumber', {
      mandatory: true,
      regularExpression,
    }),
    rule('vat', { regularExpression }),
    rule('companyNationalIdentificationNumber', {
      regularExpression:
        legalform === 'administration' ? '^\\d{8}$' : '^\\d{16}$',
    }),
  ];
};

const rulesFor = (params: RulesParam) =>
  Object.fromEntries(
    [
      rule('country', { mandatory: true, in: ['TR'] }),
      rule('language', { mandatory: true, in: ['en_GB'] }),
      ...(params.country === 'TR' ? turkishRules(params.legalform) : []),
    ].map((entry) => [entry.fieldName, entry]),
  );

const queryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } });

const page = (client: QueryClient, legalForm: string) => {
  const context = ({
    legalForm,
    country: 'TR',
    ovhSubsidiary: 'WE',
    language: 'en_GB',
    isSMSConsentAvailable: false,
    setLegalForm: vi.fn(),
    setCountry: vi.fn(),
    setCompany: vi.fn(),
  } as unknown) as UserContext;
  return (
    <QueryClientProvider client={client}>
      <userContext.Provider value={context}>
        <MemoryRouter>
          <AccountDetailsPage />
        </MemoryRouter>
      </userContext.Provider>
    </QueryClientProvider>
  );
};

const renderPage = (legalForm: string) =>
  render(page(queryClient(), legalForm));

const VKN = 'account_details_field_vkn';
const VKN_TCKN = 'account_details_field_vkn_tckn';
const KDV = 'account_details_field_kdv';
const TCKN = '10000000146';

const textbox = (name: string) => screen.getByRole('textbox', { name });
const type = (name: string, value: string) =>
  fireEvent.change(textbox(name), { target: { value } });
const confirmButton = () => screen.getByTestId('confirm-btn');
const choose = (choice: 'has' | 'none', legalForm = 'corporation') =>
  fireEvent.click(
    screen.getByRole('radio', {
      name: `account_details_kdv_${choice}_${legalForm}`,
    }),
  );

const openPage = async (legalForm: string) => {
  renderPage(legalForm);
  await screen.findByRole('textbox', {
    name: 'account_details_field_corporation_name',
  });
  type('account_details_field_corporation_name', 'ACME');
  fireEvent.click(
    screen.getByRole('checkbox', {
      name: 'account_details_field_confirm_send',
    }),
  );
};

const submit = async () => {
  await waitFor(() => expect(confirmButton()).toBeEnabled());
  fireEvent.click(confirmButton());
  await waitFor(() => expect(putMe).toHaveBeenCalledTimes(1));
  return vi.mocked(putMe).mock.calls[0][0] as Record<string, unknown>;
};

describe('AccountDetailsPage — Turkish address', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.me = {
      country: 'TR',
      language: 'en_GB',
      ovhSubsidiary: 'WE',
      phoneCountry: 'TR',
    };
    vi.mocked(getRules).mockImplementation(async (params) => rulesFor(params));
    vi.mocked(putMe).mockResolvedValue({} as never);
  });

  it.each([
    ['corporation', VKN_TCKN, VKN],
    ['association', VKN, VKN_TCKN],
    ['administration', VKN, VKN_TCKN],
  ])('%s: the tax number is labelled %s', async (legalForm, shown, hidden) => {
    await openPage(legalForm);
    expect(textbox(shown)).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: hidden })).toBeNull();
  });

  it('individual: the tax number is not shown', async () => {
    renderPage('individual');
    await screen.findByTestId('confirm-btn');
    expect(screen.queryByRole('textbox', { name: VKN })).toBeNull();
    expect(screen.queryByRole('textbox', { name: VKN_TCKN })).toBeNull();
  });

  it.each(['4829157365', TCKN])(
    'company: sends %s unchanged as the tax number and the KDV number',
    async (value) => {
      await openPage('corporation');
      type(VKN_TCKN, value);
      choose('has');
      await waitFor(() => expect(textbox(KDV)).toHaveValue(value));
      expect(await submit()).toEqual(
        expect.objectContaining({
          nationalIdentificationNumber: value,
          vat: value,
        }),
      );
    },
  );

  it('company: a TCKN without a KDV number sends the vat empty', async () => {
    await openPage('corporation');
    type(VKN_TCKN, TCKN);
    choose('none');
    expect(await submit()).toEqual(
      expect.objectContaining({ nationalIdentificationNumber: TCKN, vat: '' }),
    );
  });

  it('association: refuses a TCKN with the API pattern', async () => {
    await openPage('association');
    type(VKN, TCKN);
    choose('none', 'association');
    fireEvent.blur(textbox(VKN));
    expect(
      await screen.findByText('account_details_error_vkn'),
    ).toBeInTheDocument();
    expect(confirmButton()).toBeDisabled();
  });

  it('shows the refusals of the back end until the tax number changes', async () => {
    vi.mocked(putMe).mockRejectedValue({
      message: 'Request failed',
      response: {
        data: {
          message: [
            'national_identification_number: nin refused',
            'vat: vat refused',
          ].join('\n'),
        },
      },
    });
    await openPage('corporation');
    type(VKN_TCKN, '4829157365');
    choose('has');
    await submit();
    expect(await screen.findByText('nin refused')).toBeInTheDocument();
    expect(screen.getByText('vat refused')).toBeInTheDocument();
    type(VKN_TCKN, TCKN);
    await waitFor(() => expect(screen.queryByText('nin refused')).toBeNull());
    expect(screen.queryByText('vat refused')).toBeNull();
  });
});
