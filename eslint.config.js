import { readdirSync } from "node:fs";
import tseslint from "typescript-eslint";

// Read from the folders, so a new feature is checked without changing this file.
const features = readdirSync(new URL("./src/features", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const relativeImport = {
  regex: "^\\.\\.?(/|$)",
  message: "Import the app's own files with `@/`, which points to `src/`, not with a relative path.",
};

function otherFeature(feature) {
  return {
    regex: `^@/features/(?!${feature}/)`,
    message:
      "A feature can't import another feature. Take what you need as a prop, which App passes, or move what several features use to src/shared/.",
  };
}

function restrict(...patterns) {
  return {
    "no-restricted-imports": ["error", { patterns }],
    // The rule above doesn't see import(). A selector writes `/` as \u002F.
    "no-restricted-syntax": [
      "error",
      ...patterns.map(({ regex, message }) => ({
        selector: `ImportExpression[source.value=/${regex.replaceAll("/", "\\u002F")}/]`,
        message,
      })),
    ],
  };
}

export default [
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    languageOptions: { parser: tseslint.parser },
    // So an eslint-disable comment can't skip the check.
    linterOptions: { noInlineConfig: true },
    plugins: { "@typescript-eslint": tseslint.plugin },
    rules: { ...restrict(relativeImport), "@typescript-eslint/no-explicit-any": "error" },
  },
  // Replaces the import rules above for the files of each feature.
  ...features.map((feature) => ({
    files: [`src/features/${feature}/**`],
    rules: restrict(relativeImport, otherFeature(feature)),
  })),
];
