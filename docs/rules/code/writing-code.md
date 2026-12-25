# Writing code

These rules apply to the code of every feature. For where code goes, see [Code structure](/docs/rules/code/code-structure.md). For the tests, see [Writing tests](/docs/rules/code/writing-tests.md).

## Documentation

- Give every public function a doc comment that says what it does and, when it isn't obvious, what it answers.
- Don't explain how the code, the language or a library works, or only repeat the name.
- Don't write a comment that describes a whole file, such as `//!` in Rust. It repeats what the functions already say, and it's easy to forget when the file changes. Document the functions instead.

## React

### Documentation

- Write doc comments with `/** */`. Public means every function that a file exports, including React components.

### Imports

- Import the app's own files with `@/`, which points to `src/`, even from the same folder. `bun run lint` checks it.

### Markup

- Don't use `<br>` to control how text looks, because it has no meaning of its own. Put separate ideas in separate elements, such as two `<p>`, and space them with CSS.
- When one text only needs to wrap at a certain place, keep it in one element and set its width in CSS. Don't split a sentence into several elements.
- Use `<br>` only when the line break is part of the content, as in a poem or a mailing address.

### Styles

- Write styles as CSS Modules, one file for each component.
- Write a color only where a CSS variable is defined. `bun run lint` fails anywhere else, and `bun run build` runs it first.
- In a CSS file, define all variables before the first style. `bun run lint` checks it.
- Define shared color variables in `src/styles/base.css`. Define the ones that only one component uses in that component's CSS file.
- When another page or feature needs the same look, such as a card, use the existing component, moved to `src/shared/` if another feature needs it. Don't copy its styles or colors.
- Define interaction states, such as hover, focus and pressed, in code. Penpot only shows components at rest.
- In interaction states, use colors already used in the Penpot file.

### Icons

- Take icons from `lucide-react` instead of drawing them.
- Give each icon the box, line thickness and color from Penpot.
- Use `nonScalingStroke`, so the line thickness stays the same at every size.

## Rust

### Documentation

- Write doc comments with `///`. Public means any `pub`, also `pub(crate)` and `pub(super)`, and the methods of a trait, documented where the trait is defined.

### Repositories and errors

- Give each repository a trait with only what the services use, so that a service's tests can use a fake one.
- A domain error only says what went wrong, such as `NoPermission`. It has no interface text.
- Write the title and the text that the user reads in the feature's `commands.rs`, through `ErrorMessage`. Rewording or translating a message then never touches the domain.
- Give every reason its own arm in the `match`, without `_`, so the compiler asks for a text when a reason is added.
