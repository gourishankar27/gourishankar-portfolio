// Keep mathematical and language punctuation intact on every search surface.
export const technologyAliases: ReadonlyArray<readonly [RegExp, string]> = [
  [/\b(?:robot operating system(?:[\s-]*2)?|ros[\s-]*2)(?!\d)/g, "ros 2"],
  [/\b(?:cpp|c\s+plus\s+plus)\b/g, "c++"],
  [/\bmove[\s-]*it[\s-]*2\b/g, "moveit 2"],
  [/\ba[\s-]+star\b/g, "a*"],
];
export function normalizeTechnology(text: string) {
  return technologyAliases
    .reduce(
      (v, [pattern, canonical]) => v.replace(pattern, canonical),
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
    )
    .trim()
    .replace(/\s+/g, " ");
}
export function technologyMatch(value: string, query: string) {
  return normalizeTechnology(value).includes(normalizeTechnology(query));
}
