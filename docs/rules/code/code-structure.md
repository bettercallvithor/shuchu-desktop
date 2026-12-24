# Code structure

These rules apply to every feature. For how to write the code, see [Writing code](/docs/rules/code/writing-code.md). For the tests, see [Writing tests](/docs/rules/code/writing-tests.md).

## Features and layers

Each feature has its own folder on each side, with these layers:

| Layer or file | Its job |
| --- | --- |
| UI (React) | The interface |
| `commands.rs` | The entry point: receives React's calls, uses the services and shows the system's dialogs and messages |
| `services.rs` | The steps of each action |
| `repositories.rs` | The only place that reads or writes data |
| `domain.rs` | The app's [terms](/CONCEPT.md#terms) and rules |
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
├── <Page>.module.css
├── <Page>.test.tsx
└── components/
    └── <Component>/                # one folder for each other component the feature uses
        ├── <Component>.tsx
        ├── <Component>.module.css
        └── <Component>.test.tsx
```

### Boundaries

- Features don't import each other. A component says what it needs in its props, and `App` passes it. `bun run lint` checks the imports.
- Use React Context only when the same thing would pass through many components.
- A command that returns data gives React the data, or `null` if the command failed.

### Shared files

- Put code in `src/shared/` only when several features use it. Everything else stays in its feature.
- Put images in `src/assets/`, and shared styles in `src/styles/`.

## Rust

### Files

```
src-tauri/src/features/<feature>/   # the other three layers
├── mod.rs
├── commands.rs
├── services.rs
├── domain.rs
├── repositories.rs
└── integration_tests.rs
```

### Boundaries

- Every layer of a feature may use its domain. The domain uses no other layer.
- Keep files out of `domain.rs`, so its rules can be tested without real folders or a window.
- Use Tauri only in `commands.rs`, `src-tauri/src/shared/` and `lib.rs`.
- Only `commands.rs` uses another feature, through its `mod.rs`, and passes the data to its own services. The compiler enforces the `mod.rs` part.
- A feature never gives its domain types to another feature. It offers a DTO instead: a plain struct with only the data the other feature needs, in its `dto.rs`, offered through `mod.rs`.
- Make domain types `pub(super)`, so the compiler refuses them outside the feature.
- Use between features goes one way. If a feature uses another, the other never uses it back.
- Use a trait between features only when a service has to call the other feature while it works.
- Use `lib.rs` only to put the app together.
- Keep each layer in one file until it grows enough to be a folder.

### Dialogs and errors

- Show errors with `or_show_error`, from `src-tauri/src/shared/errors.rs`. Commands never build a message box themselves.
- Make a command that uses a dialog `async`. A normal one freezes the window while the dialog is open, and the compiler doesn't check this.
- A command that returns data answers with an `Option`.

### Shared files

- Put code in `src-tauri/src/shared/` only when several features use it. Everything else stays in its feature.
