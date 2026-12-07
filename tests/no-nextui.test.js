const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

// The UI was migrated from NextUI v2 to HeroUI v3; any of these can import it.
const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
]);

// Directories that never contain first-party source we control.
const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "__generated__",
  "coverage",
  "dist",
  "build",
  "playwright-report",
  "test-results",
]);

// This guard file itself names the forbidden package.
const SELF = path.resolve(__filename);

// An import, require or jest.mock of any `@nextui-org/*` package.
const NEXTUI_PATTERN = /["']@nextui-org\//;

/** Recursively collect all source files under `dir`. */
function collectSourceFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) {
        continue;
      }
      files.push(...collectSourceFiles(path.join(dir, entry.name)));
    } else if (SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      const fullPath = path.join(dir, entry.name);
      if (fullPath !== SELF) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

describe("NextUI guard", () => {
  test("package.json does not depend on @nextui-org packages", () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.json"), "utf-8"),
    );
    const dependencies = Object.keys({
      ...pkg.dependencies,
      ...pkg.devDependencies,
      ...pkg.peerDependencies,
      ...pkg.optionalDependencies,
    });

    expect(
      dependencies.filter((name) => name.startsWith("@nextui-org/")),
    ).toEqual([]);
  });

  test("no source imports an @nextui-org package", () => {
    const offenders = [];

    for (const file of collectSourceFiles(ROOT)) {
      const lines = fs.readFileSync(file, "utf-8").split("\n");
      lines.forEach((line, index) => {
        if (NEXTUI_PATTERN.test(line)) {
          offenders.push(
            `${path.relative(ROOT, file)}:${index + 1}: ${line.trim()}`,
          );
        }
      });
    }

    expect(offenders).toEqual([]);
  });
});
