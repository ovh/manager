import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SwitzerlandVat from './SwitzerlandVat.component';
import { VatChoice } from '@/helpers/switzerland/switzerlandHelper';

vi.mock('@ovhcloud/ods-components/react', async () => {
  const { odsComponentsMock } = await import('./testMocks');
  return odsComponentsMock;
});

type Props = Partial<React.ComponentProps<typeof SwitzerlandVat>>;

/** The block with a choice kept by the caller, as the page does. */
function Harness({
  initial = null,
  ...props
}: Props & { initial?: VatChoice | null }) {
  const [choice, setChoice] = useState<VatChoice | null>(initial);
  const [groupUid, setGroupUid] = useState('');
  return (
    <SwitzerlandVat
      uid=""
      option2Restricted={false}
      uidMandatory
      onUid={vi.fn()}
      onUidBlur={vi.fn()}
      choice={choice}
      onChoice={setChoice}
      groupUid={groupUid}
      onGroupUid={setGroupUid}
      onGroupUidBlur={vi.fn()}
      {...props}
    />
  );
}

/** The radio group reports a click on the next tick. */
const choose = async (option: string) => {
  fireEvent.click(screen.getByRole('radio', { name: option }));
  await waitFor(() =>
    expect(screen.getByRole('radio', { name: option })).toBeChecked(),
  );
};

const OPTIONS = [
  'account_details_ch_vat_choice_option_1',
  'account_details_ch_vat_choice_option_2',
  'account_details_ch_vat_choice_option_3',
];
const GROUP = { name: 'account_details_ch_group_uid_label' };

describe('SwitzerlandVat', () => {
  it('should_offer_three_options_and_select_none_when_no_choice_is_made', () => {
    render(<Harness />);
    expect(
      screen.getByRole('radiogroup', {
        name: 'account_details_ch_vat_choice_legend',
      }),
    ).toBeInTheDocument();
    OPTIONS.forEach((name) => {
      expect(screen.getByRole('radio', { name })).not.toBeChecked();
    });
  });

  it('should_link_the_required_message_to_the_group_when_no_choice_is_made', () => {
    render(<Harness />);
    const group = screen.getByRole('radiogroup');
    const message = screen.getByText('account_details_ch_vat_choice_required');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group.getAttribute('aria-describedby')).toBe(message.id);
  });

  it('should_hide_the_required_message_when_an_option_is_chosen', async () => {
    render(<Harness />);
    await choose(OPTIONS[0]);
    expect(
      screen.queryByText('account_details_ch_vat_choice_required'),
    ).toBeNull();
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid');
  });

  it('should_report_the_option_when_the_customer_selects_it', async () => {
    const onChoice = vi.fn();
    render(<Harness onChoice={onChoice} />);
    fireEvent.click(screen.getByRole('radio', { name: OPTIONS[1] }));
    await waitFor(() => expect(onChoice).toHaveBeenCalledWith(2));
  });

  it('should_show_the_group_uid_only_when_option_3_is_chosen', async () => {
    render(<Harness />);
    expect(screen.queryByRole('textbox', GROUP)).toBeNull();
    await choose(OPTIONS[1]);
    expect(screen.queryByRole('textbox', GROUP)).toBeNull();
    await choose(OPTIONS[2]);
    expect(screen.getByRole('textbox', GROUP)).toBeInTheDocument();
  });

  it('should_keep_the_group_uid_when_the_customer_switches_option', async () => {
    render(<Harness />);
    await choose(OPTIONS[2]);
    fireEvent.change(screen.getByRole('textbox', GROUP), {
      target: { value: 'CHE100112220' },
    });
    await choose(OPTIONS[1]);
    await choose(OPTIONS[2]);
    expect(screen.getByRole('textbox', GROUP)).toHaveValue('CHE100112220');
  });

  it('should_show_the_uid_field_when_the_block_is_displayed', () => {
    render(<Harness />);
    expect(
      screen.getByRole('textbox', { name: 'account_details_ch_uid_label' }),
    ).toBeInTheDocument();
  });

  it('should_disable_option_2_and_say_why_when_it_is_restricted', () => {
    render(<Harness option2Restricted />);
    expect(screen.getByRole('radio', { name: OPTIONS[1] })).toBeDisabled();
    expect(screen.getByRole('radio', { name: OPTIONS[0] })).toBeEnabled();
    expect(screen.getByRole('radio', { name: OPTIONS[2] })).toBeEnabled();
    const reason = screen.getByText('account_details_ch_vat_choice_restricted');
    expect(reason).toBeVisible();
    expect(
      screen.getByRole('radiogroup').getAttribute('aria-describedby'),
    ).toContain(reason.id);
  });

  it('should_change_nothing_when_the_customer_clicks_the_disabled_option_2', async () => {
    const onChoice = vi.fn();
    render(<Harness option2Restricted onChoice={onChoice} />);
    fireEvent.click(screen.getByRole('radio', { name: OPTIONS[1] }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onChoice).not.toHaveBeenCalled();
    expect(
      screen.getByText('account_details_ch_vat_choice_restricted'),
    ).toBeVisible();
  });

  it('should_not_mention_a_restriction_when_option_2_is_available', () => {
    render(<Harness />);
    expect(
      screen.queryByText('account_details_ch_vat_choice_restricted'),
    ).toBeNull();
    expect(screen.getByRole('radio', { name: OPTIONS[1] })).toBeEnabled();
  });

  it('should_show_the_refusal_above_the_choice_when_it_names_no_field', () => {
    render(<Harness refusal="Account refused" />);
    const message = screen.getByText('Account refused');
    const group = screen.getByRole('radiogroup');
    expect(message.compareDocumentPosition(group)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('should_show_the_uid_error_under_the_uid_when_one_is_given', () => {
    render(<Harness uidError="Reason of the refusal" />);
    expect(screen.getByText('Reason of the refusal')).toBeVisible();
  });

  it('should_show_no_option_selected_when_the_caller_clears_the_choice', async () => {
    const props = {
      uid: '',
      uidMandatory: true,
      option2Restricted: false,
      onUid: vi.fn(),
      onUidBlur: vi.fn(),
      onChoice: vi.fn(),
      groupUid: '',
      onGroupUid: vi.fn(),
      onGroupUidBlur: vi.fn(),
    };
    const { rerender } = render(<SwitzerlandVat {...props} choice={2} />);
    await waitFor(() =>
      expect(screen.getByRole('radio', { name: OPTIONS[1] })).toBeChecked(),
    );
    rerender(<SwitzerlandVat {...props} choice={null} />);
    await waitFor(() =>
      OPTIONS.forEach((name) =>
        expect(screen.getByRole('radio', { name })).not.toBeChecked(),
      ),
    );
  });
});
