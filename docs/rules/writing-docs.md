# Writing docs

These rules apply to every document in `docs/`.

## Writing

- Explain the feature and what is expected of it: what it is, why it exists, how it works for the user, and what must be true when it works. Someone who doesn't know the feature should understand it from the document alone.
- Use plain words and short sentences. Give each requirement its own bullet or step.
- Use the terms in [CONCEPT.md](/CONCEPT.md), always with the same meaning.
- Say what the user does and what they get. Leave out code, architecture and data structures.
- Write only about what exists in the app, or what the same change adds to it. Check the code before naming a feature, library or file. Leave out what is planned, what is missing and what the app used to do.
- In examples, use a placeholder, such as `<Component>`, instead of a name from the code. A real name goes out of date when the code changes.
- Write in the present tense.
- Say each thing once. If another document already covers it, link to it.
- Link to files in this repository with a path from its root, such as `/CONCEPT.md`, even in the same folder. Never use `../`.
- When behavior changes, rewrite the text that describes it. Don't add notes about the change.

## Designs

- Link to the Penpot frame of each page or state, using the frame's name as the link text.
- Say only what the Penpot frames can't show, such as what a button does, what changes after an action and where the data comes from. Don't list what is on the page.
- Leave colors, sizes and spacing to Penpot.

## Requirements files

Each `requirements.md` follows this structure. Leave out a section that has nothing in it.

```markdown
# <Feature name>

<Explain the feature: what it is, why it exists and where it fits in the app.>

## Expectations

- <What must be true for the user when the feature works.>

## Design

- <Page or state>: [<frame name>](<Penpot link>)

## <Page or action>

1. <What the user does.>
2. <What they get.>

## Errors

- **<What went wrong>:** <what the user sees>
```

- Use numbered steps for actions that happen in order, and bullets for everything else.
- Write interface text exactly as it appears, in bold for buttons and titles.
- Say what happens when the user cancels.
