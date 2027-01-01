/** The name of each pigment, in the order they are shown. Their colors are in `base.css`. */
export const pigmentNames = {
  indigo: "Indigo",
  persimmon: "Persimmon",
  matcha: "Matcha",
  yamabuki: "Yamabuki",
  wisteria: "Wisteria",
  mouseGrey: "Mouse grey",
};

export type Pigment = keyof typeof pigmentNames;

export const pigments = Object.keys(pigmentNames) as Pigment[];
