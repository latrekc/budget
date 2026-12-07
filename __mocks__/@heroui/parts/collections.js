// HeroUI v3 mocks, see ../react.js
// Families: Table (all parts), ProgressBar, Spinner, ScrollShadow, Tabs, Link.
const React = require("react");

const pick = (props, re = /^(aria-|data-)|^(id|role|style|title)$/) => {
  const out = {};
  for (const [key, value] of Object.entries(props || {})) {
    if (re.test(key)) {
      out[key] = value;
    }
  }
  return out;
};

const renderChildren = (children, values = {}) =>
  typeof children === "function" ? children(values) : children;

// --- Table ---------------------------------------------------------------
// HeroUI v3 Table is a react-aria collection: <Table> (root) >
// <Table.ScrollContainer> > <Table.Content selectionMode selectedKeys
// onSelectionChange> > <Table.Header columns?> + <Table.Body items?
// renderEmptyState> (> <Table.Collection items> / <Table.Row columns?> >
// <Table.Cell>, <Table.LoadMore isLoading onLoadMore>). The mock renders real
// table DOM with stable test ids (table, table-scroll, table-content,
// table-header, table-column, table-body, table-row, table-cell, empty,
// table-load-more). Clicking the root selects every rendered row id.
const TableContext = React.createContext(null);

const Table = (props) => {
  const { children, className } = props || {};
  const ctxRef = React.useRef({ columns: [], rowIds: [] });
  const ctx = ctxRef.current;
  ctx.rowIds = [];
  const handleClick = () => {
    ctx.onSelectionChange?.(new Set(ctx.rowIds));
  };
  return React.createElement(
    TableContext.Provider,
    { value: ctx },
    React.createElement(
      "div",
      {
        "data-testid": "table",
        ...pick(props),
        className,
        onClick: handleClick,
      },
      children,
    ),
  );
};
Table.displayName = "Table";

Table.Root = Table;

Table.ScrollContainer = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { "data-testid": "table-scroll", ...pick(props), className },
    children,
  );
};

Table.Content = (props) => {
  const ctx = React.useContext(TableContext);
  const {
    children,
    className,
    "aria-label": ariaLabel,
    onSelectionChange,
    selectedKeys,
    selectionMode,
  } = props || {};
  if (ctx) {
    ctx.onSelectionChange = onSelectionChange;
    ctx.selectionMode = selectionMode;
  }
  return React.createElement(
    "table",
    {
      "data-testid": "table-content",
      "aria-label": ariaLabel,
      "data-aria-label": ariaLabel,
      "data-selection-mode": selectionMode,
      "data-selected-keys": selectedKeys
        ? JSON.stringify(
            selectedKeys === "all" ? "all" : Array.from(selectedKeys),
          )
        : undefined,
      className,
    },
    children,
  );
};

const keyOf = (item, index) => item?.id ?? item?.key ?? index;

const Collection = (props) => {
  const { children, items } = props || {};
  if (typeof children !== "function") {
    return React.createElement(React.Fragment, null, children);
  }
  return React.createElement(
    React.Fragment,
    null,
    (items || []).map((item, index) =>
      React.createElement(
        React.Fragment,
        { key: keyOf(item, index) },
        children(item),
      ),
    ),
  );
};
Table.Collection = Collection;

Table.Header = (props) => {
  const ctx = React.useContext(TableContext);
  const { children, className, columns } = props || {};
  if (ctx && columns) {
    ctx.columns = columns;
  }
  return React.createElement(
    "thead",
    { "data-testid": "table-header", className },
    React.createElement(
      "tr",
      null,
      typeof children === "function"
        ? React.createElement(Collection, { items: columns }, children)
        : children,
    ),
  );
};

Table.Column = (props) => {
  const { children, className, isRowHeader } = props || {};
  return React.createElement(
    "th",
    {
      "data-testid": "table-column",
      ...pick(props),
      className,
      "data-row-header": isRowHeader ? "true" : undefined,
    },
    renderChildren(children),
  );
};

// Count the rows a body would render, to decide on renderEmptyState.
const countRows = (children) => {
  let count = 0;
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) {
      return;
    }
    if (child.type === Collection) {
      count +=
        typeof child.props.children === "function"
          ? (child.props.items || []).length
          : countRows(child.props.children);
    } else if (child.type === Table.Row) {
      count += 1;
    } else if (child.type === React.Fragment) {
      count += countRows(child.props.children);
    }
  });
  return count;
};

