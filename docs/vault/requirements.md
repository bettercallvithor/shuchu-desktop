# Vaults

This is where the user opens their vaults and manages the ones on the list. It's the first thing they see when they start Shuchu. There are two start pages:

- The first launch page is for a user without vaults. It introduces the app, explains what a vault is and shows the two ways to start: creating a vault or opening one they already have.
- The "Your vaults" page is for a user who already opened a vault. Shuchu remembers their vaults, so they can open one without looking for its folder each time.

## Expectations

- Shuchu starts on the "Your vaults" page when it knows at least one vault, and on the first launch page when it knows none. The other page never appears first, not even for a moment.
- Both pages look the same without an internet connection, including their fonts.
- Each page is fully visible without scrolling at any window size the app allows. Only the list of vaults scrolls.
- The pages use the larger design when the window is at least 1280 wide and 832 tall, and the smaller one otherwise.
- The content stays centered when the window is larger than the design. The footer stays at the bottom of the window.
- The footer shows the version of the app that is running.
- Both cards of the first launch page react to the mouse in the same way.
- Everything the user can click also works with the keyboard, so they can search and open any vault without the mouse.
- A vault is on the list only once.
- Screen readers read the logo as "Shuchu" and skip the decorative images.

## Design

- First launch page, large window: [1 · First launch · no vaults yet · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=f6f3fe2a-e8d4-80e7-8009-21df0c6d0955)
- First launch page, small window: [1 · First launch · no vaults yet · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=74cbde9c-fdd9-8074-8009-237a4e9aa897)
- "Your vaults" page, large window: [1b · Launch · your vaults · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=679bce7c-613e-80a8-8009-260a043b76b5)
- "Your vaults" page, small window: [1b · Launch · your vaults · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=679bce7c-613e-80a8-8009-2606575fd7a2)
- "Your vaults" page with few vaults, large window: [1b · Launch · few vaults · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=40d570ce-b3d6-8059-8009-262c56e1585e)
- "Your vaults" page with few vaults, small window: [1b · Launch · few vaults · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=40d570ce-b3d6-8059-8009-262c5c112179)
- "Your vaults" page with one vault, large window: [1b · Launch · one vault · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=40d570ce-b3d6-8059-8009-262c5a63468a)
- "Your vaults" page with one vault, small window: [1b · Launch · one vault · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=40d570ce-b3d6-8059-8009-262c5db357a8)
- "Your vaults" page, search with no matches, large window: [1b · Launch · search with no matches · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=679bce7c-613e-80a8-8009-260669c116fd)
- "Your vaults" page, search with no matches, small window: [1b · Launch · search with no matches · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=679bce7c-613e-80a8-8009-26066ac40971)
- Opened vault, sidebar, large window: [2 · No courses yet · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=f6f3fe2a-e8d4-80e7-8009-21dc8e5433a0)
- Opened vault, sidebar, small window: [2 · No courses yet · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=74cbde9c-fdd9-8074-8009-2379a72ec6ba)

## First launch page

- When the page opens, the circle's ink draws smoothly over the dotted circle, clockwise from the top, in 2 seconds. The dotted circle, the words and the seals are there from the start.
- Resizing the window doesn't draw the ink again.
- With the system's Reduce Motion setting on, the circle is complete from the start, without animation.
- If the app's version can't be read, the footer says only "Free and open source".

## "Your vaults" page

- A vault's name is the name of its folder.
- A path inside the user's home folder starts with `~`, as in `~/Studies` on macOS and Linux and `~\Studies` on Windows.
- The date is "today", a day of this year, as in "Dec 9", or a day of an earlier year, as in "Dec 9, 2025". It uses the user's time zone.
- A vault whose folder no longer exists looks like any other. The user only finds out when they open it.

## Search the vaults

1. The user types part of a name or a path in the search field.
2. The page looks as if the vaults with that text, in their name or in their path as the page shows it, were the only ones on the list. If there are none, there is no list and no message.

- The last opened vault always shows, even when it doesn't match, and the number of vaults stays the same.
- Upper and lower case are the same. Accents don't matter, so "matematica" finds "Matemática", and "matemática" finds "Matematica".

## Open a vault from the list

