# Designing in Penpot

These rules apply to every frame and component in the Penpot file, "Shuchu Desktop App".

## Pages of the file

| Penpot page | What it has |
| --- | --- |
| App | The frames of the app, and the components that only one page of the app uses, next to its frames |
| Shared components | The components that several pages of the app use, such as buttons, cards, icons etc. |

## Frames

- Draw every page of the app at 1280x832, the default window size, and at 960x632, the smallest one. Both sizes include the title bar.
- Name a frame `<number> · <page> · <state> · <size>`. For example, `1b · Launch · your vaults · 1280x832`.
- Give a state its own frame when it changes what the page shows, such as when the page is empty, is loading or has an error.
- Show only what the GitHub issue being worked on asks for. When the issue changes, change its frames too.
- While deciding on a design, make as many versions of a frame as needed to compare them. Before the implementation starts, keep only the chosen version, so that nobody builds the wrong one. Ask the user before deleting the others.
- Write each message so that it fits only the situation it's for. An empty list and a search with no results, for example, need different messages.
- Don't draw interaction states. They are defined in code, as [Writing code](/docs/rules/code/writing-code.md) says.

## Components

- When something appears in more than one frame, make it a component and use instances of it. Don't copy its shapes.
- Use the same component for every window size, and adjust the instance in the smaller frame.
- Don't split a component into smaller ones that nothing else uses. Keep those parts as plain layers inside it.
- Name a component for what it is, not for where it's used. For example, `Button`, not `Settings button`.

### Shared components

- Share a component when several pages of the app use it.
- Name it `Shared / <name>`, so that it goes in the "Shared" group. For example, `Shared / Button`.
- Give it neutral text, such as "Title" or "Description". Each frame sets its own text, icon and size on the instance.
- When a component starts to be shared, move it to the "Shared components" page, link the frames to it and delete the old one. The frames must look the same as before.
- Use the icons from [Lucide](https://lucide.dev).

### Variants

- Don't make a variant for a different text, icon or size.
- Make a variant only when the look or the content is different, such as a primary and a secondary style.
