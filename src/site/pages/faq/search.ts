/** Lower case and without accents, so "beeindigen" finds "beëindigen" and "Agenda" finds "agenda". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Every word of the search has to be in the question or the answer, in any order. */
export function matches(query: string, ...texts: string[]): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const haystack = normalize(texts.join(" "));
  return words.every((word) => haystack.includes(word));
}
