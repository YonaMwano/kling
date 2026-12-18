import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roblox Video Generator | AI Powered",
  description:
    "Turn any idea into a Roblox-style animated video with AI voice, captions and 3D blocky characters. 100% free.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-roblox-darker">
        {children}
      </body>
    </html>
  );
}
