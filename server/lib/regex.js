// escape user input so it is matched literally inside a RegExp
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Matches a name as one whole entry of an artist list like "Pritam, Harshdeep, Arijit Singh"
// (separators: comma, &, "and", "feat."/"ft."), case-insensitive.
// "Arijit Singh" matches "Arijit Singh, Nikhita Gandhi" but not "Arijit Singhania".
export const artistEntryPattern = (name) => {
  const sep = String.raw`\s*(?:,|&|\band\b|\bfeat\.?|\bft\.?)\s*`;
  return new RegExp(`(?:^|${sep})${escapeRegex(name.trim())}(?:${sep}|$)`, "i");
};
