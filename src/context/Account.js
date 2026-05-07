"use client";

import React, { useState, useContext, useEffect, useRef } from "react";
export const AccountContext = React.createContext();

const NETWORKS = {
  ethereum: {
    switchLabel: "Ethereum",
    name: "Ethereum Sepolia",
    chainId: "0xaa36a7",
    addChainParams: {
      chainId: "0xaa36a7",
      chainName: "Sepolia",
      rpcUrls: ["https://rpc.sepolia.org"],
      nativeCurrency: {
        name: "ETH",
        symbol: "ETH",
        decimals: 18,
      },
      blockExplorerUrls: ["https://sepolia.etherscan.io"],
    },
  },
  polygon: {
    switchLabel: "Polygon",
    name: "Polygon Amoy",
    chainId: "0x13882",
    addChainParams: {
      chainId: "0x13882",
      chainName: "Amoy",
      rpcUrls: ["https://rpc-amoy.polygon.technology/"],
      nativeCurrency: {
        name: "POL",
        symbol: "POL",
        decimals: 18,
      },
      blockExplorerUrls: ["https://amoy.polygonscan.com/"],
    },
  },
};

export const VotingProvider = ({ children }) => {
  const [currentAccount, setCurrentAccount] = useState("");
  const [currentNetwork, setCurrentNetwork] = useState("");
  const [switchingNetworkTo, setSwitchingNetworkTo] = useState("");
  const [error, setError] = useState("");
  const [connectionConfirmedAt, setConnectionConfirmedAt] = useState(0);
  const switchingNetworkRef = useRef("");
  const ALLOWED_CHAIN_IDS = new Set(
    Object.values(NETWORKS).map((network) => network.chainId),
  );

  const getWallet = () => globalThis.ethereum;

  const formatWalletError = (networkName, phase, err) => {
    if (err?.code === 4001) {
      return `Connection to ${networkName} was rejected in wallet`;
    }

    if (phase === "switch") {
      return `Cannot switch to ${networkName}. Please try again in MetaMask`;
    }

    if (phase === "addChain") {
      return `Cannot add ${networkName} network to MetaMask`;
    }

    return `Cannot connect to ${networkName}`;
  };

  const clearConnection = () => {
    setCurrentAccount("");
    setCurrentNetwork("");
    setConnectionConfirmedAt(0);
  };

  const resolveNetworkName = (chainId) => {
    if (chainId === "0xaa36a7") return "Ethereum Sepolia";
    if (chainId === "0x13882") return "Polygon Amoy";
    return "";
  };

  const setConfirmedConnection = (account, chainId) => {
    setCurrentAccount(account);
    setCurrentNetwork(resolveNetworkName(chainId));
    setConnectionConfirmedAt(Date.now());
  };

  const isWalletConnected = Boolean(
    connectionConfirmedAt && currentAccount && currentNetwork,
  );

  const handleAccountsChanged = (accounts) => {
    if (accounts.length) {
      setCurrentAccount(accounts[0]);
      setError("");
      return;
    }

    if (switchingNetworkRef.current) {
      // Ignore transient empty accounts while switching networks.
      return;
    }

    clearConnection();
    setError("Wallet disconnected");
  };

  const checkIfWalletIsConnected = async () => {
    const wallet = getWallet();
    if (!wallet) return setError("Please install MetaMask");

    try {
      const [accounts, chainId] = await Promise.all([
        wallet.request({ method: "eth_accounts" }),
        wallet.request({ method: "eth_chainId" }),
      ]);

      if (!accounts.length) {
        clearConnection();
        return;
      }

      if (!ALLOWED_CHAIN_IDS.has(chainId)) {
        clearConnection();
        setError("Unsupported network. Please switch to Sepolia or Polygon Amoy");
        return;
      }

      setConfirmedConnection(accounts[0], chainId);
      setError("");
    } catch {
      clearConnection();
    }
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const confirmWalletConnection = async (expectedChainId) => {
    const wallet = getWallet();
    // During network switch MetaMask can briefly return empty accounts.
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const connectedAccounts = await wallet.request({
        method: "eth_accounts",
      });
      const chainId = await wallet.request({ method: "eth_chainId" });

      if (connectedAccounts.length && chainId === expectedChainId) {
        return { account: connectedAccounts[0], chainId };
      }

      if (attempt < 5) {
        await wait(250);
      }
    }

    throw new Error("Cannot connect: wallet confirmation timed out");
  };

  const ensureNetwork = async (networkConfig) => {
    const wallet = getWallet();
    try {
      await wallet.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: networkConfig.chainId }],
      });
    } catch (switchError) {
      if (switchError.code !== 4902) {
        throw new Error(formatWalletError(networkConfig.name, "switch", switchError));
      }

      try {
        await wallet.request({
          method: "wallet_addEthereumChain",
          params: [networkConfig.addChainParams],
        });
        await wallet.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: networkConfig.chainId }],
        });
      } catch (addChainError) {
        throw new Error(
          formatWalletError(networkConfig.name, "addChain", addChainError),
        );
      }
    }
  };

  const connectToNetwork = async (networkKey) => {
    const wallet = getWallet();
    if (!wallet) return setError("Please install MetaMask");

    const networkConfig = NETWORKS[networkKey];
    const previousState = {
      account: currentAccount,
      network: currentNetwork,
      confirmedAt: connectionConfirmedAt,
    };

    try {
      setSwitchingNetworkTo(networkConfig.switchLabel);
      setConnectionConfirmedAt(0);
      await ensureNetwork(networkConfig);

      let confirmed;
      try {
        confirmed = await confirmWalletConnection(networkConfig.chainId);
      } catch {
        await wallet.request({ method: "eth_requestAccounts" });
        confirmed = await confirmWalletConnection(networkConfig.chainId);
      }

      setConfirmedConnection(confirmed.account, confirmed.chainId);
      setError("");
    } catch (err) {
      setCurrentAccount(previousState.account);
      setCurrentNetwork(previousState.network);
      setConnectionConfirmedAt(previousState.confirmedAt);
      setError(
        err?.message || formatWalletError(networkConfig.name, "connect", err),
      );
    } finally {
      setSwitchingNetworkTo("");
    }
  };

  const connectEthereumWallet = async () => connectToNetwork("ethereum");

  const connectPolygonWallet = async () => {
    await connectToNetwork("polygon");
  };

  useEffect(() => {
    checkIfWalletIsConnected();
  }, []);

  useEffect(() => {
    switchingNetworkRef.current = switchingNetworkTo;
  }, [switchingNetworkTo]);

  useEffect(() => {
    const wallet = getWallet();
    if (!wallet) return;

    const onAccountsChanged = (accounts) => {
      handleAccountsChanged(accounts);
    };

    const onChainChanged = (chainId) => {
      if (!ALLOWED_CHAIN_IDS.has(chainId)) {
        if (switchingNetworkRef.current) {
          // Ignore intermediate chain states while switching.
          return;
        }
        clearConnection();
        setError("Unsupported network. Please switch to Sepolia or Polygon Amoy");
        return;
      }
      setCurrentNetwork(resolveNetworkName(chainId));
      setError("");
    };

    const onDisconnect = () => {
      if (switchingNetworkRef.current) {
        // Ignore temporary disconnect events emitted during chain handoff.
        return;
      }
      clearConnection();
      setError("Wallet disconnected");
    };

    wallet.on("accountsChanged", onAccountsChanged);
    wallet.on("chainChanged", onChainChanged);
    wallet.on("disconnect", onDisconnect);

    return () => {
      wallet.removeListener("accountsChanged", onAccountsChanged);
      wallet.removeListener("chainChanged", onChainChanged);
      wallet.removeListener("disconnect", onDisconnect);
    };
  }, []);

  return (
    <AccountContext.Provider
      value={{
        currentAccount,
        setCurrentAccount,
        currentNetwork,
        setCurrentNetwork,
        connectEthereumWallet,
        connectPolygonWallet,
        checkIfWalletIsConnected,
        error,
        setError,
        switchingNetworkTo,
        setSwitchingNetworkTo,
        connectionConfirmedAt,
        isWalletConnected,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
};

export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error("useAccount must be used within an AccountProvider");
  }
  return context;
}
