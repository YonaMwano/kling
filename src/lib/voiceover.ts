import { getStore } from "@netlify/blobs";

export const MAX_INLINE_AUDIO_BYTES = 3 * 1024 * 1024;

export function voiceoverStore() {
  return getStore({
    name: "voiceovers",
    consistency: "strong",
    fetch: (input, init) => fetch(input, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    }),
  });
}

export function isVoiceoverFilename(filename: string) {
  return /^speech-[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\.wav$/.test(filename);
}

export function splitNarration(text: string): string[] {
  const limit = 199;
  const chunks: string[] = [];
  let remaining = text.replace(/\s+/g, " ").trim();

  while (remaining.length > limit) {
    const window = remaining.slice(0, limit + 1);
    const sentenceEnd = [...window.matchAll(/[.!?](?= )/g)].at(-1);
    const breakAt = sentenceEnd && sentenceEnd.index >= limit / 2
      ? sentenceEnd.index + 1
      : window.lastIndexOf(" ");
    const chunk = remaining.slice(0, breakAt > 0 ? breakAt : limit)
      .replace(/[\uD800-\uDBFF]$/, "");
    chunks.push(chunk);
    remaining = remaining.slice(chunk.length).trimStart();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

function readWav(wav: Buffer) {
  if (wav.toString("ascii", 0, 4) !== "RIFF" || wav.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("Speech provider returned invalid WAV audio");
  }

  let format: Buffer | undefined;
  let samples: Buffer | undefined;
  for (let offset = 12; offset + 8 <= wav.length;) {
    const id = wav.toString("ascii", offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = id === "data" && size === 0xffffffff ? wav.length : start + size;
    if (end > wav.length) break;
    if (id === "fmt ") format = wav.subarray(start, end);
    if (id === "data") samples = wav.subarray(start, end);
    if (format && samples?.length) {
      const blockAlign = format.length >= 16 ? format.readUInt16LE(12) : 0;
      if (blockAlign && samples.length % blockAlign === 0) return { format, samples };
      break;
    }
    offset = end + ((end - start) % 2);
  }

  throw new Error("Speech provider returned incomplete WAV audio");
}

export function joinWav(parts: ArrayBuffer[]): ArrayBuffer {
  const [first, ...rest] = parts.map((part) => readWav(Buffer.from(part)));
  if (!first || rest.some(({ format }) => !format.equals(first.format))) {
    throw new Error("Speech provider returned incompatible WAV audio");
  }
  const formatSize = first.format.length + (first.format.length % 2);
  const samples = [first, ...rest].map((part) => part.samples);
  const sampleSize = samples.reduce((size, sample) => size + sample.length, 0);
  const audio = new ArrayBuffer(28 + formatSize + sampleSize + (sampleSize % 2));
  const wav = Buffer.from(audio);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(first.format.length, 16);
  first.format.copy(wav, 20);
  wav.write("data", 20 + formatSize);
  wav.writeUInt32LE(sampleSize, 24 + formatSize);

  let offset = 28 + formatSize;
  for (const sample of samples) offset += sample.copy(wav, offset);
  return audio;
}
