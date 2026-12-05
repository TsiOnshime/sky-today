// Keyword danger check, run on the device before anything is sent. Mirrors backend/assist/danger.py.
// Pass in data/danger.json. Never log or store the text.
export function normalize(text, data) {
  const mapped = [...String(text).toLowerCase()].map((c) => data.normalize[c] ?? c).join('');
  return mapped.replace(/[^\p{L}\p{M}\p{N}']+/gu, ' ').trim();
}

export function isDanger(text, data) {
  const clean = normalize(text, data);
  const padded = ` ${clean} `;
  // Every language list is checked, whatever language is selected.
  return Object.values(data.languages).some(({ match, categories }) =>
    Object.values(categories).flat().some((term) => {
      const word = normalize(term, data);
      if (!word) return false;
      return match === 'word' ? padded.includes(` ${word} `) : clean.includes(word);
    }));
}
