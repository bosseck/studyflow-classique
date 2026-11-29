export function splitIntoSpeechChunks(text: string, maxCharacters = 180) {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let current = "";

  for (let sentence of sentences) {
    while (sentence.length > maxCharacters) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const cut = sentence.lastIndexOf(" ", maxCharacters);
      const boundary = cut > 0 ? cut : maxCharacters;
      chunks.push(sentence.slice(0, boundary).trim());
      sentence = sentence.slice(boundary).trim();
    }
    const next = current ? `${current} ${sentence}` : sentence;
    if (next.length > maxCharacters && current) {
      chunks.push(current);
      current = sentence;
    } else {
      current = next;
    }
  }

  if (current) {
    chunks.push(current);
  }
  return chunks;
}