Table.Body = (props) => {
  const { children, className, items, renderEmptyState } = props || {};
  const content =
    typeof children === "function"
      ? React.createElement(Collection, { items }, children)
      : children;
  const isEmpty =
    typeof children === "function"
      ? (items || []).length === 0
      : countRows(children) === 0;
  return React.createElement(
    "tbody",
    { "data-testid": "table-body", className },
    isEmpty && renderEmptyState
      ? React.createElement(
          "tr",
          { "data-testid": "empty" },
          React.createElement("td", null, renderEmptyState({ isEmpty })),
        )
      : null,
    content,
  );
};

Table.Row = (props) => {
  const ctx = React.useContext(TableContext);
  const { children, className, columns, id } = props || {};
  if (ctx && id != null) {
    ctx.rowIds.push(id);
  }
  const content =
    typeof children === "function"
      ? React.createElement(
          Collection,
          { items: columns ?? ctx?.columns ?? [] },
          children,
        )
      : children;
  return React.createElement(
    "tr",
    {
      "data-testid": "table-row",
      "data-id": id,
      className: renderChildren(className, {}),
    },
    content,
  );
};

Table.Cell = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "td",
    { "data-testid": "table-cell", ...pick(props), className },
    renderChildren(children),
  );
};

Table.LoadMore = (props) => {
  const { children, className, isLoading, onLoadMore } = props || {};
  return React.createElement(
    "tr",
    {
      "data-testid": "table-load-more",
      ...pick(props),
      "data-is-loading": isLoading ? "true" : "false",
      className,
      onClick: (event) => {
        event.stopPropagation();
        onLoadMore?.();
      },
    },
    React.createElement("td", null, isLoading ? children : null),
  );
};

Table.LoadMoreContent = (props) => {
  const { children, className } = props || {};
  return React.createElement("div", { className }, children);
};

Table.Footer = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { "data-testid": "table-footer", className },
    children,
  );
};

// --- Spinner -------------------------------------------------------------
const Spinner = (props) =>
  React.createElement("div", {
    "data-testid": "spinner",
    ...pick(props),
    "data-color": props?.color,
    "data-size": props?.size,
    className: props?.className,
  });

// --- ProgressBar ---------------------------------------------------------
// The accessible name comes from aria-label or a nested <Label>.
const ProgressBar = (props) => {
  const { children, className, color, isIndeterminate, size } = props || {};
  return React.createElement(
    "div",
    {
      "data-testid": "progress-bar",
      role: "progressbar",
      ...pick(props),
      "aria-busy": isIndeterminate ? "true" : undefined,
      "data-indeterminate": isIndeterminate ? "true" : undefined,
      "data-size": size,
      "data-color": color,
      className,
    },
    renderChildren(children, { isIndeterminate, percentage: 0 }),
  );
};
ProgressBar.Output = (props) =>
  React.createElement("span", { className: props?.className }, props?.children);
ProgressBar.Track = (props) =>
  React.createElement("div", { className: props?.className }, props?.children);
ProgressBar.Fill = (props) =>
  React.createElement("div", { className: props?.className });

// --- ScrollShadow --------------------------------------------------------
const ScrollShadow = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { "data-testid": "scroll-shadow", ...pick(props), className },
    children,
  );
};

// --- Tabs ----------------------------------------------------------------
// All panels are rendered (react-aria only mounts the selected one) so tests
// can assert every tab's content.
const Tabs = (props) => {
  const { children, className } = props || {};
  return React.createElement(
    "div",
    { "data-testid": "tabs", ...pick(props), className },
    children,
  );
};
Tabs.ListContainer = (props) =>
  React.createElement("div", { className: props?.className }, props?.children);
Tabs.List = (props) => {
  const { children, className, items } = props || {};
  return React.createElement(
    "div",
    { role: "tablist", ...pick(props), className },
    typeof children === "function"
      ? React.createElement(Collection, { items }, children)
      : children,
  );
};
Tabs.Tab = (props) => {
  const { children, className, id } = props || {};
  return React.createElement(
    "div",
    {
      "data-testid": "tab",
      role: "tab",
      ...pick(props),
      "data-key": id,
      className,
    },
    renderChildren(children, {}),
  );
};
Tabs.Indicator = () => React.createElement("span", null);
Tabs.Separator = () => React.createElement("span", null);
Tabs.Panel = (props) => {
  const { children, className, id } = props || {};
  return React.createElement(
    "div",
    {
      "data-testid": "tab-panel",
      role: "tabpanel",
      ...pick(props),
      "data-key": id,
      className,
    },
    children,
  );
};

// --- Link ----------------------------------------------------------------
const Link = (props) => {
  const { children, className, href, onPress, target, rel } = props || {};
  return React.createElement(
    "a",
    {
      ...pick(props),
      className,
      href,
      onClick: onPress,
      rel,
      target,
    },
    renderChildren(children, {}),
  );
};

module.exports = {
  Link,
  ProgressBar,
  ScrollShadow,
  Spinner,
  Table,
  Tabs,
};
