# AGENTS.md

Shuchu is an offline desktop study app, built with Tauri 2 (Rust) and React 19 with TypeScript.

Read [CONCEPT.md](CONCEPT.md) before any change to behavior, interface text, design or saved files. It is the source of truth for what Shuchu is, its terms and its principles.

## Commands

Use Bun, not npm, pnpm or yarn. [README.md](README.md) lists the system prerequisites.

From the repository root:

```bash
bun install          # also needed in every new git worktree
bun run tauri dev    # run the desktop app
bun run build        # type-check and build the frontend
```

From `src-tauri/`:

```bash
cargo test --locked
cargo clippy --locked --all-targets
cargo fmt --check
```

## Docs structure

```
docs/
├── <name>.md              # global: applies to every feature
├── rules/                 # how to write the documents
│   └── writing-docs.md
└── <feature-name>/
    ├── requirements.md    # all the requirements of this feature
    └── <name>.md          # only for this feature
```

- Read the global files before working on any feature.
- Read [docs/rules/writing-docs.md](docs/rules/writing-docs.md) before writing or changing any document in `docs/`, and follow it.

## Requirements and designs

- When developing, create the feature's requirements file, or update it if it exists, in the same change as the code. Add a new requirement to the file of the feature it belongs to, not to a file of its own.
- If something applies to every feature, put it in a global file instead of repeating it in each folder.
- GitHub issues only track the work. If an issue has requirements that aren't in the feature's requirements file yet, add them there first. From then on, the file is the source of truth.
- Every UI change needs a design in Penpot. Take visual values from it instead of inventing them. When a UI change has no design, ask the user for it before planning that part.
- When something is still to be decided, ask the user instead of choosing for them, and record the answer in the feature's requirements file.

## Git

- Name pull requests `#{Issue number}: {Issue title}`.
- Commit messages don't need to follow a convention.
- Commit `bun.lock` and `src-tauri/Cargo.lock` together with the dependency changes that caused them.
- In `openspec/`, only `config.yaml` is tracked. Don't force-add anything else there.
