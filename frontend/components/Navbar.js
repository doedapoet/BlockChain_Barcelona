import Link from "next/link";
import { useRouter } from "next/router";
import { Wallet, Menu, X, LogOut, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { shortAddr } from "../utils/contracts";

const LINKS = [
  { href: "/", label: "TRANG CHỦ" },
  { href: "/vote", label: "BÌNH CHỌN" },
  { href: "/create-proposal", label: "ĐỀ XUẤT" },
  { href: "/dashboard", label: "VÍ" },
];

export default function Navbar({ wallet }) {
  const router = useRouter();
  const [mobile, setMobile] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-deeper/85 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="group flex items-center gap-4">
            <div className="relative w-14 h-14 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/FC_Barcelona_logo.svg.png"
                alt="FC Barcelona"
                className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(237,187,0,0.3)] group-hover:drop-shadow-[0_0_25px_rgba(237,187,0,0.5)] transition-all duration-300"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-display text-lg tracking-tight">FAN TOKEN</span>
              <span className="font-mono text-[10px] text-white/40 tracking-extra-wide mt-1">
                · CULES · ETHEREUM ·
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {LINKS.map((link) => {
              const active = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-2 text-sm font-bold tracking-wider transition-colors ${
                    active ? "text-or" : "text-white/60 hover:text-white"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-or" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {wallet.account ? (
              <>
                {!wallet.isCorrectNetwork && (
                  <button
                    onClick={wallet.switchToLocal}
                    className="hidden sm:flex items-center gap-2 px-3 py-2 text-xs font-bold bg-or/10 text-or border border-or/30 hover:bg-or/20"
                  >
                    <AlertTriangle size={12} />
                    ĐỔI MẠNG
                  </button>
                )}
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 glass">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  <span className="font-mono text-xs tracking-wider">
                    {shortAddr(wallet.account)}
                  </span>
                </div>
                <button
                  onClick={wallet.disconnect}
                  className="p-2.5 hover:bg-white/5 transition-colors"
                  title="Ngắt kết nối"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <button
                onClick={wallet.connect}
                disabled={wallet.isConnecting}
                className="group relative px-5 py-2.5 bg-or text-ink font-bold text-sm tracking-wider hover:bg-or-light disabled:opacity-50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Wallet size={14} />
                  {wallet.isConnecting ? "ĐANG KẾT NỐI..." : "KẾT NỐI VÍ"}
                </span>
              </button>
            )}

            <button
              className="md:hidden p-2"
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobile && (
          <div className="md:hidden py-4 border-t border-white/5 space-y-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobile(false)}
                className="block py-3 text-sm font-bold tracking-wider text-white/70 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
