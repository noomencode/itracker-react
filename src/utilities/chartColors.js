//Colours for parts of a whole (allocation bars). Checked to be told apart,
//also with colour blindness, on the dark cards (surface #13253b).
//A group always gets the same colour, whatever its size.
export const SERIES_COLORS = [
  "#338ced", // blue
  "#e76624", // orange
  "#00a888", // aqua
  "#d28e05", // yellow
  "#e24d8b", // magenta
  "#0aac23", // green
  "#9887ef", // violet
];
//For "Not described" and "Other": context, not a series.
export const NEUTRAL_COLOR = "#6b7a8c";

//The descriptions holdings can have (see the asset form), with fixed colours.
const DESCRIPTION_COLORS = {
  Dividend: SERIES_COLORS[2],
  Index: SERIES_COLORS[0],
  Value: SERIES_COLORS[6],
  Speculation: SERIES_COLORS[3],
};
const NEUTRAL_NAMES = ["N/A", "Not described", "Other"];

//Colours for a set of group names. Descriptions keep their own colours; other
//names get colours in alphabetical order, so a group keeps its colour when
//the values change.
export const colorsFor = (names) => {
  const result = {};
  const rest = [];
  for (const name of names) {
    if (NEUTRAL_NAMES.includes(name)) result[name] = NEUTRAL_COLOR;
    else if (DESCRIPTION_COLORS[name] && names.every((n) => DESCRIPTION_COLORS[n] || NEUTRAL_NAMES.includes(n)))
      result[name] = DESCRIPTION_COLORS[name];
    else rest.push(name);
  }
  rest
    .sort((a, b) => a.localeCompare(b))
    .forEach((name, i) => {
      result[name] = SERIES_COLORS[i % SERIES_COLORS.length];
    });
  return result;
};
