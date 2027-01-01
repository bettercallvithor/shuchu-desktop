# Code structure

These rules apply to every feature. For how to write the code, see [Writing code](/docs/rules/code/writing-code.md). For the tests, see [Writing tests](/docs/rules/code/writing-tests.md).

## Features and layers

Each feature has its own folder on each side. The one in React is the UI, and the one in Rust has the other layers:

| Layer or file | Its job |
| --- | --- |
| UI (React) | The interface |
| `commands/` | The entry point: receives React's calls, uses the services and opens the system's folder picker |
| `services/` | The steps and rules of each action |
| `repositories/` | The only place that reads or writes data |
| `contexts/` | What is in use while the app runs, such as the opened vault. Only the features that need it have one |
| `domains/` | The app's [terms](/CONCEPT.md#terms), as plain types |
| `dtos/` | What the feature gives to React or to other features. Only the features that need it have one |
| `mod.rs` | What other features and `lib.rs` may use |

## Boundaries

- Do everything that uses the system, such as files, folders and dialogs, in Rust. React only handles the interface. The one exception is the title bar, which uses Tauri's own functions to move, minimize, maximize and close the window.
- Calls go one way: UI, commands, services, repositories.
- Check in review the boundaries that no tool checks.

## React

### Files

```
src/features/<feature>/             # the UI layer
├── <MainComponent>.tsx             # the feature's main component
├── <MainComponent>.test.tsx
├── commands/
│   └── <command>.ts                # one file for each Rust command the feature calls
├── hooks/
│   └── use<Name>.ts                # one file for each hook
├── styles/
│   └── _<name>.scss                # Sass values and mixins that only this feature shares
├── pages/
│   └── <Page>/                     # one folder for each page
│       ├── <Page>.tsx
│       ├── <Page>.module.scss
│       └── <Page>.test.tsx
└── components/
    └── <Component>/                # one folder for each other component the feature uses
        ├── <Component>.tsx
        ├── <Component>.module.scss
        └── <Component>.test.tsx
```

### Boundaries

- `App` only starts the application, by showing the main component. The main component chooses the page and gives it what it needs. It isn't a page.
- `App` also shows the title bar over every page. A page leaves its height free at the top, unless its design starts beside the bar, and nothing clickable goes under it.
- Features don't import each other. A component says what it needs in its props, and `App` passes only what comes from another feature. `bun run lint` checks the imports.
- Keep state, and the functions that change it, in the component that needs them. When several components need the same state, keep it in the closest component above them all, and pass it down in props.
- Use React Context only when the same thing would pass through many components.
- Only `callCommand`, from `src/shared/commands/callCommand.ts`, uses `invoke`. The function of each command only adds the command's name and types.
- The IDs of a command's reasons are an enum in the file of the command's function, with the same names as in Rust. Never write them as texts where they're used.
- The code that calls a command checks `ok`, decides by the reason's ID and never by its text, and shows each failure with `showErrorDialog`, from `src/shared/commands/showErrorDialog.ts`, unless it asks the user what to do next. TypeScript can't check that a failure is shown, so review does.

### Components

- Give a part of a component its own component when it has its own logic, or when it's hard to test without everything around it, even if it's used only once.
- Leave a part that is only markup where it is.
- Use one component for parts of the same kind, such as the rows of a menu, so that adding one more needs no new styles.
- A component doesn't know who uses it. What changes from one use to another, such as a badge at the end of a row, comes from the parent.

### Shared files

- Put each shared component in its own folder, `src/shared/components/<Component>/`.
- Put the hooks and commands that several features use in `src/shared/hooks/` and `src/shared/commands/`.
- Put images in `src/assets/`, and shared styles in `src/styles/`.
- Put shared Sass values and mixins in a file that starts with `_`, the Sass convention for files that only other Sass files load. When only one feature uses them, put the file in the feature's `styles/` folder.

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
- Keep logic out of commands, because no test starts there. A command only opens a dialog, calls a service, or both, and gives back the answer.
- Make every command `async`, even a fast one. A normal command runs on the thread that draws the window, so the window freezes until it ends. How long that takes depends on the user's disk, and the compiler doesn't check it.
- When the next step depends on what the user chooses, React asks and then calls the command for that step. A service never shows a dialog.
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

- A command never shows a failure. React shows it with the `show_error_dialog` command, which is the same for every feature.
- React also asks yes or no questions, with the `show_yes_no_dialog` command. Only the folder picker stays in the feature's command.
- Every command gives an `Answer`, from `src-tauri/src/shared/answer.rs`: a value, or a reason with an ID for React and a text for the user.
- A service that a command uses gives a `Result` with its own typed error and logs the exact problem, unless React asks the user what to do next. The command converts it with `.into()`. A service that only other services use doesn't need to.
- The IDs are an enum without data, in the feature's `dtos/`. Write the ID and the text of each error together, in one `match` in `commands/`.
- React gets the IDs in camelCase. No tool checks that its enums match the ones in Rust, so review does.

### Shared files

- Put code in `src-tauri/src/shared/` only when several features use it. Everything else stays in its feature.
- Every command is in a `commands/` folder. Put one that several features use in `src-tauri/src/shared/commands/`.
