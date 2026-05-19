import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, Key, Check, ArrowRight, Copy } from "lucide-react";
import {
  getBarToken,
  computeClaimData,
  isActvnEmail,
} from "../utils/contracts";

export default function ClaimPanel({ wallet, onSuccess }) {
  const [email, setEmail] = useState("");
  const [claimCode, setClaimCode] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!isActvnEmail(email)) {
      toast.error("Email phải có đuôi @actvn.edu.vn");
      return;
    }
    const { claimCode: code } = computeClaimData(email);
    setClaimCode(code);
    toast.success("Mã claim đã sẵn sàng!");
    setStep(2);
  };

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!wallet.account) return toast.error("Vui lòng kết nối ví trước!");
    if (!wallet.isCorrectNetwork) {
      toast.error("Sai mạng. Đang chuyển sang Hardhat Local...");
      return wallet.switchToLocal();
    }

    setLoading(true);
    const toastId = toast.loading("Đang gửi giao dịch...");

    try {
      const { emailHash, claimCode: code } = computeClaimData(email);
      const barToken = getBarToken(wallet.signer);
      const tx = await barToken.claim(emailHash, code);
      toast.loading("Đang chờ xác nhận trên blockchain...", { id: toastId });
      await tx.wait();
      toast.success("+100 BAR đã về ví! 🎉", { id: toastId });
      setStep(3);
      if (onSuccess) setTimeout(onSuccess, 1500);
    } catch (e) {
      let msg = "Giao dịch thất bại";
      if (e.reason) msg = e.reason;
      else if (e.message.includes("EmailAlreadyClaimed"))
        msg = "Email này đã claim rồi!";
      else if (e.message.includes("user rejected"))
        msg = "Bạn đã hủy giao dịch";
      toast.error(msg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(claimCode);
    toast.success("Đã copy!");
  };

  return (
    <section id="claim" className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-pitch opacity-20" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blau/10 blur-[120px] rounded-full" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 mb-16">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-extra-wide text-grana font-bold">
                — 01 / NHẬN TOKEN
              </span>
            </div>
            <h2 className="font-display text-5xl lg:text-7xl tracking-extra-tight leading-[0.9]">
              JOIN THE
              <br />
              <span className="text-or">CULÉS.</span>
            </h2>
          </div>
          <div className="lg:col-span-7 lg:pt-8">
            <p className="font-serif text-xl text-white/70 italic leading-relaxed max-w-xl">
              Sinh viên KMA với email @actvn.edu.vn được
              cấp 100 BAR token.
            </p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-4 mb-10 max-w-3xl mx-auto">
          {[
            { n: 1, label: "XÁC THỰC EMAIL" },
            { n: 2, label: "DÙNG MÃ CLAIM" },
            { n: 3, label: "NHẬN 100 BAR" },
          ].map((s, i) => (
            <div key={s.n} className="flex items-center flex-1">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 flex items-center justify-center font-display tracking-tight border-2 transition-all ${
                    step >= s.n
                      ? "bg-or text-ink border-or"
                      : "border-white/15 text-white/30"
                  }`}
                >
                  {step > s.n ? <Check size={16} /> : `0${s.n}`}
                </div>
                <div
                  className={`font-mono text-[10px] tracking-wider hidden sm:block ${
                    step >= s.n ? "text-white" : "text-white/30"
                  }`}
                >
                  {s.label}
                </div>
              </div>
              {i < 2 && (
                <div
                  className={`flex-1 h-px mx-4 ${
                    step > s.n ? "bg-or" : "bg-white/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form container */}
        <div className="max-w-3xl mx-auto glass-strong corner-cut p-10">
          {step === 1 && (
            <form onSubmit={handleGenerate} className="space-y-6 animate-fade-in">
              <div>
                <label className="flex items-center gap-2 font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  <Mail size={12} /> EMAIL KMA
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="at160508@actvn.edu.vn"
                  className="w-full px-5 py-4 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none transition-colors text-lg font-mono"
                  required
                />
              </div>
              <button
                type="submit"
                className="group w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-blau via-grana to-or text-white font-bold tracking-wider hover:opacity-90 transition-opacity"
              >
                TẠO MÃ CLAIM
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <p className="text-xs text-white/40 text-center">
                Lưu ý: Mỗi email chỉ được claim một lần. Vui lòng kiểm tra kỹ trước khi tạo mã claim.
              </p>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleClaim} className="space-y-6 animate-fade-in">
              <div className="border border-or/30 bg-or/5 p-5">
                <div className="font-mono text-[11px] tracking-extra-wide text-or mb-2 flex items-center gap-2">
                  ✦ MÃ CLAIM CỦA BẠN
                  <button
                    type="button"
                    onClick={copyCode}
                    className="ml-auto hover:text-white"
                  >
                    <Copy size={11} />
                  </button>
                </div>
                <div className="font-mono text-xs text-white/80 break-all leading-relaxed">
                  {claimCode}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 font-mono text-[11px] tracking-extra-wide text-white/50 mb-3">
                  <Key size={12} /> DÁN MÃ ĐỂ XÁC NHẬN
                </label>
                <input
                  type="text"
                  value={claimCode}
                  onChange={(e) => setClaimCode(e.target.value)}
                  className="w-full px-5 py-4 bg-ink-deeper border border-white/10 focus:border-or focus:outline-none font-mono text-xs"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !wallet.account}
                className="w-full flex items-center justify-center gap-3 py-4 bg-or text-ink font-bold tracking-wider hover:bg-or-light disabled:opacity-50 transition-colors"
              >
                {loading ? "ĐANG XỬ LÝ..." : "NHẬN 100 BAR"}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-12 animate-fade-in">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-or text-ink mb-8">
                <Check size={48} strokeWidth={3} />
              </div>
              <h3 className="font-display text-5xl tracking-extra-tight mb-3">
                VISCA BARÇA!
              </h3>
              <p className="font-serif italic text-xl text-white/70 mb-8">
                +100 BAR đã có trong ví của bạn.
              </p>
              <a
                href="/vote"
                className="inline-flex items-center gap-3 px-8 py-4 bg-or text-ink font-bold tracking-wider hover:bg-or-light transition-colors"
              >
                BÌNH CHỌN NGAY <ArrowRight size={16} />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
