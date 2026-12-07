// HeroUI v3 mocks, see ../react.js
// Families: Button, ButtonGroup, CloseButton, Popover, Modal, Tooltip,
// ComboBox, Autocomplete, ListBox, ListBoxItem, SearchField.
const React = require("react");

// Library-only props that must not be forwarded to DOM elements.
const LIBRARY_ONLY_PROPS = [
  "allowsCustomValue",
  "autoFocus",
  "defaultInputValue",
  "defaultOpen",
  "defaultSelectedKey",
  "defaultSelectedKeys",
  "defaultValue",
  "disabledKeys",
  "disallowEmptySelection",
  "fullWidth",
  "inputValue",
  "isDisabled",
  "isDismissable",
  "isIconOnly",
  "isInvalid",
  "isKeyboardDismissDisabled",
  "isOpen",
  "isPending",
  "isReadOnly",
  "isRequired",
  "items",
  "menuTrigger",
  "offset",
  "onAction",
  "onClear",
  "onInputChange",
  "onOpenChange",
  "onPress",
  "onPressEnd",
  "onPressStart",
  "onSelectionChange",
  "onSubmit",
  "placement",
  "scroll",
  "selectedKey",
  "selectedKeys",
  "selectionMode",
  "shouldFlip",
  "size",
  "slot",
  "textValue",
  "variant",
];
const clean = (obj) => {
  const out = { ...obj };
  for (const key of LIBRARY_ONLY_PROPS) {
    delete out[key];
  }
  return out;
};
const renderChildren = (children, renderProps = {}) =>
  typeof children === "function" ? children(renderProps) : children;

// Shared contexts so compound parts can coordinate.
const PopoverContext = React.createContext(null);
const ComboBoxContext = React.createContext(null);
const ModalContext = React.createContext(null);

// ---------------------------------------------------------------- Button
const Button = (props) => {
  const {
    children,
    onPress,
    onClick,
    variant,
    isIconOnly,
    isDisabled,
    disabled,
    size,
    className,
    render,
    "aria-label": ariaLabel,
    ...rest
  } = props || {};
  const isButtonDisabled = isDisabled ?? disabled;
  const handleClick = (e) => {
    if (isButtonDisabled) {
      return;
    }
    (onPress || onClick)?.(e);
  };
  // `render` (react-aria DOM render prop) receives the DOM props and must
  // return the <button> element, e.g. to add a `title` attribute.
  const domProps = {
    type: rest.type || "button",
    onClick: handleClick,
    className,
    "data-variant": variant,
    "data-size": size,
    "data-title": ariaLabel,
    "aria-label": ariaLabel,
    "data-is-icon-only": isIconOnly != null ? String(isIconOnly) : undefined,
    disabled: isButtonDisabled,
    "data-disabled":
      isButtonDisabled != null ? String(isButtonDisabled) : undefined,
    ...clean(rest),
    "data-testid": rest["data-testid"] || "button",
    children: renderChildren(children, { isDisabled: !!isButtonDisabled }),
  };
  if (typeof render === "function") {
    return render(domProps, { isDisabled: !!isButtonDisabled });
  }
  return React.createElement("button", domProps);
};
Button.Root = Button;

const ButtonGroup = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    {
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "button-group",
    },
    children,
  );
};
ButtonGroup.Root = ButtonGroup;
ButtonGroup.Separator = () =>
  React.createElement("span", { "data-testid": "button-group-separator" });

const CloseButton = (props) => {
  const { children, onPress, onClick, isDisabled, ...rest } = props || {};
  return React.createElement(
    "button",
    {
      type: "button",
      ...clean(rest),
      disabled: isDisabled,
      "data-testid": rest["data-testid"] || "close-button",
      onClick: isDisabled ? undefined : onPress || onClick,
    },
    renderChildren(children),
  );
};
CloseButton.Root = CloseButton;

// ---------------------------------------------------------------- Popover
// Content is always rendered (like the old NextUI mock). `data-is-open`
// reflects the controlled `isOpen` prop. Clicking the trigger (either an
// explicit Popover.Trigger or any non-Content child placed directly inside
// Popover, e.g. a Button) calls onOpenChange(!isOpen).
const PopoverTrigger = (props) => {
  const ctx = React.useContext(PopoverContext);
  const { children, className } = props || {};
  return React.createElement(
    "div",
    {
      className,
      "data-testid": "popover-trigger",
      onClick: () => ctx?.onOpenChange?.(!ctx.isOpen),
    },
    children,
  );
};
const PopoverContent = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    { "data-testid": "popover-content", className, ...clean(rest) },
    renderChildren(children),
  );
};
const PopoverDialog = (props) => {
  const ctx = React.useContext(PopoverContext);
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    {
      "data-testid": rest["data-testid"] || "popover-dialog",
      role: "dialog",
      className,
      ...clean(rest),
    },
    renderChildren(children, { close: () => ctx?.onOpenChange?.(false) }),
  );
};
const PopoverArrow = () =>
  React.createElement("div", { "data-testid": "popover-arrow" });
