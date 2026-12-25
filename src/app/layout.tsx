import type { Metadata } from 'next';
import { JetBrains_Mono, Saira_Semi_Condensed } from 'next/font/google';
import './globals.css';

const ui = Saira_Semi_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ui',
});

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-console' });

export const metadata: Metadata = {
  title: 'CS2 Crosshair Generator',
  description: 'Create and customize your perfect CS2 crosshair',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${ui.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
