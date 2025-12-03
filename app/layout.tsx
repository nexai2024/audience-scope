import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { ClerkProvider } from "@clerk/nextjs";
import ErrorBoundary from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AudienceScope - AI-Powered Community Discovery",
  description: "Generate user personas and discover online communities where users express needs for your product solutions",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClerkProvider dynamic>
          <ErrorBoundary onError={(error, errorInfo) => {
            // Log to monitoring service in production
            console.error('Root layout error:', error, errorInfo);
          }}>
            <ConvexClientProvider>
              {children}
            </ConvexClientProvider>
          </ErrorBoundary>
        </ClerkProvider>
      </body>
    </html>
  );
}
