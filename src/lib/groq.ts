import Groq from "groq-sdk";

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const MODELS = {
  text: "openai/gpt-oss-120b",
  tts: "canopylabs/orpheus-v1-english",
  whisper: "whisper-large-v3-turbo",
} as const;
