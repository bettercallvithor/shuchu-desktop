import noColorArguments from "./stylelint/no-color-arguments.js";
import variablesFirst from "./stylelint/variables-first.js";

const colorMessage =
  "Use a color variable: a shared one from src/styles/base.css, or one defined in the component's own file";
const positionMessage = "Change the layout instead of using a negative position";
const negativeMessages = {
  margin: "Change the layout instead of using a negative margin",
  padding: "Change the layout instead of using a negative padding",
  inset: positionMessage,
  top: positionMessage,
  right: positionMessage,
  bottom: positionMessage,
  left: positionMessage,
};

/** @type {import("stylelint").Config} */
export default {
  // So a stylelint-disable comment can't skip the check.
  ignoreDisables: true,
  plugins: [variablesFirst, noColorArguments],
  overrides: [{ files: ["**/*.scss"], customSyntax: "postcss-scss" }],
  rules: {
    "shuchu/variables-first": true,
    "shuchu/no-color-arguments": true,
    // Large-window blocks don't count.
    "max-nesting-depth": [2, { ignoreAtRules: ["include", "media"] }],
    "color-named": ["never", { ignoreProperties: [/^--/], message: colorMessage }],
    // Hex colors and color functions, in every property that isn't a variable.
    "declaration-property-value-disallowed-list": [
      {
        "/^(?!--)/": [
          /(^|[\s,(])(?<!url\()#[\da-f]{3,8}\b/i,
          /(^|[\s,(])(rgba?|hsla?|hwb|(ok)?lab|(ok)?lch|color|color-mix|contrast-color|light-dark|device-cmyk)\(/i,
        ],
        // Finds negative values, and leaves out subtractions such as `(12px - $name)` and
        // variables such as `var(--name)`.
        [`/^(${Object.keys(negativeMessages).join("|")})/`]: [/(^|[\s,(])-(?!-)[\w.$(]/],
      },
      {
        // `margin-block` gets the message of `margin`.
        message: (property) => negativeMessages[property.split("-")[0]] ?? colorMessage,
      },
    ],
  },
};
