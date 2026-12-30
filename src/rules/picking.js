export function createBook(lines, chance) {
  return { lines, chance, said: new Set(), chosen: new Map(), last: new Map(), rounded: new Set() };
}

export function pickLine(book, when) {
  // Kept until said, so asking every frame neither uses up chance nor changes the answer.
  if (book.chosen.has(when)) return book.chosen.get(when);
  const kind = book.lines.filter((line) => line.when === when);
  if (kind.length === 0) return null;
  let unsaid = kind.filter((line) => !book.said.has(line));
  if (unsaid.length === 0) {
    for (const line of kind) book.said.delete(line);
    book.rounded.add(when);
    // A kind with one line has nothing else to offer, so it may follow itself.
    unsaid = kind.length > 1 ? kind.filter((line) => line !== book.last.get(when)) : kind;
  }
  const lead = book.rounded.has(when) ? undefined : unsaid.find((line) => line.first);
  const line = lead ?? unsaid[Math.floor(book.chance() * unsaid.length)];
  book.chosen.set(when, line);
  return line;
}

export function markSaid(book, line) {
  book.said.add(line);
  book.last.set(line.when, line);
  book.chosen.delete(line.when);
}
