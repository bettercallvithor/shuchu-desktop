import stylelint from "stylelint";

const ruleName = "shuchu/no-color-arguments";
const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: "Pass a color variable to a mixin, not a color",
});

/** Reports each `@include` or `@mixin` that receives a color. */
function rule(enabled) {
  return async (root, result) => {
    if (!enabled) return;
    // The config's color rules only read declarations, so write what each mixin receives as one.
    const declarations = root.clone({ nodes: [] });
    root.walkAtRules(/^(include|mixin)$/, ({ params, source }) => {
      declarations.append({ prop: "$arguments", value: params, source });
    });
    for (const colorRule of ["color-named", "declaration-property-value-disallowed-list"]) {
      const ruleSettings = result.stylelint.config.rules[colorRule];
      await stylelint.utils.checkAgainstRule(
        { ruleName: colorRule, ruleSettings, root: declarations },
        ({ node }) => stylelint.utils.report({ ruleName, result, node, message: messages.rejected }),
      );
    }
  };
}

rule.ruleName = ruleName;
rule.messages = messages;

export default stylelint.createPlugin(ruleName, rule);
