// Each font is split into files by character, and only the files with these load.
// One letter is enough for the Latin text, which shares a file.
const characters = "A集中→";

const images = import.meta.glob<string>("@/assets/launch/*", {
  eager: true,
  query: "?url",
  import: "default",
});

const timeLimit = 1000;

function loadImage(url: string) {
  // Not `decode()`, which makes Chromium draw the seals slightly differently.
  return new Promise((resolve, reject) => {
    Object.assign(new Image(), { onload: resolve, onerror: reject, src: url });
  });
}

/**
 * Loads the fonts and images of the first launch page, so that it appears complete.
 * Ends after a second at most, even if something is missing.
 */
export async function preloadFirstLaunchPage() {
  const fonts = new Set([...document.fonts].map((font) => `${font.weight} 1em ${font.family}`));
  const loads = [
    ...[...fonts].map((font) => document.fonts.load(font, characters)),
    ...Object.values(images).map(loadImage),
  ];
  await Promise.race([
    Promise.allSettled(loads),
    new Promise((resolve) => setTimeout(resolve, timeLimit)),
  ]);
}
