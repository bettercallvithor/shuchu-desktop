# Code review

How to review a pull request in this repository. The goal is to find the problems that would hurt a user or slowly break the structure of the code, and that no tool finds. A review with no findings is a good result.

## Before reviewing

1. Read the issue whose number is in the pull request's title, with its whole discussion. Find out what it asks for, what should change and what was decided along the way. A later comment can change what the issue first said.
2. Read the comments on the pull request, if there are any, for decisions made after the issue.
3. Find out what changed from the code itself. Read the code around it too, not only the changed lines. Many problems are in how the new code and the old code work together.

If there is no issue, or you can't open it, say so in the summary and review against the requirements files.

In this guide, the requirements files are all the documents in `docs/` outside `docs/rules/`. The ones directly in `docs/`, such as `docs/window.md`, apply to every feature.

## What to look for

### The user's files

A vault is the user's own folder, so losing or changing their files is the worst thing Shuchu can do.

- Shuchu only creates, changes or deletes what the requirements say. The user's other files stay as they were, also when an action fails or is canceled.
- Saving a file, new or existing, is safe if the app stops halfway: the content goes to a temporary file first, which then gets the final name.
- A file that can't be read or is damaged is never treated as missing or empty, and then overwritten, unless the requirements say so.
- A change in the format of a saved file still reads the files that Shuchu already saved, unless the issue or a discussion says that it doesn't have to.
- Paths work with spaces, accents, `\` and `/`, and with a folder that was moved, renamed or is on a disconnected drive.
- A name that the user types or imports, and that becomes a file or a folder, never writes outside its place or over something else. It works on all three systems, as with `TCP/IP`, `..`, `CON`, or `Math` next to `math`.

### The behavior

- The change does everything that the issue asks for, and nothing that it doesn't ask for, unless the discussion explains why.
- Everything else works as the requirements files say, including what happens when the user cancels and each case under "Errors".
- The issue and its discussion decide what this pull request changes, and the requirements files decide everything else. If the updated file still says something different from the issue, and no discussion explains it, ask which one is right.
- The principles in [CONCEPT.md](/CONCEPT.md) stay true.

### React and Rust together

The compilers don't check that the two sides match, so compare both.

- The command's name, its parameters and the fields of its answer are the same on both sides, including `camelCase` in React and which values can be missing.
- A new command is registered in `lib.rs`, and a new plugin used by React has its permission in `src-tauri/capabilities/`. Permissions are only the ones needed.
- React handles a call that fails, and a second click while a call is running does no harm.
- A value that both sides have, such as the page's color or the window's sizes, changes in all its places.

### The rules

Check the change against the documents in `docs/rules/` for what it touches. Look first at the boundaries in [Code structure](/docs/rules/code/code-structure.md), which also says which ones a tool already checks.

### The documents

Review the documents and the code comments that change as carefully as the code.

- Each piece of text is where the person who needs it will look. What the user gets goes in the requirements files, a rule for all the code goes in `docs/rules/`, and what only explains one piece of code goes in a comment next to it. When it's in the wrong place, say where it should go.
- It's true for the code as it is after this change, and doesn't repeat or contradict another document.
- It follows [Writing docs](/docs/rules/writing-docs.md), or the "Documentation" sections of [Writing code](/docs/rules/code/writing-code.md) when it's a comment.

### Each system

Shuchu runs on Windows, macOS and Linux, but CI only runs on Linux. Read code that is only for Windows or macOS with more care, such as what is under `#[cfg(windows)]`, because CI doesn't even compile it. The same goes for CSS and web features that one system's web view may not have.

### Tests

- New behavior has a test that would fail without it.
- A test checks what the user or the caller gets, not how the code does it.
- Before asking for a test, check that the rules don't leave it out on purpose. [Writing tests](/docs/rules/code/writing-tests.md) says what each kind of test is for.
- Don't ask for a test of what only shows in the real window, such as the window's shadow or how a style looks.

## What to leave out

- What CI checks: formatting, types, Clippy, the build, the tests and `bun run lint`. Code that CI doesn't compile is the exception, as [Each system](#each-system) says.
- Personal taste, such as another name or another way to write the same thing, when no rule asks for it.
- Problems that were already there, unless the change makes them worse.
- What the issue, the discussions or the requirements files say was decided, or was left for later.
- Visual values, such as sizes and colors. Don't guess whether they match the design.

If a rule itself seems wrong, say so once in the summary. Don't report the code that follows it.

## Priorities

| Priority | When to use it |
| --- | --- |
| P0 | The user loses files or data, Shuchu changes files that it shouldn't, the app doesn't start, or there is a serious security problem |
| P1 | Something that the issue asks for is missing, or doesn't work as the requirements files or CONCEPT.md say, an error is hidden or handled in the wrong way, a boundary of Code structure is broken, or new behavior has no test or no requirements |
| P2 | Any other real problem, or another rule in `docs/rules/` that isn't followed and that no tool reports |

Report all three.

## How to write a comment

Before writing it, follow the calls in the code until you are sure. Leave the comment out if you can't show how the problem happens.

Write it like a quick message to a teammate: short, informal and direct. Someone who reads only the comment should know what is wrong and what to change.

- Start with the problem and when it happens, then say what to change. Two or three short sentences are usually enough.
- When the problem is clear, request the change, as in "Keep it open and show the error". Ask a question only when the answer decides whether it's a problem, such as when the issue doesn't say what should happen.
- Name the exact thing, such as the function, the file or the button. Don't write "this may cause issues".
- Write one comment for each problem, on the line that causes it. If it repeats, list the other places in the same comment.
- When it breaks a rule or a requirement, link to it instead of explaining it.
- Leave out headings, praise, summaries of the code and how you found the problem.

For example:

> If saving fails here, we still close the editor, so the user loses the note without knowing. Keep it open and show the error.

Not:

> This implementation does not appear to adequately handle the scenario in which the save operation is unsuccessful. This could potentially lead to an inconsistent state. Consider improving the error handling to make it more robust.
