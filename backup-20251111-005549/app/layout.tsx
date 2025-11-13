import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "College Fee Payment System",
  description: "BVV Sangha College - Secure Fee Payment Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