const PopoverHeading = (props) =>
  React.createElement("h3", { className: props?.className }, props?.children);
const POPOVER_PARTS = [PopoverTrigger, PopoverContent, PopoverArrow];
const Popover = (props) => {
  const { children, isOpen, defaultOpen, onOpenChange } = props || {};
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(!!defaultOpen);
  const open = isOpen ?? uncontrolledOpen;
  const handleOpenChange = (next) => {
    if (isOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };
  const content = React.Children.map(renderChildren(children), (child) =>
    React.isValidElement(child) && !POPOVER_PARTS.includes(child.type)
      ? React.createElement(PopoverTrigger, {}, child)
      : child,
  );
  return React.createElement(
    PopoverContext.Provider,
    { value: { isOpen: open, onOpenChange: handleOpenChange } },
    React.createElement(
      "div",
      { "data-testid": "popover", "data-is-open": open ? "true" : "false" },
      content,
    ),
  );
};
Popover.Root = Popover;
Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;
Popover.Dialog = PopoverDialog;
Popover.Arrow = PopoverArrow;
Popover.Heading = PopoverHeading;

// ---------------------------------------------------------------- Modal
// Not rendered when explicitly closed (isOpen === false), otherwise rendered.
const Modal = (props) => {
  const { children, isOpen, onOpenChange, state, ...rest } = props || {};
  const open = state?.isOpen ?? isOpen;
  const close = () => (state?.close ? state.close() : onOpenChange?.(false));
  return React.createElement(
    ModalContext.Provider,
    { value: { isOpen: open, close } },
    React.createElement(
      "div",
      { "data-testid": "modal", ...clean(rest) },
      children,
    ),
  );
};
const ModalBackdrop = (props) => {
  const ctx = React.useContext(ModalContext);
  const { children, isOpen, onOpenChange, className } = props || {};
  const open = isOpen ?? ctx?.isOpen;
  if (open === false) {
    return null;
  }
  return React.createElement(
    ModalContext.Provider,
    {
      value: {
        isOpen: open,
        close: () => (onOpenChange ? onOpenChange(false) : ctx?.close?.()),
      },
    },
    React.createElement(
      "div",
      { "data-testid": "modal-backdrop", className },
      renderChildren(children),
    ),
  );
};
const ModalContainer = (props) => {
  const ctx = React.useContext(ModalContext);
  const { children, className } = props || {};
  if (ctx?.isOpen === false) {
    return null;
  }
  return React.createElement(
    "div",
    { "data-testid": "modal-container", className },
    renderChildren(children),
  );
};
const ModalDialog = (props) => {
  const ctx = React.useContext(ModalContext);
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    {
      "data-testid": rest["data-testid"] || "modal-content",
      role: "dialog",
      className,
      ...clean(rest),
    },
    renderChildren(children, { close: () => ctx?.close?.() }),
  );
};
const simpleDiv = (testId) => (props) =>
  React.createElement(
    "div",
    { "data-testid": testId, className: props?.className },
    props?.children,
  );
Modal.Root = Modal;
Modal.Trigger = simpleDiv("modal-trigger");
Modal.Backdrop = ModalBackdrop;
Modal.Container = ModalContainer;
Modal.Dialog = ModalDialog;
Modal.Header = simpleDiv("modal-header");
Modal.Icon = simpleDiv("modal-icon");
Modal.Heading = (props) =>
  React.createElement("h2", { className: props?.className }, props?.children);
Modal.Body = simpleDiv("modal-body");
Modal.Footer = simpleDiv("modal-footer");
Modal.CloseTrigger = (props) => {
  const ctx = React.useContext(ModalContext);
  return React.createElement("button", {
    type: "button",
    "aria-label": props?.["aria-label"] || "Close",
    "data-testid": "modal-close",
    onClick: () => ctx?.close?.(),
  });
};

// ---------------------------------------------------------------- Tooltip
const Tooltip = (props) =>
  React.createElement("div", { "data-testid": "tooltip" }, props?.children);
Tooltip.Root = Tooltip;
Tooltip.Trigger = (props) =>
  React.createElement(
    "div",
    { "data-testid": "tooltip-trigger", className: props?.className },
    props?.children,
  );
Tooltip.Content = (props) =>
  React.createElement(
    "div",
    {
      "data-testid": "tooltip-content",
      role: "tooltip",
      className: props?.className,
    },
    renderChildren(props?.children),
  );
Tooltip.Arrow = () =>
  React.createElement("div", { "data-testid": "tooltip-arrow" });

