import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { APP_VERSION } from "@/lib/version";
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
  title: { default: "Macro", template: "%s · Macro" },
  applicationName: "Macro",
  appleWebApp: { capable: true, title: "Macro", statusBarStyle: "black-translucent" },
  description: "Macro Motion. Log meals and workouts and stay on your weekly calorie budget.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
    { media: "(prefers-color-scheme: light)", color: "#f2f4f7" },
  ],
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
        <p className="pointer-events-none fixed right-3 bottom-[4.6rem] text-[10px] text-muted opacity-70">{APP_VERSION}</p>
      </body>
    </html>
  );
}
