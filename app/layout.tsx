import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "@/styles/globals.css";
import ChatBot from "@/components/shared/ChatBot";

import { Rubik, DM_Sans, Playfair_Display } from 'next/font/google'

const rubik = Rubik({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-rubik',
  weight: ['300', '400', '500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dm-sans',
  weight: ['300', '400', '500', '600', '700'],
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
  preload: false,
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: {
    default: "Evenza — Event Management Platform",
    template: "%s | Evenza",
  },
  description:
    "Discover, create, and manage extraordinary events. Evenza is the all-in-one platform for organizers and attendees.",
  keywords: [
    "events",
    "event management",
    "tickets",
    "conferences",
    "meetups",
    "organizer",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#f97316",
          borderRadius: "1rem",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning className={`${rubik.variable} ${dmSans.variable} ${playfair.variable}`}>
        <body className={rubik.className}>{children}
          <ChatBot />
        </body>
      </html>
    </ClerkProvider>
  );
}