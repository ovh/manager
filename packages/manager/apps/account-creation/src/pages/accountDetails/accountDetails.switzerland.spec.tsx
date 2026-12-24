import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userContext, { UserContext } from '@/context/user/user.context';
import { getRules, RulesParam } from '@/data/api/rules';
import { putMe } from '@/data/api/me';
import { Rule } from '@/types/rule';
import AccountDetailsPage from './accountDetails.page';

/*
 * Account creation, Swiss head office. `POST /newAccount/rules` is mocked per
 * legal form as the API answers: which identifiers show and their formats are
 * the rules'; the page adds the VAT choice and what it sends.
 */

const mocks = vi.hoisted(() => ({
  featureAvailability: vi.fn(),
  flag: {
    value: { data: undefined, isLoading: true } as unknown,
    listeners: new Set<() => void>(),
  },
  me: {} as Record<string, unknown>,
  addError: vi.fn(),
  addSuccess: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr_FR' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));

vi.mock('@/data/api/rules', () => ({ getRules: vi.fn() }));
vi.mock('@/data/api/suggestion', () => ({
  getGermanRegistersByCourt: vi.fn(),
}));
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
vi.mock('@ovh-ux/manager-react-components', async () => {
  const { useSyncExternalStore } = await import('react');
  const subscribe = (listener: () => void) => {
    mocks.flag.listeners.add(listener);
    return () => mocks.flag.listeners.delete(listener);
  };
  return {
    BaseLayout: ({ children }: { children: ReactNode }) => (
      <div>{children}</div>
    ),
    Links: () => null,
    LinkType: { back: 'back' },
    Notifications: () => null,
    OvhSubsidiary: { IN: 'IN' },
    useFeatureAvailability: (...args: unknown[]) => {
      mocks.featureAvailability(...args);
      return useSyncExternalStore(subscribe, () => mocks.flag.value);
    },
    useNotifications: () => ({
      addError: mocks.addError,
      addSuccess: mocks.addSuccess,
    }),
  };
});
vi.mock('@ovhcloud/ods-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@ovhcloud/ods-react')>()),
  PhoneNumber: () => null,
  PhoneNumberControl: () => null,
  PhoneNumberCountryList: () => null,
}));
vi.mock('@ovhcloud/ods-components/react', async () => {
  const { odsComponentsMock } = await import('./switzerlandVat/testMocks');
  return odsComponentsMock;
});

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

/** The Swiss identifiers per legal form, as the rules describe them. */
const swissRules = (legalform?: string) => {
  if (!legalform || legalform === 'individual') return [];
  return [
    rule('organisation', { mandatory: true, maxLength: 60 }),
    rule('nationalIdentificationNumber', {
      mandatory: legalform !== 'association',
      regularExpression:
        legalform === 'administration'
          ? '^(CHE|ADM)[0-9]{9}$'
          : '^CHE[0-9]{9}$',
    }),
    rule('vat', { mandatory: true, regularExpression: '^CHE[0-9]{9}$' }),
  ];
};

const rulesFor = (params: RulesParam) =>
  Object.fromEntries(
    [
      rule('legalform', { mandatory: true, in: [params.legalform ?? ''] }),
      rule('country', { mandatory: true, in: [params.country ?? ''] }),
      rule('language', { mandatory: true, in: ['fr_FR'] }),
      ...(params.country === 'CH' ? swissRules(params.legalform) : []),
    ].map((entry) => [entry.fieldName, entry]),
  );

let queryClient: QueryClient;

const renderPage = (legalForm: string, country = 'CH') => {
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const context = ({
    legalForm,
    country,
    ovhSubsidiary: country,
    language: 'fr_FR',
    isSMSConsentAvailable: false,
    setLegalForm: vi.fn(),
    setCountry: vi.fn(),
    setCompany: vi.fn(),
  } as unknown) as UserContext;
  return render(
    <QueryClientProvider client={queryClient}>
      <userContext.Provider value={context}>
        <MemoryRouter>
          <AccountDetailsPage />
        </MemoryRouter>
      </userContext.Provider>
    </QueryClientProvider>,
  );
};

const UID = 'account_details_ch_uid_label';
const GROUP = 'account_details_ch_group_uid_label';
const GENERIC_VAT = 'account_details_field_vat';
const GENERIC_NIN = 'account_details_field_nationalIdentificationNumber';
const option = (n: 1 | 2 | 3) =>
  screen.getByRole('radio', {
    name: `account_details_ch_vat_choice_option_${n}`,
  });
const textbox = (name: string) => screen.getByRole('textbox', { name });
const type = (name: string, value: string) =>
  fireEvent.change(textbox(name), { target: { value } });
const confirmButton = () => screen.getByTestId('confirm-btn');

/** The radio group reports a click on the next tick. */
const choose = async (n: 1 | 2 | 3) => {
  fireEvent.click(option(n));
  await waitFor(() => expect(option(n)).toBeChecked());
};

