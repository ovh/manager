/* eslint-disable @typescript-eslint/no-explicit-any */
// ODS 18 wrappers as plain HTML for jsdom (the custom elements do not run).
const odsEvent = (event: any) => ({
  detail: { value: event.target.value },
  target: event.target,
});

export const odsComponentsMock = {
  OdsFormField: ({ children }: any) => <div>{children}</div>,
  OdsText: ({ children, id }: any) => <span id={id}>{children}</span>,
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
      aria-invalid={props.hasError ? true : undefined}
      aria-describedby={props['aria-describedby']}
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
      onClick={props.onClick}
      disabled={props.isDisabled || props.isLoading}
      data-testid={props['data-testid']}
    >
      {props.label}
    </button>
  ),
};
