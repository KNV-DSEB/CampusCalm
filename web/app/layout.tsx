import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusCalm - Your Mental Health Companion",
  description: "Your 24/7 Mental Health Companion for University Life. Chat with Calm, track your mood, and connect with your community.",
  keywords: ["mental health", "student wellness", "mindfulness", "university", "stress relief"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{
        margin: 0,
        padding: 0,
        minHeight: '100vh',
        fontFamily: "'Be Vietnam Pro', -apple-system, sans-serif",
      }}>
        {children}
      </body>
    </html>
  );
}