/** The page with its rules in, and the mandatory fields filled. */
const openPage = async (legalForm: string) => {
  const view = renderPage(legalForm);
  await screen.findByRole('textbox', {
    name: 'account_details_field_corporation_name',
  });
  type('account_details_field_corporation_name', 'ACME SA');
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

const FEATURE = 'account:f1-swiss';
const setFlag = (value: {
  data?: Record<string, boolean>;
  isLoading: boolean;
}) => {
  mocks.flag.value = value;
  mocks.flag.listeners.forEach((listener) => listener());
};
const flagIs = (active: boolean) =>
  setFlag({ data: { [FEATURE]: active }, isLoading: false });
const flagFailed = () => setFlag({ data: undefined, isLoading: false });
const flagLoading = () => setFlag({ data: undefined, isLoading: true });

describe('AccountDetailsPage: Swiss head office', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.me = {
      country: 'CH',
      language: 'fr_FR',
      ovhSubsidiary: 'CH',
      phoneCountry: 'CH',
    };
    vi.mocked(getRules).mockImplementation(async (params) => rulesFor(params));
    flagIs(true);
    vi.mocked(putMe).mockResolvedValue({} as never);
  });

  describe('choose the VAT registration', () => {
    it.each(['corporation', 'association', 'administration'])(
      'should_show_the_uid_and_the_choice_when_%s_has_swiss_rules',
      async (legalForm) => {
        await openPage(legalForm);
        expect(textbox(UID)).toBeInTheDocument();
        expect(
          screen.getByRole('radiogroup', {
            name: 'account_details_ch_vat_choice_legend',
          }),
        ).toBeInTheDocument();
        [1, 2, 3].forEach((n) =>
          expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
        );
        expect(getRules).toHaveBeenLastCalledWith(
          expect.objectContaining({ country: 'CH', legalform: legalForm }),
        );
      },
    );

    it('should_hide_the_generic_uid_and_vat_fields_when_the_account_is_swiss', async () => {
      await openPage('corporation');
      expect(screen.queryByRole('textbox', { name: GENERIC_VAT })).toBeNull();
      expect(screen.queryByRole('textbox', { name: GENERIC_NIN })).toBeNull();
      expect(screen.getAllByRole('textbox', { name: UID })).toHaveLength(1);
    });

    it('should_show_the_uid_before_the_choice_when_the_block_is_displayed', async () => {
      await openPage('corporation');
      const controls = Array.from(
        document.body.querySelectorAll(
          'input[type=text], input:not([type]), [role=radiogroup]',
        ),
      );
      expect(controls.indexOf(textbox(UID))).toBeLessThan(
        controls.indexOf(screen.getByRole('radiogroup')),
      );
    });

    it('should_show_neither_uid_nor_choice_when_the_rules_describe_no_uid', async () => {
      vi.mocked(getRules).mockImplementation(async (params) => {
        const rules = rulesFor(params);
        delete rules.nationalIdentificationNumber;
        return rules;
      });
      await openPage('corporation');
      expect(screen.queryByRole('textbox', { name: UID })).toBeNull();
      expect(screen.queryByRole('radiogroup')).toBeNull();
    });

    it('should_show_no_identifier_when_the_category_is_individual', async () => {
      renderPage('individual');
      await screen.findByTestId('confirm-btn');
      expect(screen.queryByRole('textbox', { name: UID })).toBeNull();
      expect(screen.queryByRole('radiogroup')).toBeNull();
      expect(screen.queryByRole('textbox', { name: GENERIC_VAT })).toBeNull();
    });

    it('should_disable_the_button_and_ask_for_a_choice_when_no_option_is_selected', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await waitFor(() => expect(screen.getByRole('radiogroup')).toBeVisible());
      expect(
        screen.getByText('account_details_ch_vat_choice_required'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
      expect(putMe).not.toHaveBeenCalled();

      await choose(1);
      expect(
        screen.queryByText('account_details_ch_vat_choice_required'),
      ).toBeNull();
      await waitFor(() => expect(confirmButton()).toBeEnabled());
    });

    it('should_send_empty_vat_when_option_1_is_chosen', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(1);
      expect(await sentBody()).toEqual(
        expect.objectContaining({
          nationalIdentificationNumber: 'CHE123456788',
          vat: '',
          legalform: 'corporation',
        }),
      );
    });

    it('should_send_a_copy_of_the_uid_as_vat_when_option_2_is_chosen', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(2);
      expect(await sentBody()).toEqual(
        expect.objectContaining({
          nationalIdentificationNumber: 'CHE123456788',
          vat: 'CHE123456788',
        }),
      );
    });

    it('should_send_the_group_uid_as_vat_when_option_3_is_chosen', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'CHE100112220');
      expect(await sentBody()).toEqual(
        expect.objectContaining({
          nationalIdentificationNumber: 'CHE123456788',
          vat: 'CHE100112220',
        }),
      );
    });

    it('should_block_the_creation_when_option_3_has_no_group_uid', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      await waitFor(() => expect(confirmButton()).toBeDisabled());
      type(GROUP, 'CHE100112220');
      await waitFor(() => expect(confirmButton()).toBeEnabled());
    });

    it('should_never_send_a_hidden_group_uid_when_the_customer_leaves_option_3', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'CHE100112220');
      await choose(2);
      const body = await sentBody();
      expect(body.vat).toBe('CHE123456788');
    });

    it('should_keep_the_group_uid_when_the_customer_comes_back_to_option_3', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'CHE100112220');
      await choose(1);
      await choose(3);
      expect(textbox(GROUP)).toHaveValue('CHE100112220');
    });

    it('should_not_send_an_empty_uid_but_send_an_empty_vat_when_a_non_profit_chooses_option_1', async () => {
      await openPage('association');
      await choose(1);
      const body = await sentBody();
      expect(body).not.toHaveProperty('nationalIdentificationNumber');
      expect(body.vat).toBe('');
    });

    it('should_never_send_the_choice_or_vat_declared_none_when_the_account_is_created', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(2);
      const body = await sentBody();
      expect(Object.keys(body)).not.toContain('vatChoice');
      expect(Object.keys(body)).not.toContain('chVatChoice');
      expect(Object.keys(body)).not.toContain('vat_declared_none');
    });

    it('should_send_one_request_only_when_the_customer_clicks_twice', async () => {
      vi.mocked(putMe).mockReturnValue(new Promise(() => {}));
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(1);
      await waitFor(() => expect(confirmButton()).toBeEnabled());
      fireEvent.click(confirmButton());
      await waitFor(() => expect(confirmButton()).toBeDisabled());
      fireEvent.click(confirmButton());
      expect(putMe).toHaveBeenCalledTimes(1);
    });
  });
  describe('enter the UID', () => {
    const leave = (name: string) => fireEvent.blur(textbox(name));

    it('should_show_the_normalised_uid_when_the_customer_leaves_the_field', async () => {
      await openPage('corporation');
      type(UID, ' che-123.456.788 ');
      leave(UID);
      expect(textbox(UID)).toHaveValue('CHE123456788');
      expect(screen.queryByText(/account_details_ch_error_uid/)).toBeNull();
    });

    it('should_drop_the_pasted_supplement_when_the_customer_leaves_the_field', async () => {
      await openPage('corporation');
      type(UID, 'CHE-999.999.996 HR/MWST');
      leave(UID);
      expect(textbox(UID)).toHaveValue('CHE999999996');
    });

    it.each([
      // category, option, typed uid, typed group, nin sent, vat sent
      ['corporation', 1, 'CHE-123.456.788', '', 'CHE123456788', ''],
      ['corporation', 2, 'CHE123456788', '', 'CHE123456788', 'CHE123456788'],
      [
        'corporation',
        3,
        'CHE123456788',
        'che-100.112.220',
        'CHE123456788',
        'CHE100112220',
      ],
      ['association', 2, 'CHE106470439', '', 'CHE106470439', 'CHE106470439'],
      [
        'association',
        3,
        'CHE106470439',
        'CHE100000070',
        'CHE106470439',
        'CHE100000070',
      ],
      ['administration', 1, 'ADM100112220', '', 'ADM100112220', ''],
      ['administration', 2, 'CHE106470439', '', 'CHE106470439', 'CHE106470439'],
      [
        'administration',
        3,
        'ADM100112220',
        'CHE100000070',
        'ADM100112220',
        'CHE100000070',
      ],
    ])(
      'should_send_the_normalised_values_when_%s_chooses_option_%i_with_uid_%s_and_group_%s',
      async (legalForm, opt, uid, group, nin, vat) => {
        await openPage(legalForm as string);
        type(UID, uid as string);
        await choose(opt as 1 | 2 | 3);
        if (group) type(GROUP, group as string);
        const body = await sentBody();
        expect(body).toEqual(
          expect.objectContaining({ nationalIdentificationNumber: nin, vat }),
        );
      },
    );

    it('should_refuse_the_uid_and_block_the_creation_when_the_format_is_refused', async () => {
      await openPage('corporation');
      type(UID, 'CHE12345678');
      leave(UID);
      await choose(1);
      expect(
        screen.getByText('account_details_ch_error_uid_format'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
      type(UID, 'CHE123456788');
      await waitFor(() => expect(confirmButton()).toBeEnabled());
      expect(
        screen.queryByText('account_details_ch_error_uid_format'),
      ).toBeNull();
    });

    it.each(['corporation', 'association'])(
      'should_name_an_adm_number_when_a_%s_enters_one',
      async (legalForm) => {
        await openPage(legalForm);
        type(UID, 'ADM100112220');
        leave(UID);
        expect(
          screen.getByText('account_details_ch_error_uid_adm_number'),
        ).toBeInTheDocument();
        expect(confirmButton()).toBeDisabled();
      },
    );

    it('should_accept_an_adm_number_when_the_category_is_a_public_administration', async () => {
      await openPage('administration');
      type(UID, 'ADM100112220');
      leave(UID);
      expect(screen.queryByText(/account_details_ch_error_uid/)).toBeNull();
    });

    it('should_not_check_the_check_digit_when_the_format_is_accepted', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456789');
      leave(UID);
      await choose(1);
      expect(screen.queryByText(/account_details_ch_error_uid/)).toBeNull();
      expect((await sentBody()).nationalIdentificationNumber).toBe(
        'CHE123456789',
      );
    });

    it('should_ask_the_uid_when_it_is_mandatory_and_left_empty', async () => {
      await openPage('corporation');
      leave(UID);
      expect(
        screen.getByText('account_details_ch_error_uid_required'),
      ).toBeInTheDocument();
      await choose(1);
      expect(confirmButton()).toBeDisabled();
    });

    it('should_send_no_uid_when_a_non_profit_leaves_it_empty_in_option_1', async () => {
      await openPage('association');
      leave(UID);
      await choose(1);
      expect(screen.queryByText(/account_details_ch_error_uid/)).toBeNull();
      await waitFor(() => expect(confirmButton()).toBeEnabled());
    });

    it('should_ask_the_uid_to_be_registered_when_a_non_profit_chooses_option_2_without_one', async () => {
      await openPage('association');
      await choose(2);
      expect(
        screen.getByText(
          'account_details_ch_error_uid_required_to_be_registered',
        ),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
      await choose(1);
      expect(screen.queryByText(/account_details_ch_error_uid/)).toBeNull();
      await waitFor(() => expect(confirmButton()).toBeEnabled());
    });

    it('should_ask_the_uid_to_be_registered_when_a_non_profit_chooses_option_3_without_one', async () => {
      await openPage('association');
      await choose(3);
      type(GROUP, 'CHE100112220');
      expect(
        screen.getByText(
          'account_details_ch_error_uid_required_to_be_registered',
        ),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
    });

    it('should_show_the_group_uid_normalised_when_the_customer_leaves_the_field', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, ' che-100.112.220 ');
      leave(GROUP);
      expect(textbox(GROUP)).toHaveValue('CHE100112220');
    });

    it('should_refuse_the_group_uid_when_it_equals_the_own_uid', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'CHE-123.456.788');
      leave(GROUP);
      expect(
        screen.getByText('account_details_ch_error_group_same_uid'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
      expect(putMe).not.toHaveBeenCalled();
    });

    it('should_refuse_the_group_uid_when_the_vat_rule_refuses_its_format', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'ADM100112220');
      leave(GROUP);
      expect(
        screen.getByText('account_details_ch_error_group_format'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
    });

    it('should_ask_the_group_uid_when_it_is_left_empty', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      leave(GROUP);
      expect(
        screen.getByText('account_details_ch_error_group_required'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
    });
  });

  describe('restrict the VAT registration for an ADM UID', () => {
    const leave = (name: string) => fireEvent.blur(textbox(name));
    const RESTRICTED = 'account_details_ch_vat_choice_restricted';

    it('should_disable_option_2_and_keep_1_and_3_when_the_uid_is_refused_by_the_vat_format', async () => {
      await openPage('administration');
      type(UID, 'ADM100112220');
      leave(UID);
      expect(option(2)).toBeDisabled();
      expect(option(1)).toBeEnabled();
      expect(option(3)).toBeEnabled();
      expect(screen.getByText(RESTRICTED)).toBeVisible();
    });

    it('should_force_no_option_and_block_the_creation_when_the_uid_is_an_adm_number', async () => {
      await openPage('administration');
      type(UID, 'ADM100112220');
      leave(UID);
      [1, 2, 3].forEach((n) =>
        expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
      );
      expect(
        screen.getByText('account_details_ch_vat_choice_required'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
    });

    it('should_clear_the_choice_and_block_the_creation_when_option_2_was_chosen_and_the_uid_becomes_an_adm_number', async () => {
      await openPage('administration');
      type(UID, 'CHE106470439');
      await choose(2);
      type(UID, 'ADM100112220');
      leave(UID);
      await waitFor(() => expect(option(2)).toBeDisabled());
      await waitFor(() =>
        [1, 2, 3].forEach((n) =>
          expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
        ),
      );
      expect(
        screen.getByText('account_details_ch_vat_choice_required'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
      expect(putMe).not.toHaveBeenCalled();
    });

    it('should_keep_a_cleared_choice_cleared_when_the_uid_is_a_che_uid_again', async () => {
      await openPage('administration');
      type(UID, 'CHE106470439');
      await choose(2);
      type(UID, 'ADM100112220');
      leave(UID);
      await waitFor(() => expect(option(2)).toBeDisabled());
      type(UID, 'CHE106470439');
      leave(UID);
      await waitFor(() => expect(option(2)).toBeEnabled());
      await waitFor(() =>
        [1, 2, 3].forEach((n) =>
          expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
        ),
      );
      expect(confirmButton()).toBeDisabled();
      await choose(1);
      expect((await sentBody()).vat).toBe('');
    });

    it('should_keep_option_3_and_its_group_uid_when_the_uid_becomes_an_adm_number', async () => {
      await openPage('administration');
      type(UID, 'CHE106470439');
      await choose(3);
      type(GROUP, 'CHE100000070');
      type(UID, 'ADM100112220');
      leave(UID);
      expect(option(3)).toBeChecked();
      expect(textbox(GROUP)).toHaveValue('CHE100000070');
      expect(await sentBody()).toEqual(
        expect.objectContaining({
          nationalIdentificationNumber: 'ADM100112220',
          vat: 'CHE100000070',
        }),
      );
    });

    it('should_refuse_an_adm_number_as_group_uid_when_an_adm_account_chooses_option_3', async () => {
      await openPage('administration');
      type(UID, 'ADM100112220');
      await choose(3);
      type(GROUP, 'ADM100112220');
      leave(GROUP);
      expect(
        screen.getByText('account_details_ch_error_group_format'),
      ).toBeInTheDocument();
      expect(confirmButton()).toBeDisabled();
    });

    it('should_release_option_2_and_keep_option_1_when_the_uid_becomes_a_che_uid', async () => {
      await openPage('administration');
      type(UID, 'ADM100112220');
      await choose(1);
      type(UID, 'CHE106470439');
      leave(UID);
      expect(option(2)).toBeEnabled();
      expect(screen.queryByText(RESTRICTED)).toBeNull();
      expect(option(1)).toBeChecked();
      expect((await sentBody()).vat).toBe('');
    });

    it.each(['', 'ADM1001'])(
      'should_not_restrict_option_2_when_the_uid_is_empty_or_incomplete_(%s)',
      async (value) => {
        await openPage('administration');
        type(UID, value);
        leave(UID);
        expect(option(2)).toBeEnabled();
        expect(screen.queryByText(RESTRICTED)).toBeNull();
      },
    );

    it('should_not_restrict_option_2_when_a_company_enters_an_adm_number_refused_by_its_own_rule', async () => {
      await openPage('corporation');
      type(UID, 'ADM100112220');
      leave(UID);
      expect(option(2)).toBeEnabled();
      expect(
        screen.getByText('account_details_ch_error_uid_adm_number'),
      ).toBeInTheDocument();
    });

    it('should_decide_from_the_vat_rule_format_when_the_rule_changes', async () => {
      // A CHE number the vat rule would refuse restricts option 2 too: no prefix test.
      vi.mocked(getRules).mockImplementation(async (params) => {
        const rules = rulesFor(params);
        rules.vat = rule('vat', {
          mandatory: true,
          regularExpression: '^CHE1[0-9]{8}$',
        });
        return rules;
      });
      await openPage('corporation');
      type(UID, 'CHE200000000');
      leave(UID);
      expect(option(2)).toBeDisabled();
      type(UID, 'CHE100000070');
      leave(UID);
      expect(option(2)).toBeEnabled();
    });
  });
  describe('change the category', () => {
    it('should_send_empty_the_identifiers_me_holds_when_the_category_is_individual', async () => {
      mocks.me = {
        ...mocks.me,
        vat: 'CHE100112220',
        nationalIdentificationNumber: 'CHE123456788',
      };
      renderPage('individual');
      fireEvent.click(
        await screen.findByRole('checkbox', {
          name: 'account_details_field_confirm_send',
        }),
      );
      expect(await sentBody()).toEqual(
        expect.objectContaining({
          vat: '',
          nationalIdentificationNumber: '',
        }),
      );
    });

    it('should_send_only_the_identifier_me_holds_when_the_category_is_individual', async () => {
      mocks.me = { ...mocks.me, vat: 'CHE100112220' };
      renderPage('individual');
      fireEvent.click(
        await screen.findByRole('checkbox', {
          name: 'account_details_field_confirm_send',
        }),
      );
      const body = await sentBody();
      expect(body.vat).toBe('');
      expect(body).not.toHaveProperty('nationalIdentificationNumber');
    });

    it('should_send_no_identifier_when_me_holds_none_and_the_category_is_individual', async () => {
      renderPage('individual');
      fireEvent.click(
        await screen.findByRole('checkbox', {
          name: 'account_details_field_confirm_send',
        }),
      );
      const body = await sentBody();
      expect(body).not.toHaveProperty('vat');
      expect(body).not.toHaveProperty('nationalIdentificationNumber');
    });

    it('should_start_with_an_empty_form_and_the_new_rules_when_the_customer_comes_back_with_another_category', async () => {
      const company = await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(2);
      // Back to the account type step: the details page is left…
      company.unmount();

      // …and opened again for the new category, with its rules.
      await openPage('administration');
      expect(getRules).toHaveBeenLastCalledWith(
        expect.objectContaining({ legalform: 'administration' }),
      );
      expect(textbox(UID)).toHaveValue('');
      [1, 2, 3].forEach((n) =>
        expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
      );
      type(UID, 'ADM100112220');
      await choose(1);
      const body = await sentBody();
      expect(body).toEqual(
        expect.objectContaining({
          nationalIdentificationNumber: 'ADM100112220',
          legalform: 'administration',
          vat: '',
        }),
      );
    });

    it('should_start_with_an_empty_form_and_block_the_creation_when_the_customer_comes_back_with_the_same_category', async () => {
      const first = await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(1);
      first.unmount();

      await openPage('corporation');
      expect(textbox(UID)).toHaveValue('');
      [1, 2, 3].forEach((n) =>
        expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
      );
      expect(confirmButton()).toBeDisabled();
    });

    it('should_never_send_a_value_typed_for_another_category_when_the_customer_returns', async () => {
      const first = await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'CHE100112220');
      first.unmount();

      await openPage('association');
      await choose(1);
      const body = await sentBody();
      expect(body).not.toHaveProperty('nationalIdentificationNumber');
      expect(body.vat).toBe('');
    });
  });

  describe('rules request fails', () => {
    const MESSAGE = 'account_details_ch_rules_error';
    const RETRY = 'account_details_ch_rules_retry';

    it('should_show_a_message_and_a_retry_and_no_field_when_the_first_rules_request_fails', async () => {
      vi.mocked(getRules).mockRejectedValue(new Error('Boom'));
      renderPage('corporation');
      expect(await screen.findByText(MESSAGE)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: RETRY })).toBeEnabled();
      expect(screen.queryByRole('textbox', { name: UID })).toBeNull();
      expect(screen.queryByRole('radiogroup')).toBeNull();
      expect(screen.queryByTestId('confirm-btn')).toBeNull();
      expect(putMe).not.toHaveBeenCalled();
    });

    it('should_show_the_fields_with_no_option_selected_when_the_retry_succeeds', async () => {
      vi.mocked(getRules).mockRejectedValueOnce(new Error('Boom'));
      renderPage('corporation');
      fireEvent.click(await screen.findByRole('button', { name: RETRY }));
      expect(
        await screen.findByRole('textbox', { name: UID }),
      ).toBeInTheDocument();
      [1, 2, 3].forEach((n) =>
        expect(option(n as 1 | 2 | 3)).not.toBeChecked(),
      );
      expect(screen.queryByText(MESSAGE)).toBeNull();
    });

    it('should_keep_the_previous_answer_and_block_the_creation_when_a_refresh_fails', async () => {
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(1);
      await waitFor(() => expect(confirmButton()).toBeEnabled());
      vi.mocked(getRules).mockRejectedValue(new Error('Boom'));
      await act(() =>
        queryClient.refetchQueries({ queryKey: ['/newAccount/rules'] }),
      );
      expect(await screen.findByText(MESSAGE)).toBeInTheDocument();
      expect(textbox(UID)).toHaveValue('CHE123456788');
      expect(confirmButton()).toBeDisabled();
    });

    it('should_keep_the_skeleton_without_message_when_the_account_is_not_swiss', async () => {
      vi.mocked(getRules).mockRejectedValue(new Error('Boom'));
      renderPage('corporation', 'DE');
      await waitFor(() => expect(getRules).toHaveBeenCalled());
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(screen.queryByText(MESSAGE)).toBeNull();
      expect(screen.queryByRole('button', { name: RETRY })).toBeNull();
      expect(screen.queryByTestId('confirm-btn')).toBeNull();
    });
  });

  describe('show the backend refusal', () => {
    const refusal = (message: string, status = 400) =>
      Object.assign(new Error('Request failed'), {
        response: { status, data: { message } },
      });
    const WRONG_DIGIT =
      'Invalid nationalIdentificationNumber: wrong check digit';

    it('should_show_the_reason_under_the_uid_and_keep_the_value_when_the_backend_names_the_uid', async () => {
      vi.mocked(putMe).mockRejectedValue(refusal(WRONG_DIGIT));
      await openPage('corporation');
      type(UID, 'CHE123456789');
      await choose(1);
      await sentBody();
      expect(await screen.findByText(WRONG_DIGIT)).toBeInTheDocument();
      expect(textbox(UID)).toHaveValue('CHE123456789');
      expect(mocks.addError).not.toHaveBeenCalled();
      expect(mocks.addSuccess).not.toHaveBeenCalled();
    });

    it('should_show_the_reason_under_the_group_uid_when_the_backend_names_the_vat_in_option_3', async () => {
      vi.mocked(putMe).mockRejectedValue(
        refusal('Invalid vat: wrong check digit'),
      );
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(3);
      type(GROUP, 'CHE100112221');
      await sentBody();
      const reason = await screen.findByText('Invalid vat: wrong check digit');
      expect(textbox(GROUP).closest('div')).toContainElement(reason);
      expect(textbox(GROUP)).toHaveValue('CHE100112221');
    });

    it('should_show_the_reason_under_the_uid_when_the_backend_names_the_vat_in_option_2', async () => {
      vi.mocked(putMe).mockRejectedValue(
        refusal('Invalid vat: wrong check digit'),
      );
      await openPage('corporation');
      type(UID, 'CHE123456789');
      await choose(2);
      await sentBody();
      const reason = await screen.findByText('Invalid vat: wrong check digit');
      expect(textbox(UID).closest('div')).toContainElement(reason);
    });

    it('should_show_the_reason_above_the_choice_when_the_backend_names_no_field', async () => {
      vi.mocked(putMe).mockRejectedValue(refusal('Account refused'));
      await openPage('corporation');
      type(UID, 'CHE123456788');
      await choose(1);
      await sentBody();
      const reason = await screen.findByText('Account refused');
      expect(
        reason.compareDocumentPosition(screen.getByRole('radiogroup')),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      expect(textbox(UID)).toHaveValue('CHE123456788');
    });

    it('should_clear_the_reason_when_the_customer_edits_the_uid', async () => {
      vi.mocked(putMe).mockRejectedValue(refusal(WRONG_DIGIT));
      await openPage('corporation');
      type(UID, 'CHE123456789');
      await choose(1);
      await sentBody();
      await screen.findByText(WRONG_DIGIT);
      type(UID, 'CHE123456788');
      expect(screen.queryByText(WRONG_DIGIT)).toBeNull();
    });

    it.each([
      ['a server error', refusal('Internal error', 500)],
      ['a network error', new Error('Network Error')],
      ['a refusal without a message', refusal('', 400)],
    ])(
      'should_show_the_generic_notification_when_the_request_fails_with_%s',
      async (_name, failure) => {
        vi.mocked(putMe).mockRejectedValue(failure);
        await openPage('corporation');
        type(UID, 'CHE123456788');
        await choose(1);
        await sentBody();
        await waitFor(() => expect(mocks.addError).toHaveBeenCalledTimes(1));
        expect(screen.queryByText('Internal error')).toBeNull();
      },
    );

    it('should_show_the_generic_notification_only_when_the_account_is_not_swiss', async () => {
      vi.mocked(putMe).mockRejectedValue(refusal(WRONG_DIGIT));
      renderPage('corporation', 'DE');
      fireEvent.click(
        await screen.findByRole('checkbox', {
          name: 'account_details_field_confirm_send',
        }),
      );
      await sentBody();
      await waitFor(() => expect(mocks.addError).toHaveBeenCalledTimes(1));
      expect(screen.queryByText(WRONG_DIGIT)).toBeNull();
    });
  });
  describe('feature account:f1-swiss is not active', () => {
    const MESSAGE = 'account_details_ch_rules_error';
    const RETRY = 'account_details_ch_rules_retry';
    const refusal = (message: string) =>
      Object.assign(new Error('Request failed'), {
        response: { status: 400, data: { message } },
      });

    describe.each([
      ['inactive', () => flagIs(false)],
      ['failed', () => flagFailed()],
      ['unanswered key', () => setFlag({ data: {}, isLoading: false })],
    ])('when the flag is %s', (_name, setFlag) => {
      beforeEach(() => {
        setFlag();
      });

      it('should_show_the_generic_vat_and_uid_fields_when_the_account_is_swiss', async () => {
        await openPage('corporation');
        expect(textbox(GENERIC_VAT)).toBeInTheDocument();
        expect(textbox(GENERIC_NIN)).toBeInTheDocument();
      });

      it('should_show_no_uid_block_and_no_vat_choice_when_the_account_is_swiss', async () => {
        await openPage('corporation');
        expect(screen.queryByRole('textbox', { name: UID })).toBeNull();
        expect(screen.queryByRole('textbox', { name: GROUP })).toBeNull();
        expect(screen.queryByRole('radiogroup')).toBeNull();
      });

      it('should_not_block_the_creation_by_a_vat_choice_when_the_generic_fields_are_filled', async () => {
        await openPage('corporation');
        type(GENERIC_NIN, 'CHE123456788');
        type(GENERIC_VAT, 'CHE100112220');
        await waitFor(() => expect(confirmButton()).toBeEnabled());
      });

      it('should_check_the_generic_vat_with_the_rule_format_when_the_account_is_swiss', async () => {
        await openPage('corporation');
        type(GENERIC_NIN, 'CHE123456788');
        type(GENERIC_VAT, 'CHE100112220');
        await waitFor(() => expect(confirmButton()).toBeEnabled());
        type(GENERIC_VAT, 'not-a-vat');
        await waitFor(() => expect(confirmButton()).toBeDisabled());
      });

      it('should_send_the_generic_fields_as_typed_when_the_account_is_swiss', async () => {
        await openPage('corporation');
        type(GENERIC_NIN, 'CHE123456788');
        type(GENERIC_VAT, 'CHE100112220');
        const body = await sentBody();
        expect(body).toEqual(
          expect.objectContaining({
            nationalIdentificationNumber: 'CHE123456788',
            vat: 'CHE100112220',
          }),
        );
      });

      it('should_not_send_the_identifiers_me_holds_empty_when_the_category_is_individual', async () => {
        mocks.me = {
          ...mocks.me,
          vat: 'CHE100112220',
          nationalIdentificationNumber: 'CHE123456788',
        };
        renderPage('individual');
        fireEvent.click(
          await screen.findByRole('checkbox', {
            name: 'account_details_field_confirm_send',
          }),
        );
        const body = await sentBody();
        expect(body).not.toHaveProperty('vat');
        expect(body).not.toHaveProperty('nationalIdentificationNumber');
      });

      it('should_show_the_generic_notification_and_no_reason_when_the_backend_refuses', async () => {
        vi.mocked(putMe).mockRejectedValue(
          refusal('Invalid nationalIdentificationNumber: wrong check digit'),
        );
        await openPage('corporation');
        type(GENERIC_NIN, 'CHE123456789');
        type(GENERIC_VAT, 'CHE100112220');
        await sentBody();
        await waitFor(() => expect(mocks.addError).toHaveBeenCalledTimes(1));
        expect(
          screen.queryByText(
            'Invalid nationalIdentificationNumber: wrong check digit',
          ),
        ).toBeNull();
      });

      it('should_keep_the_skeleton_without_message_when_the_rules_request_fails', async () => {
        vi.mocked(getRules).mockRejectedValue(new Error('Boom'));
        renderPage('corporation');
        await waitFor(() => expect(getRules).toHaveBeenCalled());
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(screen.queryByText(MESSAGE)).toBeNull();
        expect(screen.queryByRole('button', { name: RETRY })).toBeNull();
        expect(screen.queryByTestId('confirm-btn')).toBeNull();
      });

      it('should_send_the_same_rules_request_when_the_flag_is_not_active', async () => {
        await openPage('corporation');
        expect(getRules).toHaveBeenLastCalledWith({
          country: 'CH',
          language: 'fr_FR',
          legalform: 'corporation',
          ovhSubsidiary: 'CH',
          phoneCountry: 'CH',
        });
      });
    });

    it('should_show_the_form_of_master_when_the_flag_answers_after_the_skeleton', async () => {
      flagLoading();
      renderPage('corporation');
      await waitFor(() => expect(getRules).toHaveBeenCalled());
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(screen.queryByTestId('confirm-btn')).toBeNull();
      act(() => flagIs(false));
      expect(await screen.findByTestId('confirm-btn')).toBeInTheDocument();
      expect(textbox(GENERIC_VAT)).toBeInTheDocument();
      expect(screen.queryByRole('radiogroup')).toBeNull();
    });
  });

  describe('feature account:f1-swiss is active', () => {
    it('should_wait_for_the_flag_and_show_the_swiss_block_when_it_answers_active', async () => {
      flagLoading();
      renderPage('corporation');
      await waitFor(() => expect(getRules).toHaveBeenCalled());
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(screen.queryByTestId('confirm-btn')).toBeNull();
      act(() => flagIs(true));
      expect(
        await screen.findByRole('textbox', { name: UID }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('textbox', { name: GENERIC_VAT })).toBeNull();
    });

    it('should_ask_the_bff_token_once_the_user_is_known_when_the_page_opens', async () => {
      await openPage('corporation');
      expect(mocks.featureAvailability).toHaveBeenCalledWith(
        [FEATURE],
        expect.objectContaining({ enabled: true }),
      );
    });

    it('should_send_the_same_rules_request_when_the_flag_is_active', async () => {
      await openPage('corporation');
      expect(getRules).toHaveBeenLastCalledWith({
        country: 'CH',
        language: 'fr_FR',
        legalform: 'corporation',
        ovhSubsidiary: 'CH',
        phoneCountry: 'CH',
      });
    });

    it('should_show_the_generic_vat_and_send_it_when_the_rules_carry_no_uid', async () => {
      vi.mocked(getRules).mockImplementation(async (params) => {
        const rules = rulesFor(params);
        delete rules.nationalIdentificationNumber;
        return rules;
      });
      await openPage('corporation');
      expect(textbox(GENERIC_VAT)).toBeInTheDocument();
      expect(screen.queryByRole('textbox', { name: UID })).toBeNull();
      expect(screen.queryByRole('radiogroup')).toBeNull();
      type(GENERIC_VAT, 'CHE100112220');
      const body = await sentBody();
      expect(body).toEqual(expect.objectContaining({ vat: 'CHE100112220' }));
      expect(body).not.toHaveProperty('nationalIdentificationNumber');
    });

    it('should_check_the_generic_vat_with_the_rule_format_when_the_rules_carry_no_uid', async () => {
      vi.mocked(getRules).mockImplementation(async (params) => {
        const rules = rulesFor(params);
        delete rules.nationalIdentificationNumber;
        return rules;
      });
      await openPage('corporation');
      type(GENERIC_VAT, 'CHE100112220');
      await waitFor(() => expect(confirmButton()).toBeEnabled());
      type(GENERIC_VAT, 'not-a-vat');
      await waitFor(() => expect(confirmButton()).toBeDisabled());
    });
  });

  describe('the flag never answers', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should_show_the_generic_form_when_the_flag_is_still_loading_after_2_seconds', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      flagLoading();
      renderPage('corporation');
      await waitFor(() => expect(getRules).toHaveBeenCalled());
      expect(screen.queryByTestId('confirm-btn')).toBeNull();
      await act(() => vi.advanceTimersByTimeAsync(2100));
      expect(await screen.findByTestId('confirm-btn')).toBeInTheDocument();
      expect(textbox(GENERIC_VAT)).toBeInTheDocument();
      expect(screen.queryByRole('radiogroup')).toBeNull();
    });
  });

  describe('the user is not known yet', () => {
    it('should_not_enable_the_flag_call_when_there_is_no_current_user', () => {
      mocks.me = undefined as never;
      try {
        renderPage('corporation');
      } catch {
        // only the call options matter here
      }
      expect(mocks.featureAvailability).toHaveBeenCalledWith(
        [FEATURE],
        expect.objectContaining({ enabled: false }),
      );
    });
  });

  describe('a screen that is not a Swiss business screen', () => {
    beforeEach(() => {
      flagLoading();
    });

    it('should_never_wait_for_the_flag_when_the_account_is_not_swiss', async () => {
      renderPage('corporation', 'DE');
      expect(await screen.findByTestId('confirm-btn')).toBeInTheDocument();
    });

    it('should_ask_the_flag_in_parallel_with_the_rules_when_the_account_is_not_swiss', async () => {
      vi.mocked(getRules).mockReturnValue(new Promise(() => {}));
      renderPage('corporation', 'DE');
      await waitFor(() => expect(getRules).toHaveBeenCalled());
      expect(mocks.featureAvailability).toHaveBeenCalledWith(
        [FEATURE],
        expect.anything(),
      );
    });

    it('should_never_wait_for_the_flag_when_the_swiss_category_is_individual', async () => {
      renderPage('individual');
      expect(await screen.findByTestId('confirm-btn')).toBeInTheDocument();
    });
  });
});
