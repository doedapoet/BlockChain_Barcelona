import { Facebook, Twitter, Instagram, Youtube, Globe } from "lucide-react";

const SOCIAL_LINKS = [
  { name: "Facebook", href: "https://www.facebook.com/fcbarcelona", Icon: Facebook },
  { name: "Twitter", href: "https://twitter.com/FCBarcelona", Icon: Twitter },
  { name: "Instagram", href: "https://www.instagram.com/fcbarcelona", Icon: Instagram },
  { name: "YouTube", href: "https://www.youtube.com/@FCBarcelona", Icon: Youtube },
  { name: "Fanpage", href: "https://www.fcbarcelona.com", Icon: Globe },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 mt-32 overflow-hidden">
      <div className="absolute inset-x-0 -bottom-16 select-none pointer-events-none">
        <div className="font-display text-[clamp(8rem,22vw,24rem)] tracking-extra-tight text-center leading-none text-white/[0.025]">
          VISCA BARÇA
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 py-24">
        {/* Top — Social media CTA */}
        <div className="grid lg:grid-cols-12 gap-10 mb-20 pb-16 border-b border-white/10">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-12 bg-or" />
              <span className="font-mono text-xs tracking-extra-wide text-or font-bold">
                BARÇELONA FOOTBALL CLUB
              </span>
            </div>
            <h3 className="font-display text-5xl lg:text-7xl tracking-extra-tight leading-[0.9]">
              JOIN THE
              <br />
              <span className="text-or">CULÉS</span>
              <br />
              <span className="font-serif italic font-normal text-white/80">Community.</span>
            </h3>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <p className="font-serif italic text-2xl lg:text-3xl text-white/70 leading-snug max-w-xl">
              Follow us! 
            </p>

            {/* Social links */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {SOCIAL_LINKS.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-3 p-5 border border-white/10 hover:border-or hover:bg-or/5 transition-all"
                >
                  <Icon
                    size={28}
                    className="text-white/70 group-hover:text-or transition-colors"
                  />
                  <span className="font-mono text-[11px] tracking-extra-wide text-white/50 group-hover:text-white transition-colors text-center">
                    {name.toUpperCase()}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Middle — Info columns */}
        <div className="grid lg:grid-cols-3 gap-12 mb-16">
          <div>
            <div className="font-display text-3xl mb-5">BAR · FAN TOKEN</div>
            <p className="font-serif italic text-white/55 leading-relaxed text-lg max-w-sm">
              CÔNG NGHỆ BLOCKCHAIN - TÌM HIỂU VÀ TRIỂN KHAI ỨNG DỤNG CÁC TIÊU CHUẨN ETHEREUM REQUEST FOR COMMENTS
            </p>
          </div>

          <div>
            <div className="font-mono text-xs tracking-extra-wide text-or mb-5">
              ◆ GIAO THỨC
            </div>
            <ul className="space-y-3 text-base">
              <li className="flex items-center gap-3">
                <span className="text-white/40 w-32">Chuẩn</span>
                <span className="font-mono font-bold">ERC-20</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-white/40 w-32">Mạng</span>
                <span className="font-mono font-bold">Hardhat 31337</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-white/40 w-32">Ký hiệu</span>
                <span className="font-mono font-bold text-or">BAR</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-white/40 w-32">Mỗi lần nhận</span>
                <span className="font-mono font-bold">100 BAR</span>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-mono text-xs tracking-extra-wide text-or mb-5">
              ◆ CÔNG NGHỆ
            </div>
            <ul className="space-y-3 text-base font-bold text-white/75">
              <li>Solidity · OpenZeppelin v5</li>
              <li>Hardhat · Ethers v6</li>
              <li>Next.js 14 · TailwindCSS</li>
              <li>MetaMask · ethers.js</li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-10 border-t border-white/5 text-sm font-mono text-white/30">
          <div className="tracking-wider">
            © {new Date().getFullYear()} · BÁO CÁO CÔNG NGHỆ BLOCKCHAIN
          </div>
          <div className="flex items-center gap-4 tracking-wider">
            <span>MÉS QUE UN CLUB</span>
            <span className="text-or">◆</span>
            <span>EST. 1899</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
