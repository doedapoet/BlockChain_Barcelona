import { useWallet } from "../hooks/useWallet";
import Navbar from "../components/Navbar";
import ProposalList from "../components/ProposalList";
import Footer from "../components/Footer";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function VotePage() {
  const wallet = useWallet();

  return (
    <>
      <Navbar wallet={wallet} />
      <main className="min-h-screen bg-spotlight">
        <section className="relative pt-20 pb-16 overflow-hidden">
          <div className="absolute inset-0 bg-pitch opacity-20" />
          <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-extra-wide text-grana font-bold">
                — GOVERNANCE / ALL PROPOSALS
              </span>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-6 mb-2">
              <h1 className="font-display text-6xl lg:text-8xl tracking-extra-tight leading-[0.9]">
                THE <span className="text-or">VOTE</span>.
              </h1>
              <Link
                href="/create-proposal"
                className="group flex items-center gap-2 bg-or text-ink px-6 py-3 font-bold tracking-wider text-sm hover:bg-or-light transition-colors"
              >
                <Plus size={16} />
                NEW PROPOSAL
              </Link>
            </div>
            <p className="mt-6 font-serif italic text-xl text-white/60 max-w-2xl">
              Every BAR token is a vote. Every vote is recorded on chain.
              Transparent. Final.
            </p>
          </div>
        </section>

        <section className="relative pb-32">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <ProposalList wallet={wallet} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
