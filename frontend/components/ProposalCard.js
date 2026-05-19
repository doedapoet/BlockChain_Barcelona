import { useState, useEffect, useRef } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import { Clock, Users, Trophy, Check, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { getVoting, formatBAR, formatTimeLeft } from "../utils/contracts";
import { getOptionImage } from "../utils/optionImages";

export default function ProposalCard({ proposalId, wallet, index = 0 }) {
  const [proposal, setProposal] = useState(null);
  const [options, setOptions] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [winning, setWinning] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proposalId, wallet.account]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timeLeft]);

  async function load() {
    if (!wallet.provider) return;
    try {
      const voting = getVoting(wallet.provider);
      const p = await voting.getProposal(proposalId);
      const opts = await voting.getOptions(proposalId);
      const tl = await voting.getTimeLeft(proposalId);

      setProposal({
        title: p[0], description: p[1], creator: p[2],
        endTime: Number(p[3]), totalVoters: Number(p[4]), isEnded: p[6],
      });
      setOptions(opts.map((o) => ({ name: o[0], weight: o[1] })));
      setTimeLeft(Number(tl));

      if (wallet.account) {
        const voted = await voting.hasVoted(proposalId, wallet.account);
        setHasVoted(voted);
        if (voted) {
          const idx = await voting.getVotedOption(proposalId, wallet.account);
          setUserVote(Number(idx));
        }
      }

      if (p[6]) {
        try {
          const [idx, weight] = await voting.getWinningOption(proposalId);
          setWinning({ index: Number(idx), weight });
        } catch (_) {}
      }
    } catch (e) {
      console.error("Load proposal error:", e);
    }
  }

  async function castVote(optionIndex) {
    if (!wallet.signer) return toast.error("Vui lòng kết nối ví!");
    setLoading(true);
    const tid = toast.loading("Đang gửi phiếu bầu...");
    try {
      const voting = getVoting(wallet.signer);
      const tx = await voting.vote(proposalId, optionIndex);
      toast.loading("Đang xác nhận trên blockchain...", { id: tid });
      await tx.wait();
      toast.success("Đã bỏ phiếu!", { id: tid });
      await load();
    } catch (e) {
      let msg = e.reason || e.message;
      if (msg.includes("AlreadyVoted")) msg = "Bạn đã bỏ phiếu rồi";
      else if (msg.includes("InsufficientBalance")) msg = "Cần có BAR token";
      else if (msg.includes("ProposalEnded")) msg = "Đề xuất đã kết thúc";
      toast.error(msg, { id: tid });
    } finally {
      setLoading(false);
    }
  }

  if (!proposal) return <div className="glass corner-cut p-8 shimmer h-96" />;

  const totalWeight = options.reduce((s, o) => s + o.weight, 0n);
  const isEnded = proposal.isEnded || timeLeft <= 0;
  const hasImages = options.some((o) => getOptionImage(o.name));

  // Detect proposal type
  const isShoes = options.some((o) => {
    const k = (o.name || "").toLowerCase();
    return /phantom|tiempo|mercurial|vapor|superfly|legend|reactgato|f50|predator|nike\s|adidas\s|puma\s|boot|giày/.test(k);
  });

  const isJersey = !isShoes && options.some((o) => {
    const k = (o.name || "").toLowerCase();
    return /jersey|kit|royal|midnight|away|^home/.test(k);
  });

  const isProduct = isJersey || isShoes;

  return (
    <article
      className="relative glass-strong corner-cut p-8 card-lift overflow-hidden"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="absolute top-4 right-6 font-display text-[120px] leading-none text-white/[0.03] select-none pointer-events-none">
        {String(proposalId + 1).padStart(2, "0")}
      </div>

      <div className="relative flex items-center justify-between mb-5">
        <span className="font-mono text-[10px] tracking-extra-wide text-or">
          ĐỀ XUẤT #{String(proposalId + 1).padStart(3, "0")}
        </span>
        <div className={`flex items-center gap-1.5 font-mono text-[10px] tracking-wider ${
          isEnded ? "text-white/40" : "text-green-400"
        }`}>
          {!isEnded && <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />}
          {isEnded ? "ĐÃ KẾT THÚC" : "ĐANG MỞ"}
        </div>
      </div>

      <h3 className="relative font-display text-3xl lg:text-4xl tracking-extra-tight leading-[0.95] mb-3 text-balance">
        {proposal.title}
      </h3>
      <p className="relative font-serif italic text-white/60 text-sm leading-relaxed mb-6 text-pretty">
        {proposal.description}
      </p>

      <div className="relative grid grid-cols-2 gap-3 mb-6 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-1.5 text-white/40 mb-1">
            <Users size={11} />
            <span className="font-mono text-[10px] tracking-wider">SỐ PHIẾU</span>
          </div>
          <div className="font-display text-xl tabular">{proposal.totalVoters}</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-white/40 mb-1">
            <Clock size={11} />
            <span className="font-mono text-[10px] tracking-wider">
              {isEnded ? "KẾT QUẢ" : "CÒN LẠI"}
            </span>
          </div>
          <div className="font-display text-xl tabular">{formatTimeLeft(timeLeft)}</div>
        </div>
      </div>

      {/* Layout selector */}
      {hasImages && isShoes ? (
        <SwipeOptions
          options={options}
          totalWeight={totalWeight}
          hasVoted={hasVoted}
          userVote={userVote}
          isEnded={isEnded}
          winning={winning}
          loading={loading}
          castVote={castVote}
          canVote={!!wallet.account}
        />
      ) : hasImages ? (
        <RichOptions
          options={options} totalWeight={totalWeight}
          hasVoted={hasVoted} userVote={userVote} isEnded={isEnded} winning={winning}
          loading={loading} castVote={castVote} canVote={!!wallet.account}
          isProduct={isProduct}
        />
      ) : (
        <CompactOptions
          options={options} totalWeight={totalWeight}
          hasVoted={hasVoted} userVote={userVote} isEnded={isEnded} winning={winning}
          loading={loading} castVote={castVote} canVote={!!wallet.account}
        />
      )}

      {hasVoted && !isEnded && (
        <div className="relative mt-5 px-4 py-3 bg-blau/10 border border-blau/30 flex items-center gap-2 text-xs">
          <Check size={14} className="text-blau-glow" />
          <span className="font-bold tracking-wider">BẠN ĐÃ CHỌN · {options[userVote]?.name}</span>
        </div>
      )}
      {isEnded && winning && (
        <div className="relative mt-5 px-4 py-3 bg-or/10 border border-or/30 flex items-center gap-2 text-xs">
          <Trophy size={14} className="text-or" />
          <span className="font-bold tracking-wider text-or">CHIẾN THẮNG · {options[winning.index]?.name}</span>
        </div>
      )}
      {!wallet.account && !isEnded && (
        <button
          onClick={wallet.connect}
          className="relative mt-5 w-full px-4 py-3 border border-white/10 hover:bg-white/5 text-xs font-bold tracking-wider transition-colors"
        >
          KẾT NỐI VÍ ĐỂ BÌNH CHỌN →
        </button>
      )}
    </article>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SWIPE OPTIONS — horizontal carousel cho proposals giày
   ═══════════════════════════════════════════════════════════════ */
function SwipeOptions({ options, totalWeight, hasVoted, userVote, isEnded, winning, loading, castVote, canVote }) {
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Track current slide based on scroll position
  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const idx = Math.round(scrollLeft / clientWidth);
    if (idx !== currentIndex) setCurrentIndex(idx);
  };

  const goTo = (idx) => {
    if (!scrollRef.current) return;
    const target = Math.max(0, Math.min(idx, options.length - 1));
    scrollRef.current.scrollTo({
      left: target * scrollRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  const current = options[currentIndex];
  const currentImg = getOptionImage(current.name);
  const currentPct = totalWeight > 0n ? Number((current.weight * 10000n) / totalWeight) / 100 : 0;
  const isCurrentWinning = isEnded && winning && winning.index === currentIndex;
  const isCurrentMyVote = userVote === currentIndex;

  return (
    <div className="relative">
      {/* Helper hint */}
      <div className="flex items-center justify-between mb-3 font-mono text-[10px] tracking-extra-wide text-white/40">
        <span>← VUỐT NGANG ĐỂ XEM →</span>
        <span className="text-or">{currentIndex + 1} / {options.length}</span>
      </div>

      {/* Carousel container with scroll-snap */}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {options.map((opt, i) => (
            <SwipeSlide
              key={i}
              option={opt}
              totalWeight={totalWeight}
              isWinning={isEnded && winning && winning.index === i}
              isMyVote={userVote === i}
            />
          ))}
        </div>

        {/* Hide native scrollbar */}
        <style jsx>{`
          .no-scrollbar::-webkit-scrollbar { display: none; }
        `}</style>

        {/* Nav buttons */}
        {currentIndex > 0 && (
          <button
            onClick={() => goTo(currentIndex - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-ink-deeper/90 border border-white/20 hover:bg-or hover:text-ink hover:border-or transition-all backdrop-blur-sm"
            aria-label="Previous"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        {currentIndex < options.length - 1 && (
          <button
            onClick={() => goTo(currentIndex + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-ink-deeper/90 border border-white/20 hover:bg-or hover:text-ink hover:border-or transition-all backdrop-blur-sm"
            aria-label="Next"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {/* Indicators */}
      <div className="flex justify-center gap-2 mt-5">
        {options.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`h-1.5 transition-all ${
              i === currentIndex
                ? "w-8 bg-or"
                : "w-1.5 bg-white/20 hover:bg-white/40"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Info + VOTE BUTTON */}
      <div className="mt-6 p-5 border border-white/10 bg-ink-deeper/50">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="font-display text-2xl lg:text-3xl tracking-extra-tight leading-tight">
              {current.name}
            </div>
            <div className="mt-2 flex items-center gap-3 font-mono text-xs">
              <span className="text-white/50">{formatBAR(current.weight, 0)} BAR</span>
              <span className="w-1 h-1 bg-white/30 rounded-full" />
              <span className={`font-bold tabular ${
                isCurrentWinning ? "text-or" : isCurrentMyVote ? "text-blau-glow" : "text-white"
              }`}>
                {currentPct.toFixed(1)}% phiếu
              </span>
            </div>
          </div>
          {isCurrentWinning && (
            <div className="flex-shrink-0 bg-or text-ink px-3 py-1.5 flex items-center gap-1.5">
              <Trophy size={14} />
              <span className="font-bold text-xs tracking-wider">CHIẾN THẮNG</span>
            </div>
          )}
          {isCurrentMyVote && !isCurrentWinning && (
            <div className="flex-shrink-0 bg-blau text-white px-3 py-1.5 flex items-center gap-1.5">
              <Check size={14} />
              <span className="font-bold text-xs tracking-wider">ĐÃ CHỌN</span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-white/10 overflow-hidden mb-5">
          <div
            className={`h-full transition-all duration-700 ${
              isCurrentWinning ? "bg-or" : isCurrentMyVote ? "bg-blau-glow" : "bg-white/60"
            }`}
            style={{ width: `${currentPct}%` }}
          />
        </div>

        {/* Vote button — big and prominent */}
        <button
          onClick={() => castVote(currentIndex)}
          disabled={hasVoted || isEnded || loading || !canVote}
          className={`w-full flex items-center justify-center gap-3 py-4 font-bold tracking-wider text-sm transition-all ${
            hasVoted || isEnded
              ? "bg-white/5 text-white/40 cursor-not-allowed"
              : !canVote
              ? "bg-white/5 text-white/40 cursor-not-allowed"
              : isCurrentMyVote
              ? "bg-blau text-white"
              : "bg-or text-ink hover:bg-or-light"
          }`}
        >
          <Heart size={16} fill={isCurrentMyVote ? "currentColor" : "none"} />
          {loading ? "ĐANG XỬ LÝ..."
            : !canVote ? "KẾT NỐI VÍ ĐỂ BÌNH CHỌN"
            : isEnded ? "ĐÃ KẾT THÚC"
            : isCurrentMyVote ? "ĐÃ BÌNH CHỌN ĐÔI NÀY"
            : hasVoted ? "BẠN ĐÃ BÌNH CHỌN ĐÔI KHÁC"
            : "BÌNH CHỌN ĐÔI NÀY"}
        </button>
      </div>
    </div>
  );
}

/* Single slide trong carousel */
function SwipeSlide({ option, totalWeight, isWinning, isMyVote }) {
  const [imgError, setImgError] = useState(false);
  const img = getOptionImage(option.name);
  const showFallback = !img || imgError;

  return (
    <div className="flex-shrink-0 w-full snap-center px-1">
      <div className={`relative aspect-square overflow-hidden border-2 ${
        isWinning ? "border-or"
        : isMyVote ? "border-blau-glow"
        : "border-white/10"
      }`}>
        {showFallback ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blau/20 via-grana/15 to-or/10 p-4">
            <div className="font-display text-8xl text-white/40 leading-none">
              {option.name.charAt(0).toUpperCase()}
            </div>
            {img && imgError && (
              <div className="font-mono text-[9px] text-grana-light/80 mt-3 tracking-wider">
                ⚠ KHÔNG TÌM THẤY ẢNH
              </div>
            )}
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={option.name}
            className="w-full h-full object-contain bg-white p-4"
            onError={() => setImgError(true)}
            draggable={false}
          />
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   RICH OPTIONS — grid cho jerseys / players (existing)
   ═══════════════════════════════════════════════════════════════ */
function OptionTile({ opt, totalWeight, isWinning, isMyVote, isProduct, disabled, onClick }) {
  const [imgError, setImgError] = useState(false);
  const pct = totalWeight > 0n ? Number((opt.weight * 10000n) / totalWeight) / 100 : 0;
  const img = getOptionImage(opt.name);
  const showFallback = !img || imgError;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group relative overflow-hidden text-left border-2 transition-all ${
        isWinning ? "border-or"
        : isMyVote ? "border-blau-glow"
        : "border-white/10 hover:border-white/40"
      } ${disabled ? "cursor-default" : ""}`}
    >
      <div className={`relative ${isProduct ? "aspect-square" : "aspect-[3/4]"} overflow-hidden bg-ink-deeper`}>
        {showFallback ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blau/20 via-grana/15 to-or/10 p-4">
            <div className="font-display text-7xl text-white/50 leading-none">
              {opt.name.charAt(0).toUpperCase()}
            </div>
            {img && imgError && (
              <div className="font-mono text-[9px] text-grana-light/80 mt-3 tracking-wider text-center break-all">
                ⚠ KHÔNG TÌM THẤY ẢNH
              </div>
            )}
          </div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img}
              alt={opt.name}
              className={`w-full h-full transition-transform duration-700 group-hover:scale-110 ${
                isProduct ? "object-contain bg-white p-2" : "object-cover"
              }`}
              onError={() => setImgError(true)}
            />
            {!isProduct && (
              <div className="absolute inset-0 bg-gradient-to-t from-ink-deeper via-ink-deeper/30 to-transparent" />
            )}
          </>
        )}

        {isWinning && (
          <div className="absolute top-2 left-2 bg-or text-ink px-2 py-1 flex items-center gap-1 z-10">
            <Trophy size={11} />
            <span className="font-bold text-[10px] tracking-wider">CHIẾN THẮNG</span>
          </div>
        )}
        {isMyVote && !isWinning && (
          <div className="absolute top-2 left-2 bg-blau text-white px-2 py-1 flex items-center gap-1 z-10">
            <Check size={11} />
            <span className="font-bold text-[10px] tracking-wider">ĐÃ CHỌN</span>
          </div>
        )}

        <div className={`absolute bottom-0 inset-x-0 p-3 z-10 ${
          isProduct && !showFallback ? "bg-ink-deeper/95" : ""
        }`}>
          <div className="font-display text-base lg:text-lg leading-tight mb-1.5 line-clamp-2">
            {opt.name}
          </div>
          <div className="flex items-baseline justify-between font-mono text-[10px]">
            <span className="text-white/70">{formatBAR(opt.weight, 0)} BAR</span>
            <span className={`font-bold tabular text-sm ${
              isWinning ? "text-or" : isMyVote ? "text-blau-glow" : "text-white"
            }`}>
              {pct.toFixed(1)}%
            </span>
          </div>
          <div className="mt-1.5 h-1 bg-white/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-700 ${
                isWinning ? "bg-or" : isMyVote ? "bg-blau-glow" : "bg-white/60"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}

function RichOptions({ options, totalWeight, hasVoted, userVote, isEnded, winning, loading, castVote, canVote, isProduct }) {
  const gridCols = options.length <= 4 ? "grid-cols-2"
    : options.length <= 6 ? "grid-cols-2 sm:grid-cols-3"
    : "grid-cols-2 sm:grid-cols-4";

  return (
    <div className={`relative grid ${gridCols} gap-3`}>
      {options.map((opt, i) => (
        <OptionTile
          key={i}
          opt={opt}
          totalWeight={totalWeight}
          isWinning={isEnded && winning && winning.index === i}
          isMyVote={userVote === i}
          isProduct={isProduct}
          disabled={hasVoted || isEnded || loading || !canVote}
          onClick={() => castVote(i)}
        />
      ))}
    </div>
  );
}

function CompactOptions({ options, totalWeight, hasVoted, userVote, isEnded, winning, loading, castVote, canVote }) {
  return (
    <div className="relative space-y-2.5">
      {options.map((opt, i) => {
        const pct = totalWeight > 0n ? Number((opt.weight * 10000n) / totalWeight) / 100 : 0;
        const isWinning = isEnded && winning && winning.index === i;
        const isMyVote = userVote === i;

        return (
          <button
            key={i}
            onClick={() => castVote(i)}
            disabled={hasVoted || isEnded || loading || !canVote}
            className={`group relative w-full text-left overflow-hidden transition-all ${
              hasVoted || isEnded ? "cursor-default" : "hover:bg-white/[0.05]"
            }`}
          >
            <div
              className={`absolute inset-y-0 left-0 transition-all duration-700 ${
                isWinning ? "bg-or/30" : isMyVote ? "bg-blau/30" : "bg-white/[0.04]"
              }`}
              style={{ width: `${pct}%` }}
            />
            <div className="relative flex items-center justify-between px-4 py-3.5 border border-white/[0.06]">
              <div className="flex items-center gap-3">
                {isWinning && <Trophy size={14} className="text-or" />}
                {isMyVote && !isWinning && <Check size={14} className="text-blau-glow" />}
                <span className={`font-bold ${isWinning ? "text-or" : isMyVote ? "text-white" : ""}`}>
                  {opt.name}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-white/40 tabular">{formatBAR(opt.weight, 0)} BAR</span>
                <span className={`font-bold tabular w-12 text-right ${isWinning ? "text-or" : "text-white"}`}>
                  {pct.toFixed(1)}%
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
