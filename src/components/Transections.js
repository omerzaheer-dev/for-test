"use client";
import React from "react";
import { useAccount } from "@/context/Account";

const shortHash = (value) =>
  value ? `${value.slice(0, 10)}...${value.slice(-8)}` : "N/A";

function TransactionsList({ transactions, loading, fetchError }) {
  return (
    <div className="relative h-full">
      <div className="absolute -inset-3 rounded-[34px] bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.26),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.20),transparent_36%),radial-gradient(circle_at_center,rgba(255,255,255,0.06),transparent_55%)] blur-3xl" />
      <div className="relative h-full overflow-hidden rounded-[30px] border border-emerald-300/18 bg-slate-950/80 p-4 shadow-[0_0_0_1px_rgba(110,231,183,0.10),0_22px_70px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:p-5 lg:p-6 flex flex-col">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-emerald-200/80 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.10),transparent_42%)]" />

        <div className="relative flex flex-col flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-200 shadow-[0_0_40px_rgba(16,185,129,0.08)]">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_0_5px_rgba(16,185,129,0.14)]" />
            Live transactions
          </div>

          <h2 className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl">
            Recent Activity
          </h2>

          <div className="mt-6 flex-1 space-y-3 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="space-y-2">
              {loading && (
                <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-3 py-4 text-sm text-cyan-100">
                  Loading recent transactions...
                </div>
              )}

              {!loading && fetchError && (
                <div className="rounded-2xl border border-red-300/20 bg-red-400/10 px-3 py-4 text-sm text-red-100">
                  {fetchError}
                </div>
              )}

              {!loading && !fetchError && transactions.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-4 text-sm text-slate-300">
                  No recent transactions found for this account.
                </div>
              )}

              {!loading &&
                !fetchError &&
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-emerald-300/20 hover:bg-slate-900/85 hover:shadow-[0_14px_30px_rgba(0,0,0,0.28)]"
                  >
                    <div className="flex items-center justify-between gap-5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                          {tx.type} {tx.value} ETH {tx.time ? `- ${tx.time}` : ""}
                        </p>
                        <p className="mt-2 break-all font-mono text-base font-semibold text-white">
                          {shortHash(tx.hash)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center justify-center rounded-full border border-emerald-300/50 bg-emerald-400/15 px-3 py-2 text-xs font-semibold whitespace-nowrap text-emerald-200">
                        {tx.status === "pending" ? "Pending" : "Success"}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
function Transections() {
  const {
    transactions,
    loadingTransactions: loading,
    error,
  } = useAccount();
  const fetchError = error;

  return (
    <div>
      <TransactionsList
        transactions={transactions}
        loading={loading}
        fetchError={fetchError}
      />
    </div>
  );
}

export default Transections;
