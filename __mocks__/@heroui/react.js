const React = require("react");

// Jest can't load the real HeroUI v3 (ESM-only, react-aria under the hood), so
// components are mocked. Each family lives in its own file under ./parts; any
// export without a dedicated mock falls back to a generic pass-through element.
// Compound parts (e.g. `Modal.Dialog`) resolve the same way.
const parts = Object.assign(
  {},
  require("./parts/collections"),
  require("./parts/forms"),
  require("./parts/overlays"),
);

const DOM_SAFE_PROP = /^(aria-|data-)|^(id|className|role|style|title)$/;

const genericCache = new Map();

const generic = (name) => {
  if (!genericCache.has(name)) {
    const Component = (props) => {
      const domProps = {};
      for (const [key, value] of Object.entries(props || {})) {
        if (DOM_SAFE_PROP.test(key)) {
          domProps[key] = value;
        }
      }
      const children =
        typeof props?.children === "function"
          ? props.children({})
          : props?.children;
      return React.createElement(
        "div",
        { "data-heroui": name, ...domProps },
        children,
      );
    };
    Component.displayName = name;
    genericCache.set(name, withParts(Component, name));
  }
  return genericCache.get(name);
};

function withParts(Component, name) {
  return new Proxy(Component, {
    get(target, key) {
      if (key in target || typeof key !== "string") {
        return target[key];
      }
      return generic(`${name}.${key}`);
    },
  });
}

module.exports = new Proxy(parts, {
  get(target, key) {
    if (key === "__esModule") {
      return true;
    }
    if (key in target || typeof key !== "string") {
      return target[key];
    }
    if (/^use[A-Z]/.test(key) || /Variants$/.test(key)) {
      return () => ({});
    }
    return generic(key);
  },
});

module.exports.withParts = withParts;
