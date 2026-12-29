# Writing tests

These rules apply to the tests of every feature. For where code goes, see [Code structure](/docs/rules/code/code-structure.md). For how to write it, see [Writing code](/docs/rules/code/writing-code.md).

## All tests

- Don't check again what another test already checks.
- Don't check the log, neither that it was called nor what was logged. Check what the user sees or what the function gives back.
- Make something public for a test only when it makes both the code and the test clearer, such as giving a function with its own rules its own file.
- Write fakes by hand. Don't add a mocking library.
- When a test needs a folder, use a temporary one that is deleted at the end, even when the test fails.

## Unit tests

- Test one part of the code. Fake only what reaches the system or another feature. Everything else stays real.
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
- Write one test for each path that crosses features or pages, such as opening a vault, and check what the user sees at each step.
- Leave the details of a component or page to its unit test.

## Rust

### Names

- Name each test `<function>_when_<situation>_<what we expect>`, starting with the function it tests.
- Leave out `when_<situation>` when there is no special situation: `<function>_<what we expect>`.

### Unit tests

- In a service's test, fake only the repositories and the traits that reach another feature. The other services of the same feature stay real.
- Write one fake for each repository, in the repository layer, and use it in the tests of all the feature's services.
- Test every public function of a service or a repository in the file that has it, not through the code that uses it.
- Test a repository with real files.

### Integration tests

- Write one only for what a fake can't prove: that the real files are right and that the pieces work together. Everything else goes in a unit test.
- Test one situation in each test.
- Reach each situation through the app's real workflow. Do by hand only what happens outside Shuchu, such as renaming a folder.
- Don't put anything in a test that the app never uses, such as a file it doesn't read.
- Start at the service. A command needs the running app, which the tests don't have.
- Call the service through its module, `services::<function>`, so it's clear where the test starts. If a helper makes the call, name it `call_<function>`.
- Only the place they work on can be fake, such as the folder.
- Write them in the feature's `integration_tests.rs`, which can use the private layers.
- Put what the integration tests of every feature share in `src-tauri/src/features/test_app.rs`. Each feature adds its own steps to it from its `integration_tests.rs`.
- Add a step to it only when other features need it and it makes their setup faster, such as creating what they start from. A step that only one feature uses is a normal function in that feature's `integration_tests.rs`.
