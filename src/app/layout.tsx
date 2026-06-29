import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/docs/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SocialVibe AI Studio — AI Creative Operating System",
  description:
    "An AI Creative Operating System for short-form content. Model-agnostic, plugin-extensible. A coalition of AI agents analyzes, decides, and executes — you make the creative calls.",
  keywords: [
    "SocialVibe AI Studio",
    "AI Creative OS",
    "content creation",
    "video editing",
    "AI agents",
    "plugin architecture",
    "model-agnostic AI",
    "local AI",
  ],
  authors: [{ name: "SocialVibe AI Studio" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "SocialVibe AI Studio",
    description: "An AI Creative Operating System. Model-agnostic. Plugin-extensible.",
    siteName: "SocialVibe AI Studio",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
