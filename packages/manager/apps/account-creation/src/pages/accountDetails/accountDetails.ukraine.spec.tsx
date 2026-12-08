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

// `POST /newAccount/rules` is mocked per legal form as the API answers with the Ukrainian rules on.

const mocks = vi.hoisted(() => ({
  me: {} as Record<string, unknown>,
  legacy: false,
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
    OdsRadio: () => null,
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

const ukrainianRules = (legalform?: string) => {
  if (mocks.legacy) {
    return [rule('vat', { regularExpression: '^\\d{10}$' })];
  }
  if (!legalform || legalform === 'individual') return [];
  return [
    rule('organisation', { mandatory: true, maxLength: 60 }),
    rule('nationalIdentificationNumber', {
      mandatory: true,
      regularExpression: '^[0-9]{8,10}$',
    }),
    rule('vat', {
      regularExpression: '^([0-9]{12}|[0-9]{9,10})$',
    }),
  ];
};

const rulesFor = (params: RulesParam) =>
  Object.fromEntries(
    [
      rule('country', { mandatory: true, in: ['UA'] }),
      rule('language', { mandatory: true, in: ['en_GB'] }),
      ...(params.country === 'UA' ? ukrainianRules(params.legalform) : []),
    ].map((entry) => [entry.fieldName, entry]),
  );

const queryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } });

