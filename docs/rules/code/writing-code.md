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
- Give every control that only shows an icon a name for screen readers, with `aria-label`.

### Styles

- Write styles as CSS Modules in Sass, one file for each component.
- Join class names with `clsx`, not with template strings.
- Write a color only where a CSS variable is defined, never in a `$name`. `bun run lint` fails anywhere else, and `bun run build` runs it first.
- In each file, define all variables, `--name` and `$name`, before the first style. `bun run lint` checks it.
- A class whose other styles must come later in the file can still have its variables in a separate block at the top.
- Define shared color variables in `src/styles/base.css`. Define the ones that only one component uses in that component's file.
- When another page or feature needs the same look, use the existing component. Don't copy its styles or colors.
- Define interaction states, such as hover, focus and pressed, in code. Penpot only shows components at rest.
- In interaction states, use colors already used in the Penpot file.
- Give each class one block, with its styles, its large-window styles, its states and what changes inside a parent:

  ```scss
  @use "@/styles/window";

  .<class> {
    padding: <value>;

    @include window.large-window {
      padding: <large value>;
    }

    &:hover {
      background: var(--<color>);
    }

    .<parent> & {
      margin: <value>;
    }
  }
  ```

- Nest an element without a class in the class that contains it.
- Nest at most two levels inside a class, so selectors stay weak and don't copy the markup. Large-window blocks don't count. `bun run lint` checks it.
- Some styles only apply in large windows, whose size is in `src/styles/_window.scss`. Write them in `@include window.large-window { … }`, inside the class they change, not together at the end of the file.
- When a variant or a parent changes a property that the class changes in large windows, give it its own large-window value too. Otherwise, its normal value can win over the class's large-window one.
- Let the parent set the space between its children, and let the layout give them their width instead of calculating it.
- When a number depends on another, calculate it from a `$name`.
- Never use a negative margin, padding or position. Change the layout instead. `bun run lint` checks it.
- As a good practice, prefer multiples of 0.5 for sizes, spacing and positions in px, and round the values that come from Penpot. It isn't a strict rule. A value such as `10.2px` only says where a shape ended up there, and looks like a choice that nobody made. The step is 0.5 because half a pixel is exactly one pixel of a screen at 200% scaling, and a smaller step would still allow values that look random.
- Load shared Sass files with `@use` and `@/`.

### Icons

- Take icons from `lucide-react` instead of drawing them.
- Give each icon the box, line thickness and color from Penpot.
- Use `nonScalingStroke`, so the line thickness stays the same at every size.

## Rust

### Documentation

- Write doc comments with `///`. Public means any `pub`, also `pub(crate)` and `pub(super)`, and the methods of a trait, documented where the trait is defined.
- List the parameters under an `# Arguments` heading, one item for each except `self`:

  ```rust
  /// <What the function does.>
  ///
  /// # Arguments
  ///
  /// - `<name>`: <what it's for>. A long explanation continues on the next line,
  ///   indented by two spaces.
  ```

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
- Write the text of each reason in the feature's `commands/`, next to its ID, and the title and the buttons of the message in React. Rewording or translating a message then never touches the domain.
- Give every reason its own text in the `match`, without `_`, so the compiler asks for one when a reason is added.