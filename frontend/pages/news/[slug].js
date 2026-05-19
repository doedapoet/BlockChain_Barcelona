import { useRouter } from "next/router";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, User, ArrowUpRight, ExternalLink } from "lucide-react";
import { useWallet } from "../../hooks/useWallet";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { NEWS_ARTICLES, getArticleBySlug } from "../../utils/newsData";

export default function NewsDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const wallet = useWallet();

  const article = slug ? getArticleBySlug(slug) : null;

  if (!article && router.isReady) {
    return (
      <>
        <Navbar wallet={wallet} />
        <main className="min-h-screen bg-spotlight flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <h1 className="font-display text-6xl mb-4">404</h1>
            <p className="font-serif italic text-white/60 mb-8">
              Không tìm thấy bài viết
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-or text-ink font-bold tracking-wider hover:bg-or-light"
            >
              <ArrowLeft size={16} /> VỀ TRANG CHỦ
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!article) return null;

  const related = NEWS_ARTICLES.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <>
      <Navbar wallet={wallet} />
      <main>
        {/* HERO — text-only, Transfermarkt-style clean header */}
        <section className="relative bg-spotlight pt-12 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-pitch opacity-15 pointer-events-none" />
          <div className="absolute right-0 top-1/4 w-[600px] h-[600px] bg-grana/8 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute left-0 bottom-0 w-[400px] h-[400px] bg-blau/8 blur-[100px] rounded-full pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-6 lg:px-10">
            {/* Back link */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 mb-12 font-mono text-xs tracking-wider text-white/60 hover:text-or transition-colors"
            >
              <ArrowLeft size={14} /> VỀ TRANG CHỦ
            </Link>

            {/* Category */}
            <div className="inline-block bg-or text-ink px-4 py-2 font-bold text-xs tracking-extra-wide mb-10">
              {article.category}
            </div>

            {/* Title — MASSIVE */}
            <h1 className="font-display text-5xl lg:text-8xl tracking-extra-tight leading-[0.9] text-balance max-w-4xl mb-10">
              {article.title}
            </h1>

            {/* Excerpt */}
            <p className="font-serif italic text-2xl lg:text-3xl text-white/80 leading-snug max-w-3xl text-pretty">
              {article.excerpt}
            </p>
          </div>
        </section>

        {/* META BAR */}
        <section className="border-y border-white/10 bg-ink-deeper">
          <div className="max-w-5xl mx-auto px-6 lg:px-10 py-6">
            <div className="flex flex-wrap items-center gap-6 lg:gap-10 font-mono text-xs lg:text-sm tracking-wider text-white/60">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-or" />
                <span>{article.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-or" />
                <span>{article.readTime} ĐỌC</span>
              </div>
              <div className="flex items-center gap-2">
                <User size={14} className="text-or" />
                <span>TÁC GIẢ: {article.author.toUpperCase()}</span>
              </div>
              <div className="ml-auto text-white/40">
                NGUỒN: <span className="text-white/70">{article.source}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ARTICLE BODY */}
        <article className="py-20 lg:py-28">
          <div className="max-w-3xl mx-auto px-6 lg:px-10">
            <div className="space-y-7">
              {article.content.map((paragraph, i) => (
                <p
                  key={i}
                  className="text-lg lg:text-xl text-white/85 leading-relaxed text-pretty"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* External source link — Transfermarkt */}
            <div className="mt-16 pt-12 border-t border-white/10">
              <div className="font-mono text-xs tracking-extra-wide text-or font-bold mb-4">
              </div>
              <a
                href="https://www.laliga.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-or text-ink font-bold tracking-wider text-sm hover:bg-or-light transition-colors"
              >
                XEM TRÊN
                <ExternalLink size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
              <p className="mt-5 font-mono text-xs text-white/40 leading-relaxed">
                Nội dung tổng hợp cho mục đích học tập. Bản quyền
                nội dung gốc thuộc về {article.source}.
              </p>
            </div>
          </div>
        </article>

        {/* RELATED ARTICLES */}
        <section className="py-24 border-t border-white/10 bg-ink-deeper/50">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-3 mb-10">
              <span className="h-px w-12 bg-or" />
              <span className="font-mono text-xs tracking-extra-wide text-or font-bold">
                TIN TỨC LIÊN QUAN
              </span>
            </div>
            <h2 className="font-display text-5xl lg:text-7xl tracking-extra-tight leading-[0.9] mb-14">
              TIN KHÁC TỪ <span className="text-or">BARÇA</span>.
            </h2>

            <div className="grid md:grid-cols-3 gap-x-10 gap-y-12">
              {related.map((a, i) => (
                <Link
                  key={a.id}
                  href={`/news/${a.slug}`}
                  className="group block"
                >
                  <article className="border-l-2 border-white/10 group-hover:border-or pl-6 transition-colors">
                    <div className="font-display text-or text-2xl mb-3 tabular">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="inline-block bg-white/5 text-or border border-or/30 px-2.5 py-1 font-bold text-[10px] tracking-extra-wide mb-4">
                      {a.category}
                    </div>
                    <h3 className="font-display text-2xl lg:text-3xl tracking-extra-tight leading-[1.05] group-hover:text-or transition-colors text-balance mb-3">
                      {a.title}
                    </h3>
                    <div className="font-mono text-[11px] text-white/40 tracking-wider">
                      {a.date} · {a.readTime}
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
