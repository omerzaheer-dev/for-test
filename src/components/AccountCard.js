import { EthereumIcon, PolygonIcon } from "@/assets/icons/icons";
import React from "react";
import { useAccount } from "@/context/Account";

const AccountCard = () => {
  const {
    currentAccount,
    currentNetwork,
    isWalletConnected,
    balance,
    loadingBalance,
  } = useAccount();
  const isConnected = isWalletConnected;
  const symbol = currentNetwork?.includes("Polygon") ? "POL" : "ETH";
  const formattedBalance =
    isConnected && !loadingBalance
      ? `${Number.parseFloat(balance || "0").toFixed(4)} ${symbol}`
      : loadingBalance
        ? "Loading..."
        : `0.0000 ${symbol}`;

  return (
    <div className="relative h-full">
      <div className="absolute -inset-3 rounded-[34px] bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.26),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.20),transparent_36%),radial-gradient(circle_at_center,rgba(255,255,255,0.06),transparent_55%)] blur-3xl" />
      <div className="relative overflow-hidden rounded-[30px] border border-emerald-300/18 bg-slate-950/80 p-4 shadow-[0_0_0_1px_rgba(110,231,183,0.10),0_22px_70px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:p-5 lg:p-6 h-full flex flex-col">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-emerald-200/80 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.10),transparent_42%)]" />

        <div className="relative flex flex-col flex-1">
          <div className="relative flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-400">
                Live network
              </p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center text-violet-300 sm:h-6 sm:w-6">
                  <EthereumIcon />
                </div>
                <p className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {currentNetwork || "No network connected"}
                </p>
              </div>
              <p className="mt-2 max-w-md text-xs leading-5 text-slate-400 sm:text-sm">
                High-contrast wallet state, transaction prompts, and success
                feedback presented in a premium card.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-300/30 bg-emerald-300/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 shadow-[0_0_30px_rgba(74,222,128,0.18)]">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(167,243,208,0.9)]" />
              {isConnected ? "Connected" : "Disconnected"}
            </div>
          </div>

          <div className="relative mt-4 grid flex-1 gap-3">
            <div className="rounded-[22px] border border-white/10 bg-white/6 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                    Connected address
                  </p>
                  <p className="mt-2 font-mono text-sm text-white sm:text-base">
                    {isConnected
                      ? `${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`
                      : "Not connected"}
                  </p>
                </div>
                <div className="rounded-full border border-emerald-300/15 bg-emerald-300/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-100">
                  {isConnected ? "Verified" : "Offline"}
                </div>
              </div>
            </div>

            <div className="rounded-[22px] border border-cyan-300/20 bg-[linear-gradient(135deg,rgba(34,211,238,0.16),rgba(15,23,42,0.88))] p-4 shadow-[0_0_0_1px_rgba(34,211,238,0.08),0_16px_48px_rgba(6,182,212,0.14)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-100/90">
                Transaction state
              </p>
              <div className="mt-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-base font-medium text-white sm:text-lg">
                    Confirm in wallet
                  </p>
                  <p className="mt-1 text-xs text-cyan-100/80 sm:text-sm">
                    Pending loader and minted success state will surface here.
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-200/25 bg-cyan-300/10 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.18)]">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(165,243,252,0.9)]" />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-sm text-slate-200 shadow-[0_10px_24px_rgba(0,0,0,0.14)]">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  Balance
                </span>
                <span className="mt-1.5 block text-base font-semibold text-white">
                  {formattedBalance}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-sm text-slate-200 shadow-[0_10px_24px_rgba(0,0,0,0.14)]">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  Chain
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-violet-300">
                    <div className="flex h-4 w-4 items-center justify-center">
                      <EthereumIcon />
                    </div>
                    <span className="text-sm font-semibold text-white">
                      Ethereum
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-fuchsia-300">
                    <div className="flex h-4 w-4 items-center justify-center">
                      <PolygonIcon />
                    </div>
                    <span className="text-sm font-semibold text-white">
                      Polygon
                    </span>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-sm text-slate-200 shadow-[0_10px_24px_rgba(0,0,0,0.14)]">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  Status
                </span>
                <span className="mt-1.5 block text-base font-semibold text-emerald-200">
                  Mint ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountCard;
