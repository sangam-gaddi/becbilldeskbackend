import type { Metadata } from "next";
import { Providers } from './providers';
import { Toaster } from 'sonner';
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
        <Providers>
          {children}
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