// ---------------------------------------------------------------- ComboBox
// Renders its children. Change events from the input inside
// ComboBox.InputGroup call onInputChange; ListBox (without own items) renders
// the ComboBox items; ListBox.Item clicks call onSelectionChange(id).
const ComboBox = (props) => {
  const {
    children,
    onInputChange,
    onSelectionChange,
    className,
    isDisabled,
    isInvalid,
    fullWidth,
    items,
    ...rest
  } = props || {};
  const testId = rest["data-testid"] || "combobox";
  return React.createElement(
    ComboBoxContext.Provider,
    { value: { onInputChange, onSelectionChange, testId, isDisabled, items } },
    React.createElement(
      "div",
      {
        className,
        ...clean(rest),
        "data-testid": testId,
        "data-disabled": isDisabled ? "true" : undefined,
        "data-invalid": isInvalid ? "true" : undefined,
        "data-fullwidth": fullWidth != null ? String(fullWidth) : undefined,
      },
      renderChildren(children),
    ),
  );
};
ComboBox.Root = ComboBox;
ComboBox.InputGroup = (props) => {
  const ctx = React.useContext(ComboBoxContext);
  // Change events bubble up from the <Input> child.
  return React.createElement(
    "div",
    {
      className: props?.className,
      "data-testid": `${ctx?.testId || "combobox"}-input-group`,
      onChange: (e) => ctx?.onInputChange?.(e.target.value),
    },
    props?.children,
  );
};
ComboBox.Trigger = (props) =>
  React.createElement(
    "button",
    { type: "button", "data-testid": "combobox-trigger" },
    props?.children,
  );
ComboBox.Popover = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { "data-testid": "combobox-popover", className },
    children,
  );
};

// Autocomplete (v3) is a Select + SearchField combination; pass-through mock.
const Autocomplete = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    ComboBoxContext.Provider,
    {
      value: {
        onSelectionChange: rest.onSelectionChange,
        testId: "autocomplete",
      },
    },
    React.createElement(
      "div",
      {
        className,
        ...clean(rest),
        "data-testid": rest["data-testid"] || "autocomplete",
      },
      renderChildren(children),
    ),
  );
};
Autocomplete.Root = Autocomplete;
Autocomplete.Trigger = simpleDiv("autocomplete-trigger");
Autocomplete.Value = simpleDiv("autocomplete-value");
Autocomplete.Indicator = () => null;
Autocomplete.ClearButton = () => null;
Autocomplete.Popover = simpleDiv("autocomplete-popover");
Autocomplete.Filter = (props) =>
  React.createElement("div", {}, props?.children);

// ---------------------------------------------------------------- ListBox
const ListBox = (props) => {
  const ctx = React.useContext(ComboBoxContext);
  const { children, className, ...rest } = props || {};
  // Inside a ComboBox the collection items come from the ComboBox.
  const items = rest.items ?? ctx?.items;
  const content =
    typeof children === "function"
      ? Array.from(items || []).map((item, index) =>
          React.createElement(
            React.Fragment,
            { key: item?.id ?? item?.key ?? index },
            children(item),
          ),
        )
      : children;
  return React.createElement(
    "div",
    {
      role: "listbox",
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "listbox",
    },
    content,
  );
};
const ListBoxItem = (props) => {
  const ctx = React.useContext(ComboBoxContext);
  const { children, id, onAction, className, ...rest } = props || {};
  return React.createElement(
    "div",
    {
      role: "option",
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || `item-${id}`,
      onClick: () => {
        onAction?.();
        ctx?.onSelectionChange?.(id);
      },
    },
    renderChildren(children, {}),
  );
};
ListBoxItem.Root = ListBoxItem;
ListBoxItem.Indicator = () => null;
ListBox.Root = ListBox;
ListBox.Item = ListBoxItem;
ListBox.ItemIndicator = () => null;
ListBox.Section = (props) =>
  React.createElement("div", { className: props?.className }, props?.children);

// ---------------------------------------------------------------- SearchField
const SearchFieldContext = React.createContext(null);
const SearchField = (props) => {
  const { children, value, onChange, onClear, className, ...rest } =
    props || {};
  return React.createElement(
    SearchFieldContext.Provider,
    { value: { value, onChange, onClear } },
    React.createElement(
      "div",
      {
        className,
        ...clean(rest),
        "data-testid": rest["data-testid"] || "search-field",
      },
      renderChildren(children),
    ),
  );
};
SearchField.Root = SearchField;
SearchField.Group = (props) =>
  React.createElement("div", { className: props?.className }, props?.children);
SearchField.SearchIcon = () => null;
SearchField.Input = (props) => {
  const ctx = React.useContext(SearchFieldContext);
  const { className, placeholder } = props || {};
  const inputProps = {
    className,
    placeholder,
    "data-testid": props?.["data-testid"] || "search-input",
    onChange: (e) => ctx?.onChange?.(e.target.value),
  };
  if (ctx?.value !== undefined) {
    inputProps.value = ctx.value;
  }
  return React.createElement("input", inputProps);
};
SearchField.ClearButton = () => {
  const ctx = React.useContext(SearchFieldContext);
  return React.createElement("button", {
    type: "button",
    "data-testid": "search-clear",
    onClick: () => {
      ctx?.onChange?.("");
      ctx?.onClear?.();
    },
  });
};

module.exports = {
  Autocomplete,
  Button,
  ButtonGroup,
  CloseButton,
  ComboBox,
  ListBox,
  ListBoxItem,
  Modal,
  Popover,
  PopoverArrow,
  PopoverContent,
  PopoverDialog,
  PopoverHeading,
  PopoverTrigger,
  SearchField,
  Tooltip,
};
