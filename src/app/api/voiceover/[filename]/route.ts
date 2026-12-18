import { isVoiceoverFilename, voiceoverStore } from "@/lib/voiceover";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  if (!isVoiceoverFilename(filename)) return new Response(null, { status: 404 });

  const audio = await voiceoverStore().get(filename, { type: "stream" });
  if (!audio) return new Response(null, { status: 404 });

  return new Response(audio, {
    headers: { "Content-Type": "audio/wav", "Cache-Control": "private, max-age=3600" },
  });
}
