import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

export default function Hero({ wallet, barBalance }) {
  return (
    <section className="relative overflow-hidden bg-ink">
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/camp_nou.jpg"
          alt="Camp Nou"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-deeper/40 via-ink/70 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
      </div>

      <div className="absolute inset-0 bg-stripes-jersey opacity-15" />
      <div className="absolute inset-0 grain pointer-events-none" />

      <div className="absolute -top-40 left-1/4 w-96 h-[800px] bg-blau/15 blur-[120px] rotate-12 pointer-events-none" />
      <div className="absolute -bottom-40 right-1/4 w-96 h-[600px] bg-grana/20 blur-[100px] -rotate-12 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-32 lg:pt-32 lg:pb-44">
        <div className="grid lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-8 stagger">
            <div className="flex items-center gap-3 mb-8">
              <span className="h-px w-12 bg-or" />
              <span className="font-mono text-[11px] tracking-extra-wide text-or font-bold">
                TỪ 1899 — GIAO THỨC FAN TOKEN
              </span>
            </div>

            <h1 className="font-display tracking-extra-tight leading-[0.85] text-balance">
              <span className="block text-[clamp(3.5rem,11vw,9rem)]">
                MÉS QUE
              </span>
              <span className="block text-[clamp(3.5rem,11vw,9rem)] text-gradient-barca">
                UN CLUB
              </span>
            </h1>

            <div className="mt-10 max-w-2xl space-y-4">
              <p className="font-serif text-2xl lg:text-3xl text-white/90 italic leading-snug">
                One Token — One Vote.
              </p>
              <p className="text-base lg:text-lg text-white/55 max-w-xl">
                BAR là fan token quản trị xây dựng trên Ethereum, mang đến cơ chế
                biểu quyết phi tập trung cho cộng đồng Culés toàn cầu. Người nắm
                giữ token có thể tham gia các quyết định mang tính biểu tượng của
                CLB — từ bình chọn cầu thủ xuất sắc đến lựa chọn áo đấu mùa giải
                mới. Mọi kết quả được ghi nhận công khai và minh bạch trên mạng
                lưới BlockChain.
              </p>
            </div>

            <div className="mt-12 flex flex-wrap gap-3">
              {/* Nút 1: Camp Nou Stadium - external link to FC Barcelona */}
              <a
                href="https://www.fcbarcelona.com/en/club/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 bg-or text-ink px-7 py-4 font-bold tracking-wider text-sm hover:bg-or-light transition-colors"
              >
                CAMP NOU STADIUM
                <ArrowUpRight size={16} className="group-hover:rotate-45 transition-transform" />
              </a>

              {/* Nút 2: Xem đề xuất - internal link to /vote */}
              <Link
                href="/vote"
                className="flex items-center gap-3 border border-white/20 backdrop-blur-md bg-white/5 px-7 py-4 font-bold tracking-wider text-sm hover:bg-white/10 transition-colors"
              >
                VOTE
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="relative glass-strong corner-cut p-7 animate-fade-up">
              <div className="absolute top-0 right-0 w-24 h-24 bg-or"
                   style={{ clipPath: "polygon(100% 0, 100% 100%, 0 0)" }} />
              <Zap className="absolute top-3 right-3 text-ink" size={20} />

              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-[10px] tracking-extra-wide text-white/40">
                  ◆ FAN TOKEN
                </span>
              </div>

              <div className="flex items-center gap-4 mb-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/FC_Barcelona_logo.svg.png"
                  alt="FC Barcelona crest"
                  className="w-20 h-20 object-contain drop-shadow-[0_0_25px_rgba(237,187,0,0.5)]"
                />
                <div className="font-display text-6xl tracking-extra-tight leading-none">
                  BAR
                </div>
              </div>

              <div className="mt-2 mb-6">
                <div className="font-serif italic text-white/60">
                  Barcelona Fan Token
                </div>
                <div className="font-mono text-[11px] text-white/40 mt-1">
                  ERC-20 · ETHEREUM
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-or via-white/20 to-transparent mb-6" />

              {wallet.account ? (
                <>
                  <div className="text-[11px] font-mono text-white/40 tracking-wider uppercase">
                    Số dư của bạn
                  </div>
                  <div className="font-display text-5xl mt-1 text-or tabular">
                    {barBalance || "0"}
                  </div>
                  <div className="text-xs text-white/40 mt-1">BAR token</div>
                </>
              ) : (
                <div className="space-y-3">
                  <Stat label="NHẬN MỖI LẦN" value="100 BAR" />
                  <Stat label="NGƯỠNG ĐỀ XUẤT" value="500 BAR" />
                  <Stat label="QUYỀN BÌNH CHỌN" value="1 BAR = 1 VOTE" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20 lg:mt-28 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/10" />
          <span className="font-mono text-[10px] tracking-extra-wide text-white/30">
            VISCA · BARÇA · VISCA · CATALUNYA · VISCA · BARÇA · VISCA · CATALUNYA
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex items-baseline justify-between border-b border-white/5 pb-2">
      <span className="font-mono text-[10px] tracking-wider text-white/40">{label}</span>
      <span className="font-bold text-sm">{value}</span>
    </div>
  );
}