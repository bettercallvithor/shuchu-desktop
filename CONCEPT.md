# Concept

This file is the source of truth for what Shuchu is and how it should behave.

Shuchu (集中, "concentration") is a free, open-source desktop study app. Users organize courses, folders and lessons, take notes on a board for each lesson, and stamp the lesson when they have studied it.

The goal is calm focus and visible proof of the work: each studied lesson earns a seal with its date and adds ink to the course's circle, until the circle closes.

## Terms

Use these words the same way in code, interface text and planning documents.

- **Vault**: the folder the user chose for their studies.
- **Course**: holds folders and lessons, and has a **pigment**, which is its color.
- **Lesson**: has one **lesson board**, the canvas for its notes.
- **Seal**: a mark earned by studying: 済 for a lesson, 了 for a finished folder and 完 for a finished course.
- **Circle**: shows how much of a course is studied, counting lessons and not folders.

## Principles

- Everything works offline, with no account and no cloud. Don't load fonts or scripts from the network.
- The user owns their files: a vault is a normal folder, with one subfolder per course and one file per lesson, that they can back up, sync or open in any file manager.
- Seals and progress are worked out from each lesson's studied date and its place in the course, never stored separately.
- A seal stays until the user removes it. Never add points, streaks, countdowns or anything that expires.
- What isn't studied yet is shown quietly, with faint dotted lines and grey text, never as a warning.
- Everything the user can do works with the keyboard alone, and makes sense in a screen reader.
- When the system's Reduce Motion setting is on, seals and circles appear in place, without animation.
