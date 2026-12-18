import './globals.css';

export const metadata = {
  title: 'Kling 4.0 Flash – Text to Video',
  description: 'Generate short videos from text using Kling 4.0 Flash via Puter.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