1. The user clicks **Open** on the last opened vault, or any vault in the list. Until it opens or fails to open, other clicks do nothing.
2. The vault opens in the same way as a folder chosen in [Open a folder](#open-a-folder), without the folder picker. If its folder isn't set up as a vault anymore, Shuchu asks the same question.

## Remove a vault from the list

1. The user clicks the X of the last opened vault, or of any vault in the list. The vault doesn't open.
2. Shuchu asks for confirmation, in a message with the buttons **Yes** and **No**:
   - **Yes**: the vault leaves the list, and nothing in its folder changes.
   - **No**: the vault stays on the list, and the text in the search field stays the same. Closing the message does the same.

- When the user removes the last opened vault, the next most recently opened one takes its place.
- When the user removes the only vault, Shuchu shows the first launch page.
- When the user removes a vault during a search, the search field is cleared, and the page shows all the other vaults.
- When the user opens the folder of a removed vault again, it opens without a question and goes back to the top of the list.
- The X does nothing while a vault opens, and no vault opens while one is being removed.
- Screen readers say what the X does and the name of its vault.

## Create a new vault

1. The user clicks **Create a new vault**, on either page, and the system's folder picker opens. While it is open, clicking this button again, or one that opens a vault, does nothing.
2. The user chooses a folder, and it opens as a vault, without a question:
   - If it isn't a vault, empty or not, Shuchu first sets it up in the same way as after a **Yes** in [Open a folder](#open-a-folder).
   - If it is already a vault, nothing in it changes.

- Closing the picker, and what the user sees after the vault opens, are the same as in [Open a folder](#open-a-folder).
- When the folder can't be opened or set up, the user gets the messages in [Errors](#errors).

## Open a folder

1. The user clicks **Open an existing vault** on the first launch page, or **Open another folder…** on the "Your vaults" page, and the system's folder picker opens. Clicking again while the picker is open does nothing.
2. The user chooses a folder. If it is already set up as a vault, it opens without a question, and nothing in it changes.
3. If it isn't, a system message titled **Shuchu** says that the folder isn't a vault and asks whether to use it as one:
   - **Yes**: Shuchu sets the folder up by adding a small file, `vault.json`, that marks it as a vault. The user's other files stay the same.
   - **No**: nothing in the folder changes, and the user stays on the same page. Closing the message does the same.
4. The vault opens, as in [Opened vault](#opened-vault).

- If the user closes the picker without choosing a folder, they stay on the same page, with no message.

## Opened vault

An opened vault has a sidebar, which says which vault it is and that it has no courses yet. Next to it, the main area shows the ["No courses yet" page](/docs/course/requirements.md#no-courses-yet-page).

- The sidebar shows the vault's path in the same way as the ["Your vaults" page](#your-vaults-page), with `~` for the home folder.
- When the path doesn't fit, the part before the vault's name is cut, with "…" in place of what is missing, so the name still shows. Only a name that doesn't fit by itself is cut, at its end.
- Screen readers say the whole path, even when it's cut, and then the action, as in "~/Studies, go back to your vaults".
- **Calendar** isn't available yet, so it's only a text with a **SOON** badge. The keyboard skips it, and screen readers read it.
- The **+** next to **Courses**, which screen readers call "Create a course", and **Import course** do nothing yet.
- The sidebar looks the same in every window size, and **Import course** stays at the bottom of the window.

## Go back to "Your vaults"

1. In an opened vault, the user clicks the vault's path in the sidebar, or presses it with the keyboard.
2. The vault closes, and Shuchu shows the page it would start on, with the list as it is saved now. On the ["Your vaults" page](#your-vaults-page), the vault that the user just left is the last opened one.
3. The user can open a vault again, the same one or another.

- When the vault can't be closed, the user stays in it and gets the message in [Errors](#errors) for something unexpected.

## The list of vaults

- The vaults go from the most to the least recently opened. A vault that the user opens goes to the top, with the current date.
- A vault that was moved or renamed is still the same vault. When the user opens it from its new place, the list shows it with its new name and path.
- A copy of a vault counts as the same vault as the original. When the user opens the copy, it takes the place of the original on the list, and nothing in the original's folder changes. Opening the original again brings it back.

## Errors

- **The chosen folder can't be opened:** a system message titled **This folder can't be opened** gives one of these reasons:
  - "You don't have permission to read it."
  - "It can't be found. If it's on an external or network drive, check that the drive is connected."
  - "Its path has characters that Shuchu can't save. Rename the folder and try again.", when the folder's path isn't valid text. Shuchu doesn't ask whether to use the folder, and nothing in it changes.
  - "The vault is damaged.", when the content of the file that marks the folder as a vault isn't valid. Shuchu doesn't ask whether to use the folder, and nothing in it changes.
  - "This folder can't be used as a vault.", when Shuchu can't set the folder up, such as a read-only one. The user stays on the same page.
  - The system's own text, for anything else.
- **A vault on the list can't be opened:** the message gives the reason in the same way, with two buttons. It also has them when the user chose the vault's folder in the folder picker, but not when the folder can't be set up.
  - **Remove from list**: the vault leaves the list without another question, and nothing in its folder changes. If it was the only one, Shuchu shows the first launch page.
  - **Keep**: the vault stays on the list. Closing the message does the same.
- **The list of vaults can't be read**, when Shuchu starts or when the user goes back from a vault: Shuchu shows the first launch page and, on top of it, a system message titled **Your list of vaults can't be read**. It says "Your vaults and their files aren't affected. Open a vault from its folder to put it on the list again." Opening a vault puts it on the list again.
- **A vault can't be removed from the list:** a system message titled **This vault can't be removed from the list** says "Nothing in its folder changed. Try again." The vault stays on the list.
- **The list of vaults can't be saved when a vault opens:** there is no message, and the vault still opens. When the user goes back, the page shows the list as it was saved before, so a vault that was new to it isn't there. If the list is empty, the first launch page shows.
- **Something unexpected stops what the user asked for:** a system message titled **Something went wrong** says "Shuchu couldn't do this. Try again."
