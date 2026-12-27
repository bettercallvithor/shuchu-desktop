# Code structure

These rules apply to every feature. For how to write the code, see [Writing code](/docs/rules/code/writing-code.md). For the tests, see [Writing tests](/docs/rules/code/writing-tests.md).

## Features and layers

Each feature has its own folder on each side, with these layers:

| Layer or file | Its job |
| --- | --- |
| UI (React) | The interface |
| `commands/` | The entry point: receives React's calls, uses the services and shows the system's dialogs and messages |
| `services/` | The steps and rules of each action |
| `repositories/` | The only place that reads or writes data |
| `contexts/` | What is in use while the app runs, such as the opened vault. Only the features that need it have one |
| `domains/` | The app's [terms](/CONCEPT.md#terms), as plain types |
| `dtos/` | What the feature gives to React or to other features. Only the features that need it have one |
| `mod.rs` | What other features and `lib.rs` may use |

## Boundaries

- Do everything that uses the system, such as files, folders and dialogs, in Rust. React only handles the interface.
- Calls go one way: UI, commands, services, repositories.
- Check in review the boundaries that no tool checks.

## React

### Files

```
src/features/<feature>/             # the UI layer
├── <Page>.tsx                      # the feature's main component
├── <Page>.module.scss
├── <Page>.test.tsx
└── components/
    └── <Component>/                # one folder for each other component the feature uses
        ├── <Component>.tsx
        ├── <Component>.module.scss
        └── <Component>.test.tsx
```

### Boundaries

- Features don't import each other. A component says what it needs in its props, and `App` passes it. `bun run lint` checks the imports.
- Use React Context only when the same thing would pass through many components.
- When a command gives `null`, it failed.

### Shared files

- Put each shared component in its own folder, `src/shared/components/<Component>/`.
- Put images in `src/assets/`, and shared styles in `src/styles/`.
- Put shared Sass values and mixins in a file that starts with `_`, the Sass convention for files that only other Sass files load. When only one feature uses them, put the file in the feature's folder.

## Rust

### Files

```
src-tauri/src/features/
├── test_app.rs                 # shared by the integration tests
└── <feature>/
    ├── mod.rs
    ├── <layer>/                # one folder for each layer the feature needs
    │   ├── mod.rs              # what the other layers may use from this one
    │   └── <subject>.rs        # one file for each subject
    └── integration_tests.rs
```

A **subject** is one thing that the feature works with, such as a course or the list of courses. Each layer has one file for each subject it uses, with the same name in every layer: `commands/<subject>.rs`, `services/<subject>.rs`, `repositories/<subject>.rs`. This way, everything about a subject is easy to find.

### Boundaries

- Use Tauri only in `commands/`, `src-tauri/src/shared/` and `lib.rs`. A repository may also use it, but only to find the app's own folders.
- Keep logic out of commands, because no test starts there. A command only shows dialogs, calls a service and gives back its answer.
- When the next step depends on what the user chooses in a dialog, pass the dialog to the service as a function. The service decides when to show it and what to do with the answer.
- Only `commands/` uses another feature, through its `mod.rs`, and passes the data to its own services. The compiler enforces the `mod.rs` part.
- A feature never gives its domain types to another feature or to React. It offers a DTO instead: a plain struct with only the data the other side needs, in its `dtos/`. Other features get it through `mod.rs`.
- Use between features goes one way. If a feature uses another, the other never uses it back.
- Use a trait between features only when a service has to call the other feature while it works.
- Use `lib.rs` only to put the app together.

### Domains

- The domain says what things are, using the app's terms. What happens to them goes in the services.
- It only has plain types, without logic, so it needs no tests.
- A type may say how it's written as text, but only a repository reads or writes it.
- Every layer of a feature may use its domain. The domain uses no other layer.
- Offer domain types only to the feature, with `pub(super)`, so the compiler refuses them outside it.

### Repositories

- Only a repository knows where the data is and how it's kept, such as the name of a file or the order of a list.
- It offers what the services need, such as reading, adding and deleting.
- A service gets data and does its logic with it. It never changes the saved structure itself and hands it back to be saved.
- A repository has no app logic. When a call fails, it gives back the error, and the service decides what to do next.
- It keeps nothing in memory between calls. What is in use while the app runs goes in `contexts/`, and only services change it.

### Dialogs and errors

- Show errors with `or_show_error`, or with `show_error_with_buttons` when the user has a choice, both from `src-tauri/src/shared/errors.rs`. Commands never build an error message box themselves.
- Make a command that uses a dialog `async`. A normal one freezes the window while the dialog is open, and the compiler doesn't check this.
- Answer with an `Option` only when React needs to know that the command failed. Otherwise, log the error and give an empty answer, such as an empty list.

### Shared files

- Put code in `src-tauri/src/shared/` only when several features use it. Everything else stays in its feature.
