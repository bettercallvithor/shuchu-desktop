# Writing tests

These rules apply to the tests of every feature. For where code goes, see [Code structure](/docs/rules/code/code-structure.md). For how to write it, see [Writing code](/docs/rules/code/writing-code.md).

## All tests

- Don't check again what another test already checks.
- Never make anything public only for a test.
- Write fakes by hand. Don't add a mocking library.

## Unit tests

- Test one part of the code. Fake only what reaches the system. Everything else stays real.
- If a test needs many fakes, the code does too much. Split the code instead of adding another fake.

## Integration tests

- Run the real steps together.

## React

### Unit tests

- Fake only Rust's answers, with `mockIPC`. Child components stay real.
- Give every component except `App` its own test, next to it, about what the component does by itself.
- In a page's test, check only what the page puts together.

### Integration tests

- Write them in `src/App.integration.test.tsx`: show the whole `App` and use it as the user does, with clicks and the keyboard.
- Fake only Rust's answers, with `mockIPC`. All the features are real.
- Write one test for each path that crosses features, such as opening a vault, and check what the user sees at each step.
- Leave the details of a component or page to its unit test.

## Rust

### Unit tests

- Fake only the repositories.
- Write one fake for each repository, and use it in all the unit tests of that feature.
- Put rules in the domain when you can. They need no fakes.
- Write them in the file they test.

### Integration tests

- Only the place they work on can be fake, such as the folder.
- Write them in the feature's `integration_tests.rs`, which can use the private layers.
- When a test needs a folder, use a temporary one that the test deletes at the end, even when it fails.
