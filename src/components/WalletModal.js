"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { EthereumIcon, PolygonIcon } from "@/assets/icons/icons";
import { useAccount } from "@/context/Account";

export default function WalletModal({ open, onClose }) {
  const [visible, setVisible] = useState(false);
  const { connectEthereumWallet, connectPolygonWallet } = useAccount();

  useEffect(() => {
    if (!open) return;
    // trigger enter animation
    const t = setTimeout(() => setVisible(true), 10);
    const onKey = (e) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  function handleClose() {
    setVisible(false);
    setTimeout(() => onClose?.(), 220);
  }

  function handleSelect(chain) {
    if (chain === "ethereum") {
      connectEthereumWallet();
    } else if (chain === "polygon") {
      connectPolygonWallet();
    }
    setVisible(false);
    setTimeout(() => onClose?.(), 220);
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <div
        className={`absolute inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      <div
        className={`relative z-50 w-full max-w-lg transform rounded-3xl border border-white/8 bg-linear-to-br from-slate-900/95 to-slate-800/90 p-6 shadow-2xl transition-all duration-220 ease-out motion-reduce:transition-none ${
          visible
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-2"
        }`}
      >
        <div className="absolute -inset-0.5 rounded-3xl bg-linear-to-tr from-emerald-400/10 via-cyan-300/6 to-transparent blur-lg opacity-60 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Connect Wallet
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Choose a provider or network
              </p>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close"
              className="rounded-full bg-white/6 px-2 py-1 text-sm text-slate-200 hover:bg-white/8"
            >
              ✕
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => handleSelect("ethereum")}
              className="flex items-center gap-3 rounded-xl border border-white/6 bg-linear-to-br from-violet-900/30 to-violet-800/20 px-4 py-3 text-left shadow-lg transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-300/10 text-violet-300">
                <EthereumIcon />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">
                  MetaMask / Ethereum
                </div>
                <div className="text-xs text-slate-400">
                  Connect with MetaMask
                </div>
              </div>
            </button>

            <button
              onClick={() => handleSelect("polygon")}
              className="flex items-center gap-3 rounded-xl border border-white/6 bg-linear-to-br from-fuchsia-900/30 to-fuchsia-800/20 px-4 py-3 text-left shadow-lg transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-fuchsia-300/10 text-fuchsia-300">
                <PolygonIcon />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Polygon</div>
                <div className="text-xs text-slate-400">
                  Switch to Polygon / MetaMask
                </div>
              </div>
            </button>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={handleClose}
              className="rounded-full px-3 py-1.5 text-sm text-slate-300 hover:bg-white/4"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