const page = (client: QueryClient, legalForm: string) => {
  const context = ({
    legalForm,
    country: 'UA',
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

const textbox = (name: string) => screen.getByRole('textbox', { name });
const type = (name: string, value: string) =>
  fireEvent.change(textbox(name), { target: { value } });
const confirmButton = () => screen.getByTestId('confirm-btn');

const NIN = 'account_details_ua_nin_label';
const VAT = 'account_details_ua_vat_label';
const BOX = 'account_details_ua_not_vat_payer';
const box = () => screen.getByRole('checkbox', { name: BOX });

const openPage = async (legalForm: string) => {
  const view = renderPage(legalForm);
  await screen.findByRole('textbox', {
    name: 'account_details_field_corporation_name',
  });
  type('account_details_field_corporation_name', 'ACME TOV');
  fireEvent.click(
    screen.getByRole('checkbox', {
      name: 'account_details_field_confirm_send',
    }),
  );
  return view;
};

const sentBody = async () => {
  await waitFor(() => expect(confirmButton()).toBeEnabled());
  fireEvent.click(confirmButton());
  await waitFor(() => expect(putMe).toHaveBeenCalledTimes(1));
  return vi.mocked(putMe).mock.calls[0][0] as Record<string, unknown>;
};

describe('AccountDetailsPage — Ukrainian address', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.legacy = false;
    mocks.me = {
      country: 'UA',
      language: 'en_GB',
      ovhSubsidiary: 'WE',
      phoneCountry: 'UA',
    };
    vi.mocked(getRules).mockImplementation(async (params) => rulesFor(params));
    vi.mocked(putMe).mockResolvedValue({} as never);
  });

  it.each([
    ['corporation', 'account_details_ua_nin_hint_corporation'],
    ['association', 'account_details_ua_nin_hint_organisation'],
    ['administration', 'account_details_ua_nin_hint_organisation'],
  ])(
    '%s: tax number, the box unticked, then the ІПН',
    async (legalForm, hint) => {
      renderPage(legalForm);
      await screen.findByRole('textbox', { name: NIN });
      expect(screen.getByText(hint)).toBeInTheDocument();
      expect(
        screen.getByText('account_details_ua_vat_hint'),
      ).toBeInTheDocument();
      expect(box()).not.toBeChecked();
      const order = [textbox(NIN), box(), textbox(VAT)];
      const controls = Array.from(
        document.body.querySelectorAll('input, select'),
      );
      const positions = order.map((element) => controls.indexOf(element));
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
      expect(
        screen.queryByRole('textbox', { name: 'account_details_field_vat' }),
      ).toBeNull();
    },
  );

  it('individual: nothing asked, tax number and ІПН sent empty', async () => {
    renderPage('individual');
    await screen.findByTestId('confirm-btn');
    expect(screen.queryByRole('textbox', { name: NIN })).toBeNull();
    expect(screen.queryByRole('textbox', { name: VAT })).toBeNull();
    expect(screen.queryByRole('checkbox', { name: BOX })).toBeNull();
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'account_details_field_confirm_send',
      }),
    );
    expect(await sentBody()).toEqual(
      expect.objectContaining({ nationalIdentificationNumber: '', vat: '' }),
    );
  });

  it('a VAT payer: sends the tax number and the ІПН without separators', async () => {
    await openPage('corporation');
    type(NIN, '0003 2112');
    type(VAT, '1234-5678-9012');
    expect(await sentBody()).toEqual(
      expect.objectContaining({
        organisation: 'ACME TOV',
        nationalIdentificationNumber: '00032112',
        vat: '123456789012',
      }),
    );
  });

  it('asks the ІПН or the box ticked; ticked, sends the ІПН empty', async () => {
    await openPage('corporation');
    type(NIN, '00032112');
    fireEvent.blur(textbox(VAT));
    expect(
      await screen.findByText(
        'account_details_error_ukraine_vat_required_or_tick',
      ),
    ).toBeInTheDocument();
    expect(confirmButton()).toBeDisabled();
    type(VAT, '1234');
    fireEvent.click(box());
    expect(screen.queryByRole('textbox', { name: VAT })).toBeNull();
    fireEvent.click(box());
    expect(textbox(VAT)).toHaveValue('');
    fireEvent.click(box());
    expect(await sentBody()).toEqual(
      expect.objectContaining({
        nationalIdentificationNumber: '00032112',
        vat: '',
      }),
    );
  });

  it.each([
    ['corporation', '30123456789', 'account_details_error_ukraine_nin_pattern'],
    ['association', '1234567', 'account_details_error_ukraine_nin_pattern'],
    [
      'administration',
      '12345678A',
      'account_details_error_ukraine_nin_pattern',
    ],
  ])(
    '%s: the tax number %s is refused at blur',
    async (legalForm, nin, error) => {
      await openPage(legalForm);
      fireEvent.click(box());
      type(NIN, nin);
      fireEvent.blur(textbox(NIN));
      expect(await screen.findByText(error)).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
      type(NIN, '771234567');
      await waitFor(() => expect(screen.queryByText(error)).toBeNull());
      await waitFor(() => expect(confirmButton()).toBeEnabled());
    },
  );

  it('a Company accepts an RNOKPP', async () => {
    await openPage('corporation');
    type(NIN, '3012345678');
    fireEvent.click(box());
    expect(await sentBody()).toEqual(
      expect.objectContaining({ nationalIdentificationNumber: '3012345678' }),
    );
  });

  it.each([
    ['UA123456789012', 'account_details_error_ukraine_vat_pattern'],
    ['12345678', 'account_details_error_ukraine_vat_pattern'],
  ])('the ІПН %s is refused at blur', async (vat, error) => {
    await openPage('corporation');
    type(NIN, '00032112');
    type(VAT, vat);
    fireEvent.blur(textbox(VAT));
    expect(await screen.findByText(error)).toBeInTheDocument();
    expect(confirmButton()).toBeDisabled();
  });

  it('shows the refusals of the back end under their field', async () => {
    vi.mocked(putMe).mockRejectedValue({
      response: {
        status: 400,
        data: {
          message:
            'national_identification_number: refused by the back end\nvat: refused too',
        },
      },
    });
    await openPage('corporation');
    type(NIN, '00032112');
    type(VAT, '123456789012');
    await sentBody();
    expect(
      await screen.findByText('refused by the back end'),
    ).toBeInTheDocument();
    expect(screen.getByText('refused too')).toBeInTheDocument();
    type(NIN, '00032113');
    expect(screen.queryByText('refused by the back end')).toBeNull();
    expect(screen.getByText('refused too')).toBeInTheDocument();
  });

  it.each(['association', 'administration'])(
    '%s: an RNOKPP is sent, its refusal by the back end shown under the tax number',
    async (legalForm) => {
      const refusal =
        'An RNOKPP belongs to an individual. If you are a sole trader, choose Company.';
      vi.mocked(putMe).mockRejectedValue({
        response: {
          status: 400,
          data: { message: `national_identification_number: ${refusal}` },
        },
      });
      await openPage(legalForm);
      type(NIN, '3012345678');
      fireEvent.click(box());
      expect(await sentBody()).toEqual(
        expect.objectContaining({ nationalIdentificationNumber: '3012345678' }),
      );
      expect(await screen.findByText(refusal)).toBeInTheDocument();
    },
  );

  it('a placeholder ІПН is sent, its refusal by the back end shown under the ІПН', async () => {
    const refusal =
      'This value is a placeholder written on invoices, not a VAT number';
    vi.mocked(putMe).mockRejectedValue({
      response: { status: 400, data: { message: `vat: ${refusal}` } },
    });
    await openPage('corporation');
    type(NIN, '00032112');
    type(VAT, '500000000000');
    expect(await sentBody()).toEqual(
      expect.objectContaining({ vat: '500000000000' }),
    );
    expect(await screen.findByText(refusal)).toBeInTheDocument();
  });

  it.each([
    ['corporation', 'association', true],
    ['association', 'corporation', true],
    ['corporation', 'individual', false],
    ['individual', 'administration', true],
  ])(
    'changing the category from %s to %s reads its rules again',
    async (from, to, asked) => {
      const client = queryClient();
      const view = render(page(client, from));
      await screen.findByTestId('confirm-btn');
      view.rerender(page(client, to));
      await waitFor(() =>
        expect(getRules).toHaveBeenLastCalledWith(
          expect.objectContaining({ country: 'UA', legalform: to }),
        ),
      );
      if (asked) {
        expect(
          await screen.findByRole('textbox', { name: NIN }),
        ).toBeInTheDocument();
        expect(box()).not.toBeChecked();
      } else {
        await waitFor(() =>
          expect(screen.queryByRole('textbox', { name: NIN })).toBeNull(),
        );
        expect(screen.queryByRole('checkbox', { name: BOX })).toBeNull();
      }
    },
  );

  it('the rules served before the Ukrainian ones: the form as before', async () => {
    mocks.legacy = true;
    renderPage('corporation');
    await screen.findByRole('textbox', { name: 'account_details_field_vat' });
    expect(screen.queryByRole('checkbox', { name: BOX })).toBeNull();
    expect(screen.queryByRole('textbox', { name: NIN })).toBeNull();
  });
});
