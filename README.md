# Shuchu

> **集中** · *shoo-choo* · concentration

Shuchu is a free, open-source study app. You organize your studies into **courses**, **folders** and **lessons**. Each lesson is a board where you take notes: handwriting, shapes, arrows, sticky notes and pasted images.

Everything is stored as plain files in a folder you choose, called a **vault**. There is no account and no cloud, and the app works offline.

## Stack

Shuchu is a desktop app built with:

- **[Tauri](https://tauri.app/)** as the desktop shell
- **[React](https://react.dev/)** with **TypeScript** for the interface

## Getting started

### Prerequisites

- [Rust](https://www.rust-lang.org/tools/install)
- [Bun](https://bun.sh/)
- Tauri's system libraries. On Ubuntu (including WSL), install them once:

  ```bash
  sudo apt update
  sudo apt install -y libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
  ```

  For other systems, see [Tauri's prerequisites](https://tauri.app/start/prerequisites/).

### Run the app

```bash
bun install
bun run tauri dev
```

The first run compiles the Rust side, so it takes a few minutes.

## Canvas

The lesson board uses **[Quickdraw](https://github.com/quickdrawjs/quickdraw)**, an open-source infinite-canvas whiteboard SDK. The board sits on the right side of the screen.

## Design

[Shuchu on Figma](https://www.figma.com/design/dEYsdpYnZbmcKp1AtCgZpN/Shuchu?node-id=0-1)
