import OpenAI from "openai";

export type AIConfig = {
  apiKey: string;
  baseURL?: string;
  textModel: string;
  ttsModel: string;
  ttsVoice: string;
  ttsFormat: "mp3" | "wav";
  ttsMaxCharacters: number;
};

export function getAIConfig(): AIConfig {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Clé IA manquante : OPENAI_API_KEY n’est pas configurée.");
  }

  const baseURL =
    process.env.OPENAI_BASE_URL ??
    (apiKey.startsWith("gsk_") ? "https://api.groq.com/openai/v1" : undefined);
  const isGroq = baseURL?.includes("groq.com") ?? false;
  const format = process.env.OPENAI_TTS_FORMAT?.toLowerCase();

  return {
    apiKey,
    baseURL,
    textModel:
      process.env.OPENAI_MODEL ?? (isGroq ? "openai/gpt-oss-20b" : "gpt-4o-mini"),
    ttsModel:
      process.env.OPENAI_TTS_MODEL ??
      (isGroq ? "canopylabs/orpheus-v1-english" : "gpt-4o-mini-tts"),
    ttsVoice: process.env.OPENAI_TTS_VOICE ?? (isGroq ? "troy" : "nova"),
    ttsFormat: format === "mp3" || format === "wav" ? format : isGroq ? "wav" : "mp3",
    ttsMaxCharacters: isGroq ? 180 : 3_500,
  };
}

export function createAIClient(config: AIConfig) {
  return new OpenAI({
    apiKey: config.apiKey,
    ...(config.baseURL ? { baseURL: config.baseURL } : {}),
  });
}
