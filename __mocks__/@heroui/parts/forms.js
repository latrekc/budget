// HeroUI v3 mocks, see ../react.js
// Families: Accordion, Badge, Checkbox, CheckboxGroup, Radio, RadioGroup,
// Switch, TextField, Input, InputGroup, Label, Description, FieldError,
// Separator, Dropdown, Chip.
const React = require("react");

// Library-only props that must not be forwarded to DOM elements.
const LIBRARY_ONLY_PROPS = [
  "allowsMultipleExpanded",
  "autoFocus",
  "color",
  "defaultExpandedKeys",
  "defaultSelected",
  "defaultSelectedKeys",
  "defaultValue",
  "disabledKeys",
  "disallowEmptySelection",
  "expandedKeys",
  "fullWidth",
  "hideSeparator",
  "isDisabled",
  "isIndeterminate",
  "isInvalid",
  "isReadOnly",
  "isRequired",
  "isSelected",
  "onAction",
  "onChange",
  "onExpandedChange",
  "onOpenChange",
  "onSelectionChange",
  "orientation",
  "placement",
  "selectedKeys",
  "selectionMode",
  "size",
  "slot",
  "textValue",
  "validationBehavior",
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
const toKeySet = (keys) =>
  keys == null ? null : keys === "all" ? "all" : new Set(keys);
const keysToJson = (keys) =>
  keys == null
    ? undefined
    : JSON.stringify(keys === "all" ? "all" : Array.from(keys));

// Shared contexts so compound parts can coordinate.
const FieldContext = React.createContext(null);
const CheckboxGroupContext = React.createContext(null);
const CheckboxContext = React.createContext(null);
const RadioGroupContext = React.createContext(null);
const RadioContext = React.createContext(null);
const SwitchContext = React.createContext(null);
const AccordionContext = React.createContext(null);
const AccordionItemContext = React.createContext(null);
const MenuContext = React.createContext(null);

// ------------------------------------------------------------- Accordion
// DisclosureGroup: tracks expanded item ids (single unless
// allowsMultipleExpanded); panels stay mounted but are `hidden` when closed.
const Accordion = (props) => {
  const {
    children,
    className,
    expandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
    allowsMultipleExpanded,
    variant,
    ...rest
  } = props || {};
  const [internal, setInternal] = React.useState(
    () => new Set(defaultExpandedKeys || []),
  );
  const expanded = expandedKeys != null ? new Set(expandedKeys) : internal;
  const toggle = (id) => {
    let next;
    if (expanded.has(id)) {
      next = new Set(expanded);
      next.delete(id);
    } else {
      next = allowsMultipleExpanded ? new Set(expanded) : new Set();
      next.add(id);
    }
    if (expandedKeys == null) {
      setInternal(next);
    }
    onExpandedChange?.(next);
  };
  return React.createElement(
    AccordionContext.Provider,
    { value: { expanded, toggle } },
    React.createElement(
      "div",
      {
        className,
        "data-variant": variant,
        "data-expanded-keys": JSON.stringify(Array.from(expanded)),
        ...clean(rest),
        "data-testid": rest["data-testid"] || "accordion",
      },
      children,
    ),
  );
};
Accordion.Root = Accordion;
Accordion.Item = (props) => {
  const ctx = React.useContext(AccordionContext);
  const { children, id, className, isDisabled, ...rest } = props || {};
  const isExpanded = !!ctx && id != null && ctx.expanded.has(id);
  return React.createElement(
    AccordionItemContext.Provider,
    {
      value: {
        id,
        isExpanded,
        isDisabled,
        toggle: () => ctx?.toggle(id),
      },
    },
    React.createElement(
      "div",
      {
        className,
        "data-id": id,
        "data-expanded": isExpanded ? "true" : "false",
        ...clean(rest),
        "data-testid": rest["data-testid"] || "accordion-item",
      },
      renderChildren(children, { isExpanded }),
    ),
  );
};
Accordion.Heading = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement("h3", { className, ...clean(rest) }, children);
};
Accordion.Trigger = (props) => {
  const item = React.useContext(AccordionItemContext);
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "button",
    {
      type: "button",
      className,
      "aria-expanded": item?.isExpanded ? "true" : "false",
      disabled: item?.isDisabled,
      onClick: () => item?.toggle(),
      ...clean(rest),
      "data-testid": rest["data-testid"] || "accordion-trigger",
    },
    renderChildren(children, { isExpanded: !!item?.isExpanded }),
  );
};
Accordion.Indicator = (props) =>
  React.createElement(
    "span",
    { "data-testid": "accordion-indicator", className: props?.className },
    props?.children,
  );
