import type { Metadata } from "next";
import { Manrope, Syne } from "next/font/google";
import type { ReactElement, ReactNode } from "react";
import { uiCopy } from "@/src/ui/copy";
import "./globals.css";

const displayFont = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "700", "800"],
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: uiCopy.metadataTitle,
  description: uiCopy.metadataDescription,
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

const RootLayout = ({ children }: RootLayoutProps): ReactElement => (
  <html lang="en">
    <body className={`${displayFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      {children}
    </body>
  </html>
);

export default RootLayout;
