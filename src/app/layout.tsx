import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Shortfundly OTT Audit Prototype",
  description:
    "Deployment-friendly OTT audit prototype for Shortfundly media catalog integration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.28),transparent_32%),radial-gradient(circle_at_top_right,rgba(253,224,71,0.18),transparent_28%),linear-gradient(180deg,#eef6ff_0%,#f8fafc_38%,#f4f7fb_100%)] text-slate-950">
        {children}
      </body>
    </html>
  );
}
