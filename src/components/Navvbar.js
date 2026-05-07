"use client";
import React, { useState } from "react";
import Link from "next/link";
const navItems = [
  { label: "Overview", href: "#overview" },
  { label: "Wallet", href: "#wallet" },
  { label: "Transactions", href: "#transactions" },
];
import { useAccount } from "@/context/Account";
import WalletModal from "@/components/WalletModal";

export default function Navvbar() {
  const [showModal, setShowModal] = useState(false);
  const { currentAccount, isWalletConnected } = useAccount();
  return (
    <header className="sticky top-0 z-20 pt-0">
      <nav className="flex items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-slate-950/75 px-4 py-3 shadow-[0_16px_50px_rgba(0,0,0,0.28)] backdrop-blur-2xl sm:px-5">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-emerald-300 via-emerald-400 to-cyan-300 text-sm font-semibold text-slate-950 shadow-[0_10px_24px_rgba(16,185,129,0.22)] transition-transform duration-200 group-hover:-translate-y-0.5">
            C
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-wide text-white sm:text-base">
              Chain Vault
            </span>
            <span className="block text-[11px] text-slate-400 sm:text-xs">
              Clean wallet flow UI
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/6 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-200 sm:block">
            Wallet sync ready
          </div>
          <button
            onClick={() => setShowModal(true)}
            type="button"
            className="rounded-full bg-linear-to-r from-white to-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-200 hover:to-cyan-100"
          >
            {isWalletConnected && currentAccount
              ? `${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`
              : "Connect Wallet"}
          </button>
          <WalletModal open={showModal} onClose={() => setShowModal(false)} />
        </div>
      </nav>
    </header>
  );
}
