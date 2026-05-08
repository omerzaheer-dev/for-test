import { ethers } from "ethers";
import { getNetworkWsUrl, getNetworkRpcUrl } from "./config";

const NETWORK_CONFIG = {
  "Ethereum Sepolia": {
    chainId: 11155111,
  },
  "Polygon Amoy": {
    chainId: 80002,
  },
};

const EXPLORER_API = {
  "Ethereum Sepolia": {
    url: "https://api-sepolia.etherscan.io/api",
    key: process.env.NEXT_PUBLIC_ETHERSCAN_API_KEY || "",
  },
  "Polygon Amoy": {
    url: "https://api-amoy.polygonscan.com/api",
    key: process.env.NEXT_PUBLIC_POLYGONSCAN_API_KEY || "",
  },
};

const ALT_SOURCE_API = {
  "Ethereum Sepolia": [
    "https://eth-sepolia.blockscout.com",
    "https://sepolia.blockscout.com",
  ],
  "Polygon Amoy": [
    "https://polygon-amoy.blockscout.com",
  ],
};

function normalizeExplorerTx(tx, account) {
  const target = account.toLowerCase();
  const from = (tx.from || "").toLowerCase();
  const type = from === target ? "sent" : "received";
  const status = tx.txreceipt_status === "0" ? "failed" : "success";

  return {
    id: tx.hash,
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: ethers.formatEther(BigInt(tx.value || "0")),
    type,
    status,
    timestamp: Number(tx.timeStamp || 0),
    blockNumber: Number(tx.blockNumber || 0),
  };
}

function normalizeAltTx(tx, account) {
  const target = account.toLowerCase();
  const from = (
    tx.from?.hash ||
    tx.from?.address ||
    tx.from ||
    ""
  ).toLowerCase();
  const type = from === target ? "sent" : "received";

  const statusText = String(tx.status || tx.tx_status || "").toLowerCase();
  const status =
    statusText.includes("fail") || statusText === "0" ? "failed" : "success";

  const timestamp = tx.timestamp
    ? Math.floor(new Date(tx.timestamp).getTime() / 1000)
    : Number(tx.timeStamp || 0);

  const valueRaw = tx.value ?? tx.value_wei ?? "0";
  let value = "0";
  try {
    value = ethers.formatEther(BigInt(valueRaw));
  } catch {
    value = "0";
  }

  return {
    id: tx.hash,
    hash: tx.hash,
    from: tx.from?.hash || tx.from?.address || tx.from,
    to: tx.to?.hash || tx.to?.address || tx.to,
    value,
    type,
    status,
    timestamp,
    blockNumber: Number(tx.block_number || tx.blockNumber || 0),
  };
}

async function fetchAltSourceTransactions(account, networkName) {
  const sources = ALT_SOURCE_API[networkName] || [];

  for (const sourceBase of sources) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const url = `${sourceBase}/api/v2/addresses/${account}/transactions?items_count=10`;
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) continue;

      const payload = await response.json();
      const items = Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload)
          ? payload
          : [];
      if (!items.length) continue;

      return items.map((tx) => normalizeAltTx(tx, account));
    } catch {
      // Try next source.
    } finally {
      clearTimeout(timeout);
    }
  }

  return [];
}

