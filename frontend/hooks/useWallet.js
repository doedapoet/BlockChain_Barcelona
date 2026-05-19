import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import {
  LOCAL_CHAIN_ID,
  LOCAL_CHAIN_ID_DECIMAL,
  LOCAL_NETWORK_CONFIG,
} from "../utils/contracts";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;

    // Auto-reconnect
    window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
      if (accounts.length > 0) handleAccountsChanged(accounts);
    });

    const handleChain = () => window.location.reload();
    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChain);

    return () => {
      if (window.ethereum?.removeListener) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChain);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAccountsChanged = async (accounts) => {
    if (accounts.length === 0) {
      disconnect();
      return;
    }
    setAccount(accounts[0]);
    const p = new ethers.BrowserProvider(window.ethereum);
    const s = await p.getSigner();
    const net = await p.getNetwork();
    setProvider(p);
    setSigner(s);
    setChainId(Number(net.chainId));
  };

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      toast.error("Vui lòng cài MetaMask!");
      return;
    }
    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      await switchToLocal();
      handleAccountsChanged(accounts);
      toast.success("Connected!");
    } catch (e) {
      if (e.code !== 4001) toast.error(e.message);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const switchToLocal = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: LOCAL_CHAIN_ID }],
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [LOCAL_NETWORK_CONFIG],
        });
      }
    }
  };

  const disconnect = () => {
    setAccount(null);
    setSigner(null);
    setChainId(null);
  };

  return {
    account,
    provider,
    signer,
    chainId,
    isConnecting,
    isCorrectNetwork: chainId === LOCAL_CHAIN_ID_DECIMAL,
    connect,
    disconnect,
    switchToLocal,
  };
}
