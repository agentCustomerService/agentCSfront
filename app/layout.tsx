import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { QueryClientProvider } from "@/providers/QueryClientProvider";
import { ToastProvider } from "@/context/ToastContext";
import SupportChatbot from "@/components/SupportChatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "talabat | Food Delivery, Grocery & Dine-in",
  description: "Experience premium food delivery, local grocery, and dine-in services with secure authentication.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-50">
        <QueryClientProvider>
          <AuthProvider>
            <ToastProvider>
              <CartProvider>
                {children}
                <SupportChatbot />
              </CartProvider>
            </ToastProvider>
          </AuthProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