Accordion.Panel = (props) => {
  const item = React.useContext(AccordionItemContext);
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    {
      className,
      hidden: item ? !item.isExpanded : undefined,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "accordion-panel",
    },
    children,
  );
};
Accordion.Body = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement("div", { className, ...clean(rest) }, children);
};

// ----------------------------------------------------------------- Badge
const Badge = (props) => {
  const { children, className, color, placement, size, variant, ...rest } =
    props || {};
  return React.createElement(
    "span",
    {
      className,
      "data-color": color,
      "data-placement": placement,
      "data-size": size,
      "data-variant": variant,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "badge",
    },
    children,
  );
};
Badge.Root = Badge;
Badge.Anchor = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "span",
    {
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "badge-anchor",
    },
    children,
  );
};
Badge.Label = (props) =>
  React.createElement("span", { className: props?.className }, props?.children);

// ------------------------------------------------------------------ Chip
const Chip = (props) => {
  const { children, className, color, size, variant, ...rest } = props || {};
  return React.createElement(
    "span",
    {
      className,
      "data-color": color,
      "data-size": size,
      "data-variant": variant,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "chip",
    },
    children,
  );
};
Chip.Root = Chip;
Chip.Label = (props) =>
  React.createElement("span", { className: props?.className }, props?.children);

// ------------------------------------------------------- Checkbox(Group)
// CheckboxGroup owns the selected values; a Checkbox inside a group derives
// its state from the group and toggles its `value` in/out of it.
const CheckboxGroup = (props) => {
  const {
    children,
    className,
    value,
    defaultValue,
    onChange,
    isDisabled,
    ...rest
  } = props || {};
  const [internal, setInternal] = React.useState(defaultValue || []);
  const current = value != null ? value : internal;
  const toggle = (itemValue, checked) => {
    const next = checked
      ? current.includes(itemValue)
        ? current
        : [...current, itemValue]
      : current.filter((v) => v !== itemValue);
    if (value == null) {
      setInternal(next);
    }
    onChange?.(next);
  };
  return React.createElement(
    CheckboxGroupContext.Provider,
    { value: { value: current, toggle, isDisabled } },
    React.createElement(
      "div",
      {
        role: "group",
        className,
        "data-value": JSON.stringify(current),
        ...clean(rest),
        "data-testid": rest["data-testid"] || "checkbox-group",
      },
      renderChildren(children, { isDisabled: !!isDisabled }),
    ),
  );
};
const Checkbox = (props) => {
  const group = React.useContext(CheckboxGroupContext);
  const {
    children,
    className,
    isSelected,
    defaultSelected,
    isIndeterminate,
    isDisabled,
    onChange,
    value,
    name,
    ...rest
  } = props || {};
  const [internal, setInternal] = React.useState(!!defaultSelected);
  const selected = group
    ? group.value.includes(value)
    : isSelected != null
      ? isSelected
      : internal;
  const disabled = !!(isDisabled || group?.isDisabled);
  const handleChange = (e) => {
    const next = e.target.checked;
    if (group) {
      group.toggle(value, next);
    } else if (isSelected == null) {
      setInternal(next);
    }
    onChange?.(next);
  };
  const state = {
    isSelected: selected,
    isIndeterminate: !!isIndeterminate,
    isDisabled: disabled,
  };
  return React.createElement(
    CheckboxContext.Provider,
    { value: state },
    React.createElement(
      "label",
      {
        className,
        "data-selected": selected ? "true" : "false",
        "data-indeterminate": isIndeterminate ? "true" : "false",
        "data-disabled": disabled ? "true" : "false",
        "data-value": value,
        ...clean(rest),
        "data-testid": rest["data-testid"] || "checkbox",
      },
      React.createElement("input", {
        type: "checkbox",
        name,
        value,
        checked: selected,
        disabled,
        onChange: handleChange,
      }),
      renderChildren(children, state),
    ),
  );
};
Checkbox.Root = Checkbox;
Checkbox.Content = (props) => {
  const state = React.useContext(CheckboxContext);
  const { children, className } = props || {};
  return React.createElement(
    "span",
    { className, "data-slot": "checkbox-content" },
    renderChildren(children, state || {}),
  );
};
Checkbox.Control = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-slot": "checkbox-control" },
    props?.children,
  );
