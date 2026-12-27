# AGENTS.md

Shuchu is an offline desktop study app, built with Tauri 2 (Rust) and React 19 with TypeScript.

Read [CONCEPT.md](CONCEPT.md) before any change to behavior, interface text, design or saved files. It is the source of truth for what Shuchu is, its terms and its principles.

## Commands

Use Bun, not npm, pnpm or yarn. [README.md](README.md) lists the system prerequisites.

From the repository root:

```bash
bun install          # also needed in every new git worktree
bun run tauri dev    # run the desktop app
bun run lint         # check the colors, the imports and the types
bun run build        # lint, type-check and build the frontend
bun run test         # run the frontend tests
```

From `src-tauri/`:

```bash
cargo test --locked
cargo clippy --locked --all-targets -- -D warnings
cargo fmt --check
```

## Docs

Read each document when the table says, and follow it.

| Document | When to use it |
| --- | --- |
| [docs/rules/code/code-structure.md](docs/rules/code/code-structure.md) | Before writing or changing code, to know where it goes and what each layer may use |
| [docs/rules/code/writing-code.md](docs/rules/code/writing-code.md) | Before writing or changing code, to know how to write it |
| [docs/rules/code/writing-tests.md](docs/rules/code/writing-tests.md) | Before writing or changing a test |
| [docs/rules/designing-in-penpot.md](docs/rules/designing-in-penpot.md) | Before creating or changing anything in the Penpot file |
| [docs/rules/writing-docs.md](docs/rules/writing-docs.md) | Before writing or changing any document in `docs/` |
| `docs/<feature-name>/requirements.md` | Before working on that feature. It has all its requirements |
| `docs/<feature-name>/<name>.md` | For other documents that are only for that feature |
| `docs/<name>.md` | For global documents, which apply to every feature. Read them before working on any feature |

## Requirements and designs

- When developing, create the feature's requirements file, or update it if it exists, in the same change as the code. Add a new requirement to the file of the feature it belongs to, not to a file of its own.
- If something applies to every feature, put it in a global file instead of repeating it in each folder.
- GitHub issues only track the work. If an issue has requirements that aren't in the feature's requirements file yet, add them there first. From then on, the file is the source of truth.
- Every UI change needs a design in Penpot, **except interaction states**. Take visual values from it instead of inventing them. When a UI change has no design, ask the user for it before planning that part.
- When something is still to be decided, ask the user instead of choosing for them, and record the answer in the feature's requirements file.

## Code Review Rules

When reviewing a pull request, read [.agents/code-review.md](.agents/code-review.md) first and follow it.

## Git

- Name pull requests `#{Issue number}: {Issue title}`.
- Commit messages don't need to follow a convention.
- Commit `bun.lock` and `src-tauri/Cargo.lock` together with the dependency changes that caused them.
- In `openspec/`, only `config.yaml` is tracked. Don't force-add anything else there.
