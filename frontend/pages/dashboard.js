import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useWallet } from "../hooks/useWallet";
import {
  getBarToken,
  formatBAR,
  formatETH,
  shortAddr,
  parseBAR,
} from "../utils/contracts";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";
import { Send, Wallet, Copy, RefreshCw } from "lucide-react";

export default function DashboardPage() {
  const wallet = useWallet();
  const [barBalance, setBarBalance] = useState(0n);
  const [ethBalance, setEthBalance] = useState(0n);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.account, wallet.provider]);

  async function load() {
    if (!wallet.account || !wallet.provider) return;
    try {
      const bar = getBarToken(wallet.provider);
      const [b, e] = await Promise.all([
        bar.balanceOf(wallet.account),
        wallet.provider.getBalance(wallet.account),
      ]);
      setBarBalance(b);
      setEthBalance(e);
    } catch (e) {
      console.error(e);
    }
  }

  async function transfer(e) {
    e.preventDefault();
    if (!ethers.isAddress(recipient)) return toast.error("Địa chỉ không hợp lệ");
    if (Number(amount) <= 0) return toast.error("Amount phải > 0");

    setSending(true);
    const tid = toast.loading("Sending...");
    try {
      const bar = getBarToken(wallet.signer);
      const tx = await bar.transfer(recipient, parseBAR(amount));
      toast.loading("Confirming...", { id: tid });
      await tx.wait();
      toast.success(`Sent ${amount} BAR!`, { id: tid });
      setRecipient("");
      setAmount("");
      await load();
    } catch (err) {
      toast.error(err.reason || err.message, { id: tid });
    } finally {
      setSending(false);
    }
  }

  function copyAddress() {
    navigator.clipboard.writeText(wallet.account);
    toast.success("Address copied!");
  }

  if (!wallet.account) {
    return (
      <>
        <Navbar wallet={wallet} />
        <main className="min-h-screen bg-spotlight flex items-center justify-center">
          <div className="text-center max-w-md px-6">
            <Wallet className="w-16 h-16 mx-auto text-or mb-6" />
            <h1 className="font-display text-5xl mb-4">CONNECT WALLET</h1>
            <p className="font-serif italic text-white/60 mb-8">
              Kết nối ví để xem dashboard
            </p>
            <button
              onClick={wallet.connect}
              className="px-8 py-4 bg-or text-ink font-bold tracking-wider hover:bg-or-light"
            >
              CONNECT METAMASK
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar wallet={wallet} />
      <main className="min-h-screen bg-spotlight">
        <section className="relative pt-20 pb-12">
          <div className="absolute inset-0 bg-pitch opacity-20" />
          <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-extra-wide text-blau-glow font-bold">
                — YOUR WALLET
              </span>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h1 className="font-display text-6xl lg:text-7xl tracking-extra-tight leading-[0.9]">
                DASHBOARD.
              </h1>
              <button
                onClick={load}
                className="flex items-center gap-2 text-xs font-bold text-white/60 hover:text-or"
              >
                <RefreshCw size={12} /> REFRESH
              </button>
            </div>
          </div>
        </section>

        <section className="pb-32">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-3 gap-6">
            {/* Big BAR balance card */}
            <div className="lg:col-span-2 glass-strong corner-cut p-10 relative overflow-hidden">
              <div className="absolute -right-12 -bottom-20 font-display text-[260px] text-white/[0.03] leading-none select-none">
                BAR
              </div>
              <div className="relative">
                <div className="font-mono text-[11px] tracking-extra-wide text-or mb-4">
                  ◆ FAN TOKEN BALANCE
                </div>
                <div className="font-display text-[clamp(4rem,12vw,8rem)] tracking-extra-tight leading-none tabular">
                  {formatBAR(barBalance, 2)}
                </div>
                <div className="mt-2 flex items-baseline gap-4">
                  <span className="font-serif italic text-white/60 text-xl">
                    Barcelona Fan Token
                  </span>
                  <span className="font-mono text-xs text-white/40">BAR</span>
                </div>
              </div>
            </div>

            {/* Side stats */}
            <div className="space-y-4">
              <div className="glass corner-cut p-6">
                <div className="font-mono text-[10px] tracking-extra-wide text-white/40 mb-2">
                  ETH BALANCE
                </div>
                <div className="font-display text-3xl tabular">
                  {formatETH(ethBalance, 4)}
                </div>
                <div className="font-mono text-[10px] text-white/40 mt-1">ETH</div>
              </div>

              <div className="glass corner-cut p-6">
                <div className="font-mono text-[10px] tracking-extra-wide text-white/40 mb-2">
                  WALLET ADDRESS
                </div>
                <button
                  onClick={copyAddress}
                  className="flex items-center gap-2 font-mono text-xs hover:text-or w-full text-left"
                >
                  {shortAddr(wallet.account)}
                  <Copy size={11} />
                </button>
              </div>

              <div className="glass corner-cut p-6">
                <div className="font-mono text-[10px] tracking-extra-wide text-white/40 mb-2">
                  NETWORK
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="font-bold text-sm">Hardhat Local</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Transfer */}
        <section className="pb-32">
          <div className="max-w-4xl mx-auto px-6 lg:px-10">
            <div className="grid lg:grid-cols-12 gap-8 mb-10">
              <div className="lg:col-span-5">
                <span className="font-mono text-[11px] tracking-extra-wide text-grana font-bold">
                  — TRANSFER
                </span>
                <h2 className="mt-4 font-display text-5xl tracking-extra-tight leading-[0.9]">
                  SEND <span className="text-or">BAR</span>.
                </h2>
              </div>
              <div className="lg:col-span-7 lg:pt-6">
                <p className="font-serif italic text-white/60 text-lg">
                  Gửi BAR tokens cho fan khác. Transaction được lưu on-chain.
                </p>
              </div>
            </div>

            <form onSubmit={transfer} className="glass-strong corner-cut p-8 space-y-6">
              <div>
                <label className="block font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  RECIPIENT ADDRESS
                </label>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="0x..."
                  className="w-full px-5 py-4 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none transition-colors font-mono"
                  required
                />
              </div>
              <div>
                <label className="flex items-center justify-between font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  <span>AMOUNT</span>
                  <button
                    type="button"
                    onClick={() => setAmount(formatBAR(barBalance, 0).replace(/,/g, ""))}
                    className="text-or hover:text-or-light"
                  >
                    MAX
                  </button>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    step="0.01"
                    min="0"
                    className="w-full px-5 py-4 pr-20 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none transition-colors text-lg tabular"
                    required
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 font-mono text-xs text-or">
                    BAR
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={sending}
                className="group w-full flex items-center justify-center gap-3 py-4 bg-or text-ink font-bold tracking-wider hover:bg-or-light disabled:opacity-50 transition-colors"
              >
                <Send size={16} />
                {sending ? "SENDING..." : "SEND TOKENS"}
              </button>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