Checkbox.Indicator = (props) => {
  const state = React.useContext(CheckboxContext);
  return React.createElement(
    "span",
    {
      className: props?.className,
      "aria-hidden": "true",
      "data-slot": "checkbox-indicator",
    },
    renderChildren(props?.children, state || {}),
  );
};

// ------------------------------------------------------- Radio(Group)
const RadioGroup = (props) => {
  const {
    children,
    className,
    value,
    defaultValue,
    onChange,
    isDisabled,
    orientation,
    name,
    ...rest
  } = props || {};
  const [internal, setInternal] = React.useState(defaultValue ?? null);
  const current = value !== undefined ? value : internal;
  const select = (next) => {
    if (value === undefined) {
      setInternal(next);
    }
    onChange?.(next);
  };
  const fallbackName = React.useId();
  return React.createElement(
    RadioGroupContext.Provider,
    {
      value: {
        value: current,
        select,
        isDisabled,
        name: name || fallbackName,
      },
    },
    React.createElement(
      "div",
      {
        role: "radiogroup",
        className,
        "aria-orientation": orientation,
        "data-orientation": orientation,
        "data-value": current ?? undefined,
        ...clean(rest),
        "data-testid": rest["data-testid"] || "radio-group",
      },
      renderChildren(children, { isDisabled: !!isDisabled }),
    ),
  );
};
RadioGroup.Root = RadioGroup;
const Radio = (props) => {
  const group = React.useContext(RadioGroupContext);
  const { children, className, value, isDisabled, ...rest } = props || {};
  const selected = group != null && group.value === value;
  const disabled = !!(isDisabled || group?.isDisabled);
  const state = { isSelected: selected, isDisabled: disabled };
  return React.createElement(
    RadioContext.Provider,
    { value: state },
    React.createElement(
      "label",
      {
        className,
        "data-selected": selected ? "true" : "false",
        ...clean(rest),
        "data-testid": rest["data-testid"] || `radio-${value}`,
      },
      React.createElement("input", {
        type: "radio",
        name: group?.name,
        value,
        checked: selected,
        disabled,
        onChange: () => group?.select(value),
      }),
      renderChildren(children, state),
    ),
  );
};
Radio.Root = Radio;
Radio.Content = (props) => {
  const state = React.useContext(RadioContext);
  return React.createElement(
    "span",
    { className: props?.className, "data-slot": "radio-content" },
    renderChildren(props?.children, state || {}),
  );
};
Radio.Control = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-slot": "radio-control" },
    props?.children,
  );
Radio.Indicator = (props) => {
  const state = React.useContext(RadioContext);
  return React.createElement(
    "span",
    { className: props?.className, "data-slot": "radio-indicator" },
    renderChildren(props?.children, state || {}),
  );
};

// ---------------------------------------------------------------- Switch
// Rendered as a <label> wrapping a role="switch" checkbox, so clicking any
// part (e.g. `switch-control`) toggles it like the real SwitchField.
const Switch = (props) => {
  const {
    children,
    className,
    isSelected,
    defaultSelected,
    onChange,
    isDisabled,
    size,
    ...rest
  } = props || {};
  const [internal, setInternal] = React.useState(!!defaultSelected);
  const selected = isSelected != null ? !!isSelected : internal;
  const handleChange = (e) => {
    const next = e.target.checked;
    if (isSelected == null) {
      setInternal(next);
    }
    onChange?.(next);
  };
  const state = { isSelected: selected, isDisabled: !!isDisabled };
  return React.createElement(
    SwitchContext.Provider,
    { value: state },
    React.createElement(
      "label",
      {
        className,
        "data-selected": selected ? "true" : "false",
        "data-size": size,
        ...clean(rest),
        "data-testid": rest["data-testid"] || "switch",
      },
      React.createElement("input", {
        type: "checkbox",
        role: "switch",
        checked: selected,
        disabled: !!isDisabled,
        onChange: handleChange,
      }),
      renderChildren(children, state),
    ),
  );
};
Switch.Root = Switch;
Switch.Control = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-testid": "switch-control" },
    props?.children,
  );
Switch.Thumb = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-testid": "switch-thumb" },
    props?.children,
  );
Switch.Icon = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-testid": "switch-icon" },
    props?.children,
  );
