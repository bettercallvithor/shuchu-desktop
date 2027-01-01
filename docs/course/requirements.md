# Courses

A course is one subject the user studies. They give it a name and a pigment, and its circle fills with ink as they study its lessons. [CONCEPT.md](/CONCEPT.md) explains courses, lessons, pigments and circles.

An [opened vault](/docs/vault/requirements.md#opened-vault) shows the "No courses yet" page next to its sidebar. It tells the user what a course needs, and has a form for its name and pigment. Next to the form, a preview shows how the course's circle will look.

## Expectations

- The page is fully visible without scrolling at any window size the app allows, and stays centered in its area.
- It uses the larger design when the window is at least 1280 wide and 832 tall, and the smaller one otherwise.
- The preview shows when the window is at least 1280 wide, whatever its height.
- Everything the user can click also works with the keyboard.

## Design

- "No courses yet" page, large window: [2 · No courses yet · 1280x832](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=f6f3fe2a-e8d4-80e7-8009-21dc8e5433a0)
- "No courses yet" page, small window: [2 · No courses yet · 960x632](https://design.penpot.app/?screen=workspace&team-id=6563c06e-a669-801f-8007-f9f0785ba60b&file-id=569269c4-3cd3-806d-8009-21a3afc294ff&page-id=569269c4-3cd3-806d-8009-21a3afc29500&board-id=74cbde9c-fdd9-8074-8009-2379a72ec6ba)

## "No courses yet" page

- The name starts empty, and the pigment starts as Indigo.
- The user chooses one of six pigments, with the mouse or the arrow keys. The name of the chosen one shows below them.
- Screen readers say the name of each pigment and whether it's selected.
- **Create course**, **Import course** and pressing Enter in the name do nothing yet. The name and the pigment stay as they are.
- Nothing is saved. When the user leaves the vault, the name and the pigment are lost.

### Preview

- It shows the course's name inside an empty circle in the chosen pigment, and changes as the user types or chooses.
- When the name is empty or has only spaces, it says "Your course".
- Only the first three lines of a long name show. A word that is too wide for one line continues on the next.
- Screen readers get the whole name, even when it's cut. They don't announce the changes while the user types, and they skip the circle.
