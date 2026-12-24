import variablesFirst from "./stylelint.variables-first.js";

const message =
  "Use a color variable: a shared one from src/styles/base.css, or one defined in the component's CSS file";

/** @type {import("stylelint").Config} */
export default {
  // So a stylelint-disable comment can't skip the check.
  ignoreDisables: true,
  plugins: [variablesFirst],
  rules: {
    "shuchu/variables-first": true,
    "color-named": ["never", { ignoreProperties: [/^--/], message }],
    // Hex colors and color functions, in every property that isn't a variable.
    "declaration-property-value-disallowed-list": [
      {
        "/^(?!--)/": [
          /(^|[\s,(])(?<!url\()#[\da-f]{3,8}\b/i,
          /(^|[\s,(])(rgba?|hsla?|hwb|(ok)?lab|(ok)?lch|color|color-mix|contrast-color|light-dark|device-cmyk)\(/i,
        ],
      },
      { message },
    ],
  },
};
