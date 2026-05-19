import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { NEWS_ARTICLES } from "../utils/newsData";

export default function NewsSection() {
  const featured = NEWS_ARTICLES.find((a) => a.featured) || NEWS_ARTICLES[0];
  const rest = NEWS_ARTICLES.filter((a) => a.id !== featured.id);

  return (
    <section className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-pitch opacity-10" />
      <div className="absolute right-0 top-1/4 w-[500px] h-[500px] bg-grana/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute left-0 bottom-1/4 w-[400px] h-[400px] bg-blau/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section header */}
        <div className="grid lg:grid-cols-12 gap-8 mb-24">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 mb-8">
              <span className="h-px w-12 bg-or" />
              <span className="font-mono text-xs tracking-extra-wide text-or font-bold">
                TIN MỚI TỪ CAMP NOU
              </span>
            </div>
            <h2 className="font-display text-7xl lg:text-9xl tracking-extra-tight leading-[0.85]">
              NEWS
            </h2>
          </div>
          <div className="lg:col-span-6 lg:pt-12">
            <p className="font-serif text-3xl lg:text-4xl text-white/75 italic leading-snug max-w-2xl">
              Những câu chuyện sân cỏ được kể bằng tinh thần blaugrana.
            </p>
          </div>
        </div>

        {/* FEATURED ARTICLE */}
        <FeaturedArticle article={featured} />

        {/* Divider */}
        <div className="my-20 grid grid-cols-12 items-center gap-4">
          <span className="col-span-5 h-px bg-white/10" />
          <span className="col-span-2 font-mono text-[10px] tracking-extra-wide text-white/40 text-center">
            ◆ TIN TỨC ◆
          </span>
          <span className="col-span-5 h-px bg-white/10" />
        </div>

        {/* Grid of articles */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
          {rest.map((a, i) => (
            <TextCard key={a.id} article={a} index={i} number={i + 2} />
          ))}
        </div>

        {/* View all */}
        <div className="mt-24 flex justify-center">
          <a
            href="https://vnexpress.net/chu-de/barcelona-68"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 px-10 py-5 border border-white/20 hover:bg-white/5 font-bold tracking-wider text-base transition-colors"
          >
            XEM THÊM
            <ArrowUpRight size={18} className="group-hover:rotate-45 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}

function FeaturedArticle({ article }) {
  return (
    <Link href={`/news/${article.slug}`} className="group block">
      <article className="relative border-y-2 border-or py-16 lg:py-24 overflow-hidden">
        <div className="absolute -right-8 top-1/2 -translate-y-1/2 font-display text-[clamp(200px,30vw,500px)] leading-none text-or/[0.06] select-none pointer-events-none">
          01
        </div>

        <div className="relative grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="inline-block bg-or text-ink px-3 py-1.5 font-bold text-xs tracking-extra-wide w-fit">
              {article.category}
            </div>
            <div className="space-y-2">
              <div className="font-mono text-[11px] text-white/40 tracking-wider uppercase">Ngày</div>
              <div className="font-display text-2xl text-white tabular">{article.date}</div>
            </div>
            <div className="space-y-2">
              <div className="font-mono text-[11px] text-white/40 tracking-wider uppercase">Thời gian đọc</div>
              <div className="flex items-center gap-2 text-white">
                <Clock size={16} />
                <span className="font-bold">{article.readTime}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-mono text-[11px] text-white/40 tracking-wider uppercase">Tác giả</div>
              <div className="font-bold text-white">{article.author}</div>
              <div className="font-mono text-xs text-white/40">— {article.source}</div>
            </div>
          </div>

          <div className="lg:col-span-9">
            <h3 className="font-display text-5xl md:text-6xl lg:text-8xl tracking-extra-tight leading-[0.9] mb-10 text-balance group-hover:text-or transition-colors">
              {article.title}
            </h3>
            <p className="font-serif italic text-2xl lg:text-3xl text-white/80 leading-snug mb-10 text-pretty max-w-3xl">
              {article.excerpt}
            </p>
            <div className="inline-flex items-center gap-3 font-bold text-or tracking-wider text-lg">
              XEM THÊM
              <ArrowUpRight size={22} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

function TextCard({ article, index, number }) {
  return (
    <Link href={`/news/${article.slug}`} className="group block">
      <article
        className="relative border-l-2 border-white/10 hover:border-or pl-6 transition-colors animate-fade-up"
        style={{ animationDelay: `${index * 0.1}s` }}
      >
        <div className="font-display text-or text-3xl mb-4 tabular">
          {String(number).padStart(2, "0")}
        </div>

        <div className="inline-block bg-white/5 text-or border border-or/30 px-2.5 py-1 font-bold text-[10px] tracking-extra-wide mb-5">
          {article.category}
        </div>

        <h3 className="font-display text-3xl lg:text-4xl tracking-extra-tight leading-[1.02] mb-5 text-balance group-hover:text-or transition-colors">
          {article.title}
        </h3>

        <p className="font-serif italic text-white/65 text-lg leading-snug text-pretty line-clamp-3 mb-6">
          {article.excerpt}
        </p>

        <div className="flex items-center justify-between pt-5 border-t border-white/5">
          <div className="font-mono text-xs text-white/40 tracking-wider">
            {article.date} · {article.readTime}
          </div>
          <ArrowUpRight
            size={18}
            className="text-white/30 group-hover:text-or group-hover:translate-x-1 group-hover:-translate-y-1 transition-all"
          />
        </div>
      </article>
    </Link>
  );
}
