import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ops Queue",
  description: "QuickOps request triage and assignment",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
