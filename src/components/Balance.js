"use client";
import React from "react";
import { useAccount } from "@/context/Account";

const Balance = () => {
  const { balance, loadingBalance, isWalletConnected, currentNetwork } =
    useAccount();

  const getNetworkSymbol = () => {
    if (currentNetwork?.includes("Ethereum")) return "ETH";
    if (currentNetwork?.includes("Polygon")) return "POL";
    return "ETH";
  };

  return (
    <div className="relative h-full">
      <div className="absolute -inset-3 rounded-[34px] bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.26),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.20),transparent_36%),radial-gradient(circle_at_center,rgba(255,255,255,0.06),transparent_55%)] blur-3xl" />
      <div className="relative overflow-hidden rounded-[30px] border border-emerald-300/18 bg-slate-950/80 p-4 shadow-[0_0_0_1px_rgba(110,231,183,0.10),0_22px_70px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:p-5 lg:p-6 h-full flex flex-col">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-emerald-200/80 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.10),transparent_42%)]" />

        <div className="relative flex flex-col flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200 shadow-[0_0_40px_rgba(34,211,238,0.08)]">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_0_5px_rgba(34,211,238,0.14)]" />
            Live Balance
          </div>

          <div className="mt-6 flex flex-col items-center justify-center flex-1">
            {!isWalletConnected ? (
              <div className="text-center">
                <p className="text-sm text-slate-400">
                  Connect your wallet to view balance
                </p>
              </div>
            ) : loadingBalance ? (
              <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-cyan-300 border-t-transparent" />
                <p className="mt-4 text-sm text-cyan-200">Loading balance...</p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-5xl font-bold text-white tracking-[-0.02em]">
                  {parseFloat(balance).toFixed(4)}
                </p>
                <p className="mt-2 text-lg text-cyan-300 font-semibold">
                  {getNetworkSymbol()}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-[22px] border border-white/10 bg-white/6 p-4">
            <p className="text-xs text-slate-400 uppercase tracking-[0.22em]">
              Network
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              {isWalletConnected ? currentNetwork : "Not connected"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Balance;
