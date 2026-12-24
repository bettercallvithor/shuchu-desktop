# Launch

What the user sees when they start Shuchu. The first launch page introduces the app, explains what a vault is and shows the two ways to start: creating a vault or opening one they already have.

## Expectations

- Shuchu always starts on the first launch page.
- The page appears complete, with its fonts and images from the first moment.
- The page looks the same without an internet connection, including its fonts.
- The whole page is visible without scrolling at any window size the app allows.
- The page uses the larger design when the window is at least 1280 wide and 800 tall, and the smaller one otherwise.
- The content stays centered when the window is larger than the design. The footer stays at the bottom of the window.
- The footer shows the version of the app that is running.
- Both cards react to the mouse in the same way, and can be reached and pressed with the keyboard.
- Screen readers read the logo as "Shuchu" and skip the decorative images.

## Design

- First launch page, large window: [1 · First launch · no vaults yet · 1280x800](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=f6f3fe2a-e8d4-80e7-8009-21df0c6d0955)
- First launch page, small window: [1 · First launch · no vaults yet · 960x600](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=74cbde9c-fdd9-8074-8009-237a4e9aa897)

## First launch page

- The top has the logo, a **BETA** badge, the meaning of the name and a short introduction to the app.
- Two cards show the ways to start:
  - **Create a new vault**: "Choose an empty folder and Shuchu sets it up for you." Clicking it opens nothing, and the user stays on the page.
  - **Open an existing vault**: "Choose a folder you already use with Shuchu."
- A note below the cards explains that a vault is a normal folder that the user can back up, sync or open in any file manager.
- A circle with the words "YOUR COURSES" and "fill the circle", two seals and an empty place for the next one show how studying leaves visible proof of the work.
- When the page opens, the circle's ink draws smoothly over the dotted circle, clockwise from the top, in 2 seconds. The dotted circle, the words and the seals are there from the start.
- Resizing the window doesn't draw the ink again.
- With the system's Reduce Motion setting on, the circle is complete from the start, without animation.
- The footer says that Shuchu is free and open source, followed by the version, as in "Free and open source · v0.1.0 beta". If the version can't be read, it says only "Free and open source".

## Open an existing vault

1. The user clicks **Open an existing vault**, and the system's folder picker opens. Clicking the card again while the picker is open does nothing.
2. The user chooses a folder. Any folder can be opened, even one never used with Shuchu.
3. The vault opens on a temporary page that says "Coming soon". Opening it changes nothing in the folder.

- If the user closes the picker without choosing a folder, they stay on the first launch page, with no message.

## Errors

- **The chosen folder can't be read:** a system message titled **This folder can't be opened** gives one of these reasons:
  - "You don't have permission to read it."
  - "It can't be found. If it's on an external or network drive, check that the drive is connected."
  - The system's own text, for anything else.
