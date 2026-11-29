export function splitTextIntoChunks(text: string, chunkSize = 18_000, overlap = 600) {
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();

  if (!normalized) {
    return [];
  }

  if (normalized.length <= chunkSize) {
    return [normalized];
  }

  const chunks: string[] = [];
  const stepBack = Math.min(overlap, Math.floor(chunkSize / 4));
  let start = 0;

  while (start < normalized.length) {
    let end = Math.min(start + chunkSize, normalized.length);
    const minimumEnd = start + Math.floor(chunkSize / 2);

    if (end < normalized.length) {
      const paragraph = normalized.lastIndexOf("\n\n", end);
      const line = normalized.lastIndexOf("\n", end);
      const space = normalized.lastIndexOf(" ", end);

      if (paragraph > minimumEnd) {
        end = paragraph;
      } else if (line > minimumEnd) {
        end = line;
      } else if (space > minimumEnd) {
        end = space;
      }
    }

    const piece = normalized.slice(start, end).trim();
    if (piece) {
      chunks.push(piece);
    }

    if (end >= normalized.length) {
      break;
    }

    start = Math.max(end - stepBack, start + 1);
  }

  return chunks;
}
