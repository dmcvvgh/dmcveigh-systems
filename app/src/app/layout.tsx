import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthGate from "@/components/AuthGate";
import { ThemeProvider, THEME_SCRIPT } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fitness and Calorie Tracker",
  description: "Log meals and workouts and stay on your weekly calorie budget.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved light/dark mode and accent colour before the first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AuthGate>{children}</AuthGate>
        </ThemeProvider>
        {/* Version label, on every page (signed in or not), so you can tell which deployment is live. */}
        <p className="pointer-events-none fixed right-3 bottom-[4.6rem] text-[10px] text-muted opacity-70">v1.1 · Lab 7</p>
      </body>
    </html>
  );
}
