import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CareerOS — one profile, every step of your career",
    template: "%s · CareerOS",
  },
  description:
    "CareerOS is the AI-powered career operating system for college students: discover your path, build a semester roadmap, learn, ship projects and land the right internship.",
  applicationName: "CareerOS",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#5a57d6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
