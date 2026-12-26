# Writing code

These rules apply to the code of every feature. For where code goes, see [Code structure](/docs/rules/code/code-structure.md). For the tests, see [Writing tests](/docs/rules/code/writing-tests.md).

## Documentation

- Give every public function a doc comment that says what it does and, when it isn't obvious, what it answers.
- Explain the parameters of every public function: what each one means and, when it's optional, what happens without it.
- Don't explain how the code, the language or a library works, or only repeat the name.
- Don't write a comment that describes a whole file, such as `//!` in Rust. It repeats what the functions already say, and it's easy to forget when the file changes. Document the functions instead.

## React

### Documentation

- Write doc comments with `/** */`. Public means every function that a file exports, including React components.
- Explain parameters with `@param`. For a component, put a comment on each prop in its `Props` type instead.

### Types

- Never use `any`. `bun run lint` checks it.
- Give an object its type where it's created, as in `const <name>: <Type> = {…}`, so a wrong field shows an error right there.

### Imports

- Import the app's own files with `@/`, which points to `src/`, even from the same folder. `bun run lint` checks it.

### Errors

- Log errors with `@tauri-apps/plugin-log`, which writes them to the app's log file. Never use `console`, which the released app doesn't show.

### Markup

- Don't use `<br>` to control how text looks, because it has no meaning of its own. Put separate ideas in separate elements, such as two `<p>`, and space them with CSS.
- When one text only needs to wrap at a certain place, keep it in one element and set its width in CSS. Don't split a sentence into several elements.
- Use `<br>` only when the line break is part of the content, as in a poem or a mailing address.

### Styles

- Write styles as CSS Modules, one file for each component.
- Write a color only where a CSS variable is defined. `bun run lint` fails anywhere else, and `bun run build` runs it first.
- In a CSS file, define all variables before the first style. `bun run lint` checks it.
- Define shared color variables in `src/styles/base.css`. Define the ones that only one component uses in that component's CSS file.
- When another page or feature needs the same look, use the existing component. Don't copy its styles or colors.
- Define interaction states, such as hover, focus and pressed, in code. Penpot only shows components at rest.
- In interaction states, use colors already used in the Penpot file.

### Icons

- Take icons from `lucide-react` instead of drawing them.
- Give each icon the box, line thickness and color from Penpot.
- Use `nonScalingStroke`, so the line thickness stays the same at every size.

## Rust

### Documentation

- Write doc comments with `///`. Public means any `pub`, also `pub(crate)` and `pub(super)`, and the methods of a trait, documented where the trait is defined.

### Order of a file

Write each file in this order:

1. Imports and constants
2. Traits, structs and enums
3. The `impl` of a struct or an enum
4. The `impl` of a trait
5. Public functions, which are any `pub`
6. Private functions
7. Tests

Inside an `impl`, public functions also come before the private ones.

### Calls

- When a call does something, such as saving or deleting, always prefer starting the line with it and handling its result after it, as in `<call>.unwrap_or_else(|error| <log>)`. Inside a condition, as in `if let Err(error) = <call>`, it's easy to miss.

### Repositories and errors

- Give each repository a trait with only what the services use, so that a service's tests can use a fake one.
- Answer everything a service needs to know in one repository call, instead of one call for each question. It's faster and takes less code.
- A domain error only says what went wrong. It has no interface text.
- Write the title and the text that the user reads in the feature's `commands/`, through `ErrorMessage`. Rewording or translating a message then never touches the domain.
- Give every reason its own text in the `match`, without `_`, so the compiler asks for one when a reason is added.