async function fetchExplorerTransactions(account, networkName) {
  const config = EXPLORER_API[networkName];
  if (!config) return [];

  const params = new URLSearchParams({
    module: "account",
    action: "txlist",
    address: account,
    startblock: "0",
    endblock: "99999999",
    page: "1",
    offset: "5",
    sort: "desc",
    apikey: config.key || "YourApiKeyToken",
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(`${config.url}?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!response.ok) return [];

    const payload = await response.json();
    if (!Array.isArray(payload.result) || payload.status !== "1") {
      return [];
    }

    return payload.result.map((tx) => normalizeExplorerTx(tx, account));
  } catch (error) {
    console.warn("[tx-history] explorer fetch timeout/failure:", error);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

// Fetch the last 5 transactions from history
export async function fetchLast5Transactions(account, networkName) {
  try {
    if (!account) return [];
    const config = NETWORK_CONFIG[networkName];
    if (!config) {
      throw new Error(`Unsupported network: ${networkName}`);
    }

    // Primary source: explorer account history by current address (last 5 only).
    const altSourceTxs = await fetchAltSourceTransactions(account, networkName);
    if (altSourceTxs.length) {
      console.log("[tx-history] fetched transactions (alt source):", altSourceTxs);
      const altLast5 = altSourceTxs.slice(0, 5);
      console.log("[tx-history] last 5 transactions (alt source):", altLast5);
      return altLast5;
    }

    const explorerTxs = await fetchExplorerTransactions(account, networkName);
    if (explorerTxs.length) {
      console.log("[tx-history] fetched transactions (explorer):", explorerTxs);
      const explorerLast5 = explorerTxs.slice(0, 5);
      console.log("[tx-history] last 5 transactions (explorer):", explorerLast5);
      return explorerLast5;
    }

    // Fallback: recent RPC scan filtered by current address.
    const rpcUrl = getNetworkRpcUrl(networkName);
    if (!rpcUrl) {
      console.warn("[tx-history] INFURA_API_KEY missing, skipping RPC fallback");
      return [];
    }
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const latestBlock = await provider.getBlockNumber();
    const target = account.toLowerCase();
    const matched = [];
    const scanRange = 1200;
    const startBlock = Math.max(0, latestBlock - scanRange);

    for (let i = latestBlock; i >= startBlock && matched.length < 5; i--) {
      const block = await provider.getBlock(i, true);
      if (!block?.transactions?.length) continue;
      for (const tx of block.transactions) {
        if (matched.length >= 5) break;
        const from = tx.from?.toLowerCase();
        const to = tx.to?.toLowerCase();
        if (from !== target && to !== target) continue;

        const receipt = await provider.getTransactionReceipt(tx.hash);
        const status =
          receipt?.status === 1
            ? "success"
            : receipt?.status === 0
              ? "failed"
              : "pending";

        matched.push({
          id: tx.hash,
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          value: ethers.formatEther(tx.value || 0n),
          type: from === target ? "sent" : "received",
          status,
          timestamp: block.timestamp,
          blockNumber: tx.blockNumber ?? i,
        });
      }
    }

    const last5 = matched.slice(0, 5);
    console.log("[tx-history] last 5 transactions (rpc fallback):", last5);
    return last5;
  } catch (error) {
    console.error("Error fetching last 5 transactions:", error);
    return [];
  }
}

export function getWebSocketProvider(networkName) {
  const config = NETWORK_CONFIG[networkName];
  if (!config) {
    throw new Error(`Unsupported network: ${networkName}`);
  }

  try {
    const wsUrl = getNetworkWsUrl(networkName);
    if (!wsUrl) {
      throw new Error("INFURA_API_KEY is not configured for websocket provider");
    }
    return new ethers.WebSocketProvider(wsUrl);
  } catch (err) {
    console.error(
      `Failed to create WebSocket provider for ${networkName}:`,
      err,
    );
    throw err;
  }
}

export async function monitorAccount(account, networkName, callbacks) {
  const { onTransaction, onBalanceChange, onError } = callbacks;

  try {
    const provider = getWebSocketProvider(networkName);
    // Keep track of seen transactions to avoid duplicates
    const seenTxs = new Set();

    // Listen for new blocks and scan their transactions for activity involving the account
    const handleBlock = async (blockNumber) => {
      try {
        // Some provider implementations (WebSocketProvider) do not expose
        // `getBlockWithTransactions`. Use `getBlock(blockNumber, true)`
        // to request full transactions for the block instead.
        const block = await provider.getBlock(blockNumber, true);
        if (!block || !block.transactions) return;

        for (const tx of block.transactions) {
          const from = tx.from?.toLowerCase();
          const to = tx.to?.toLowerCase();
          const target = account.toLowerCase();
          if (from === target || to === target) {
            if (seenTxs.has(tx.hash)) continue;
            seenTxs.add(tx.hash);

            const receipt = await provider.getTransactionReceipt(tx.hash);

            const value = ethers.formatEther(tx.value || 0n);
            const type = from === target ? "sent" : "received";

            onTransaction({
              hash: tx.hash,
              from: tx.from,
              to: tx.to,
              value,
              type,
              status:
                receipt?.status === 1
                  ? "success"
                  : receipt?.status === 0
                    ? "failed"
                    : "pending",
              timestamp: block.timestamp,
              blockNumber: blockNumber,
            });
          }
        }
      } catch (err) {
        console.error("Error processing block:", err);
      }
    };

    provider.on("block", handleBlock);

    // Monitor balance changes periodically
    let lastBalance = null;

    const checkBalance = async () => {
      try {
        const balance = await provider.getBalance(account);
        const balanceEther = ethers.formatEther(balance);

        if (lastBalance === null) {
          lastBalance = balance;
        } else if (lastBalance !== balance) {
          const diff = balance - lastBalance;
          const diffEther = ethers.formatEther(diff);
          const type = diff > 0n ? "received" : "sent";

          onBalanceChange({
            newBalance: balanceEther,
            change: diffEther,
            type,
          });

          lastBalance = balance;
        }
      } catch (err) {
        console.error("Error checking balance:", err);
      }
    };

    // Check balance every 15 seconds
    const balanceInterval = setInterval(checkBalance, 15000);

    // Initial balance check
    checkBalance();

    return () => {
      try {
        provider.off("block", handleBlock);
      } catch (e) {
        // ignore
      }
      clearInterval(balanceInterval);
      try {
        provider.destroy();
      } catch (e) {
        // ignore
      }
    };
  } catch (err) {
    onError(err.message);
    return () => {};
  }
}

async function handleTransaction(log, provider, account, callback, onError) {
  try {
    const tx = await provider.getTransaction(log.transactionHash);
    if (!tx) return;

    const receipt = await provider.getTransactionReceipt(log.transactionHash);
    const block = await provider.getBlock(log.blockNumber);

    const isSender = tx.from.toLowerCase() === account.toLowerCase();
    const isReceiver = tx.to && tx.to.toLowerCase() === account.toLowerCase();

    if (!isSender && !isReceiver) return;

    const value = ethers.formatEther(tx.value);
    const type = isSender ? "sent" : "received";

    callback({
      hash: tx.hash,
      from: tx.from,
      to: tx.to,
      value,
      type,
      status:
        receipt?.status === 1
          ? "success"
          : receipt?.status === 0
            ? "failed"
            : "pending",
      timestamp: block?.timestamp,
      blockNumber: log.blockNumber,
    });
  } catch (err) {
    console.error("Error handling transaction:", err);
    onError(err.message);
  }
}

export async function getBalance(account, networkName) {
  try {
    const config = NETWORK_CONFIG[networkName];
    if (!config) {
      throw new Error(`Unsupported network: ${networkName}`);
    }

    const rpcUrl = getNetworkRpcUrl(networkName);
    if (!rpcUrl) {
      throw new Error("INFURA_API_KEY is not configured for balance provider");
    }
    const provider = new ethers.JsonRpcProvider(rpcUrl, config.chainId);
    const balance = await provider.getBalance(account);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error("Error fetching balance:", error);
    throw error;
  }
}

export const shortHash = (hash) =>
  hash ? `${hash.slice(0, 10)}...${hash.slice(-8)}` : "N/A";
