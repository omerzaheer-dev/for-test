import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navvbar from "@/components/Navvbar";
import { VotingProvider } from "@/context/Account";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Chain Vault",
  description:
    "A polished blockchain interface for wallet and transaction state.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,#020617_0%,#0f172a_100%)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/10" />
          <div className="pointer-events-none absolute -top-24 right-[-8rem] h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="pointer-events-none absolute left-[-10rem] top-44 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-4 pt-0 sm:px-6 lg:px-8">
            <VotingProvider>
              <Navvbar />
              <main className="flex-1">{children}</main>
            </VotingProvider>
          </div>
        </div>
      </body>
    </html>
  );
}
