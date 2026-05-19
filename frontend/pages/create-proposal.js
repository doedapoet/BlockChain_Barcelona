import { useState, useEffect } from "react";
import { useWallet } from "../hooks/useWallet";
import { useRouter } from "next/router";
import { getVoting, getBarToken, formatBAR } from "../utils/contracts";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";
import { Plus, X, ArrowRight, AlertCircle } from "lucide-react";

const DURATIONS = [
  { label: "1 HOUR", value: 3600 },
  { label: "1 DAY", value: 86400 },
  { label: "3 DAYS", value: 86400 * 3 },
  { label: "7 DAYS", value: 86400 * 7 },
  { label: "14 DAYS", value: 86400 * 14 },
];

export default function CreateProposalPage() {
  const wallet = useWallet();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [duration, setDuration] = useState(86400 * 7);
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0n);

  useEffect(() => {
    if (!wallet.account || !wallet.provider) return;
    (async () => {
      const bar = getBarToken(wallet.provider);
      setBalance(await bar.balanceOf(wallet.account));
    })();
  }, [wallet.account, wallet.provider]);

  const hasEnough = balance >= 500n * 10n ** 18n;

  function addOption() {
    if (options.length >= 10) return toast.error("Tối đa 10 options");
    setOptions([...options, ""]);
  }

  function removeOption(i) {
    if (options.length <= 2) return toast.error("Tối thiểu 2 options");
    setOptions(options.filter((_, idx) => idx !== i));
  }

  function updateOption(i, val) {
    setOptions(options.map((o, idx) => (idx === i ? val : o)));
  }

  async function submit(e) {
    e.preventDefault();
    if (!wallet.account) return toast.error("Connect wallet first!");
    if (!hasEnough) return toast.error("Cần >= 500 BAR để tạo proposal");

    const cleaned = options.map((o) => o.trim()).filter(Boolean);
    if (cleaned.length < 2) return toast.error("Cần >= 2 options");

    setLoading(true);
    const tid = toast.loading("Submitting proposal...");
    try {
      const voting = getVoting(wallet.signer);
      const tx = await voting.createProposal(title, description, cleaned, duration);
      toast.loading("Confirming...", { id: tid });
      await tx.wait();
      toast.success("Proposal created!", { id: tid });
      router.push("/vote");
    } catch (err) {
      let msg = err.reason || err.message;
      if (msg.includes("InsufficientBalance")) msg = "Cần >= 500 BAR";
      toast.error(msg, { id: tid });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar wallet={wallet} />
      <main className="min-h-screen bg-spotlight">
        <section className="relative pt-20 pb-16">
          <div className="absolute inset-0 bg-pitch opacity-20" />
          <div className="relative max-w-4xl mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-extra-wide text-or font-bold">
                — PROPOSE A VOTE
              </span>
            </div>
            <h1 className="font-display text-6xl lg:text-7xl tracking-extra-tight leading-[0.9]">
              SHAPE THE
              <br />
              <span className="text-or">FUTURE.</span>
            </h1>

            {/* Balance status */}
            <div
              className={`mt-10 flex items-center justify-between p-5 border ${
                hasEnough
                  ? "border-or/30 bg-or/5"
                  : "border-grana/40 bg-grana/5"
              }`}
            >
              <div className="flex items-center gap-3">
                <AlertCircle
                  size={18}
                  className={hasEnough ? "text-or" : "text-grana-light"}
                />
                <div>
                  <div className="font-mono text-[10px] tracking-extra-wide text-white/40">
                    YOUR BALANCE
                  </div>
                  <div className="font-display text-2xl tabular">
                    {formatBAR(balance, 0)} BAR
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[10px] tracking-extra-wide text-white/40">
                  REQUIRED
                </div>
                <div
                  className={`font-display text-2xl tabular ${
                    hasEnough ? "text-or" : "text-grana-light"
                  }`}
                >
                  500 BAR
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-32">
          <div className="max-w-4xl mx-auto px-6 lg:px-10">
            <form
              onSubmit={submit}
              className="glass-strong corner-cut p-10 space-y-8"
            >
              {/* Title */}
              <div>
                <label className="block font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  TITLE
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Player of the Month — November"
                  maxLength={80}
                  className="w-full px-5 py-4 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none transition-colors text-lg"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  DESCRIPTION
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief context for the proposal..."
                  rows={3}
                  maxLength={300}
                  className="w-full px-5 py-4 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none transition-colors resize-none"
                  required
                />
              </div>

              {/* Options */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="font-mono text-[11px] tracking-extra-wide text-white/50">
                    OPTIONS ({options.length}/10)
                  </label>
                  <button
                    type="button"
                    onClick={addOption}
                    className="flex items-center gap-1 text-xs font-bold text-or hover:text-or-light"
                  >
                    <Plus size={12} /> ADD
                  </button>
                </div>
                <div className="space-y-2">
                  {options.map((opt, i) => (
                    <div key={i} className="flex gap-2">
                      <div className="w-10 h-12 flex items-center justify-center font-display text-or bg-ink-deeper border border-white/10">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(i, e.target.value)}
                        placeholder={`Option ${i + 1}`}
                        className="flex-1 px-4 py-3 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none"
                      />
                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(i)}
                          className="w-12 flex items-center justify-center border border-white/10 hover:bg-grana/20 hover:border-grana/30"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  DURATION
                </label>
                <div className="grid grid-cols-3 lg:grid-cols-5 gap-2">
                  {DURATIONS.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setDuration(d.value)}
                      className={`py-3 font-bold text-xs tracking-wider border transition-all ${
                        duration === d.value
                          ? "bg-or text-ink border-or"
                          : "border-white/10 hover:bg-white/5"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !hasEnough || !wallet.account}
                className="group w-full flex items-center justify-center gap-3 py-5 bg-or text-ink font-bold tracking-wider hover:bg-or-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "CREATING..." : "CREATE PROPOSAL"}
                {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
              </button>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