Switch.Content = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-testid": "switch-content" },
    props?.children,
  );

// ------------------------------------------------- TextField and friends
// TextField provides value/onChange (string-based, like react-aria) and an
// id so <Label> is associated with the <Input> (getByLabelText works).
const TextField = (props) => {
  const {
    children,
    className,
    value,
    defaultValue,
    onChange,
    isDisabled,
    isInvalid,
    isRequired,
    type,
    name,
    ...rest
  } = props || {};
  const inputId = React.useId();
  const [internal, setInternal] = React.useState(defaultValue ?? "");
  const current = value !== undefined ? value : internal;
  const handleChange = (next) => {
    if (value === undefined) {
      setInternal(next);
    }
    onChange?.(next);
  };
  return React.createElement(
    FieldContext.Provider,
    {
      value: {
        inputId,
        value: current,
        onChange: handleChange,
        isDisabled,
        isInvalid,
        isRequired,
        type,
        name,
      },
    },
    React.createElement(
      "div",
      {
        className,
        "data-invalid": isInvalid ? "true" : undefined,
        "data-disabled": isDisabled ? "true" : undefined,
        ...clean(rest),
        "data-testid": rest["data-testid"] || "textfield",
      },
      renderChildren(children, { isInvalid: !!isInvalid }),
    ),
  );
};
TextField.Root = TextField;

const Input = (props) => {
  const ctx = React.useContext(FieldContext);
  const {
    className,
    value,
    onChange,
    type,
    isDisabled,
    disabled,
    variant,
    ...rest
  } = props || {};
  delete rest.fullWidth;
  const handleChange = (e) => {
    onChange?.(e);
    ctx?.onChange?.(e.target.value);
  };
  const inputProps = {
    id: ctx?.inputId,
    className,
    type: type ?? ctx?.type,
    name: ctx?.name,
    onChange: handleChange,
    disabled: isDisabled ?? disabled ?? ctx?.isDisabled,
    "aria-invalid": ctx?.isInvalid ? "true" : undefined,
    "data-variant": variant,
    ...clean(rest),
    "data-testid": rest["data-testid"] || "input",
  };
  if (value !== undefined) {
    inputProps.value = value;
  } else if (ctx) {
    inputProps.value = ctx.value ?? "";
  }
  return React.createElement("input", inputProps);
};
Input.Root = Input;

const InputGroup = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    {
      role: "group",
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "input-group",
    },
    children,
  );
};
InputGroup.Root = InputGroup;
InputGroup.Input = Input;
InputGroup.TextArea = (props) => {
  const ctx = React.useContext(FieldContext);
  const { className, value, onChange, ...rest } = props || {};
  return React.createElement("textarea", {
    id: ctx?.inputId,
    className,
    value: value !== undefined ? value : (ctx?.value ?? ""),
    onChange: (e) => {
      onChange?.(e);
      ctx?.onChange?.(e.target.value);
    },
    ...clean(rest),
    "data-testid": rest["data-testid"] || "textarea",
  });
};
InputGroup.Prefix = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    { className, ...clean(rest), "data-slot": "input-group-prefix" },
    children,
  );
};
InputGroup.Suffix = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "div",
    { className, ...clean(rest), "data-slot": "input-group-suffix" },
    children,
  );
};

const Label = (props) => {
  const ctx = React.useContext(FieldContext);
  const { children, className, ...rest } = props || {};
  return React.createElement(
    ctx ? "label" : "span",
    { className, htmlFor: ctx?.inputId, ...clean(rest) },
    children,
  );
};
Label.Root = Label;

const Description = (props) => {
  const { children, className, ...rest } = props || {};
  return React.createElement(
    "span",
    {
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "description",
    },
    children,
  );
};
Description.Root = Description;

// Like react-aria, only rendered when the surrounding field is invalid (or
// when used standalone).
const FieldError = (props) => {
  const ctx = React.useContext(FieldContext);
  const { children, className, ...rest } = props || {};
  if (ctx && !ctx.isInvalid) {
    return null;
  }
  return React.createElement(
    "div",
    {
      className,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "error",
    },
    renderChildren(children, { isInvalid: true, validationErrors: [] }),
  );
};
FieldError.Root = FieldError;

