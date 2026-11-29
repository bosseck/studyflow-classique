export async function readJson<T>(response: Response): Promise<T> {
  const raw = await response.text();

  if (!raw) {
    throw new Error(`Le serveur a renvoyé une réponse vide (${response.status}).`);
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    const preview = raw.replace(/\s+/g, " ").slice(0, 180);
    throw new Error(`Le serveur a renvoyé une réponse illisible (${response.status}) : ${preview}`);
  }
}
