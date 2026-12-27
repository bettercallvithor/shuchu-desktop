import stylelint from "stylelint";

const ruleName = "shuchu/variables-first";
const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (name) =>
    `Move "${name}" to the top of the file: define every variable before the first style, in blocks that come first`,
});

/** Reports each variable that is defined after a style, anywhere later in the same file. */
function rule(enabled) {
  return (root, result) => {
    if (!enabled) return;
    let styled = false;
    root.walkDecls((declaration) => {
      // What is inside @property describes a variable, and styles nothing.
      if (declaration.parent.type === "atrule" && declaration.parent.name === "property") return;
      // CSS variables start with "--", and Sass variables with "$".
      if (!/^(--|\$)/.test(declaration.prop)) styled = true;
      else if (styled) {
        stylelint.utils.report({
          ruleName,
          result,
          node: declaration,
          message: messages.rejected(declaration.prop),
        });
      }
    });
  };
}

rule.ruleName = ruleName;
rule.messages = messages;

export default stylelint.createPlugin(ruleName, rule);