// ------------------------------------------------------------- Separator
const Separator = (props) => {
  const { className, orientation, ...rest } = props || {};
  return React.createElement("hr", {
    role: "separator",
    className,
    "aria-orientation": orientation,
    ...clean(rest),
    "data-testid": rest["data-testid"] || "separator",
  });
};
Separator.Root = Separator;

// -------------------------------------------------------------- Dropdown
// Popover content is always rendered. Pressing an item fires onAction and,
// with a selectionMode, onSelectionChange with the next key Set (pressing
// the selected item in single mode clears it, as react-aria does unless
// disallowEmptySelection is set).
const Dropdown = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { className, "data-testid": "dropdown" },
    children,
  );
};
Dropdown.Root = Dropdown;
Dropdown.Trigger = (props) => {
  const { children, className, onPress, isDisabled, ...rest } = props || {};
  return React.createElement(
    "button",
    {
      type: "button",
      className,
      disabled: isDisabled,
      onClick: onPress,
      ...clean(rest),
      "data-testid": rest["data-testid"] || "dropdown-trigger",
    },
    renderChildren(children, {}),
  );
};
Dropdown.Popover = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { className, "data-testid": "dropdown-popover" },
    children,
  );
};
Dropdown.Menu = (props) => {
  const {
    children,
    className,
    items,
    selectionMode,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    onAction,
    disallowEmptySelection,
    ...rest
  } = props || {};
  const [internal, setInternal] = React.useState(
    () => toKeySet(defaultSelectedKeys) || new Set(),
  );
  const selected = selectedKeys != null ? toKeySet(selectedKeys) : internal;
  const press = (id) => {
    onAction?.(id);
    if (!selectionMode || selectionMode === "none") {
      return;
    }
    const current = selected === "all" ? new Set() : selected;
    let next;
    if (current.has(id)) {
      if (disallowEmptySelection) {
        return;
      }
      next = new Set(current);
      next.delete(id);
    } else {
      next = selectionMode === "single" ? new Set() : new Set(current);
      next.add(id);
    }
    if (selectedKeys == null) {
      setInternal(next);
    }
    onSelectionChange?.(next);
  };
  const content =
    typeof children === "function"
      ? (items || []).map((item) => children(item))
      : children;
  return React.createElement(
    MenuContext.Provider,
    { value: { selected, selectionMode, press } },
    React.createElement(
      "div",
      {
        role: "menu",
        className,
        "data-selection-mode": selectionMode,
        "data-selected-keys": keysToJson(selected),
        ...clean(rest),
        "data-testid": rest["data-testid"] || "dropdown-menu",
      },
      content,
    ),
  );
};
Dropdown.Item = (props) => {
  const menu = React.useContext(MenuContext);
  const { children, className, id, onAction, isDisabled, ...rest } =
    props || {};
  const isSelected =
    !!menu &&
    (menu.selected === "all" ||
      (menu.selected instanceof Set && menu.selected.has(id)));
  const role =
    menu?.selectionMode === "single"
      ? "menuitemradio"
      : menu?.selectionMode === "multiple"
        ? "menuitemcheckbox"
        : "menuitem";
  return React.createElement(
    "div",
    {
      role,
      className,
      "aria-checked": role === "menuitem" ? undefined : String(isSelected),
      "aria-disabled": isDisabled ? "true" : undefined,
      "data-key": id,
      "data-selected": isSelected ? "true" : "false",
      onClick: () => {
        if (isDisabled) {
          return;
        }
        onAction?.();
        menu?.press(id);
      },
      ...clean(rest),
      "data-testid": rest["data-testid"] || "dropdown-item",
    },
    renderChildren(children, { isSelected }),
  );
};
Dropdown.ItemIndicator = (props) =>
  React.createElement(
    "span",
    { className: props?.className, "data-slot": "dropdown-item-indicator" },
    typeof props?.children === "function" ? null : props?.children,
  );
Dropdown.Section = (props) =>
  React.createElement(
    "div",
    { role: "group", className: props?.className },
    props?.children,
  );
Dropdown.SubmenuTrigger = (props) =>
  React.createElement(React.Fragment, null, props?.children);
Dropdown.SubmenuIndicator = (props) =>
  React.createElement("span", { className: props?.className });

module.exports = {
  Accordion,
  Badge,
  Checkbox,
  CheckboxGroup,
  Chip,
  Description,
  Dropdown,
  FieldError,
  Input,
  InputGroup,
  Label,
  Radio,
  RadioGroup,
  Separator,
  Switch,
  TextField,
};
