import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// 1. Import MantineProvider and CSS
import '@mantine/core/styles.css';
import { MantineProvider, ColorSchemeScript } from '@mantine/core';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Questionnaire Admin", // Updated title
  description: "Manage questionnaires and questions",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* 2. Add ColorSchemeScript */}
        <ColorSchemeScript />
      </head>
      <body className={inter.className}>
        {/* 3. Wrap children with MantineProvider */}
        <MantineProvider defaultColorScheme="auto">{children}</MantineProvider>
      </body>
    </html>
  );
}
