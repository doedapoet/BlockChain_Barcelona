import { useEffect, useState } from "react";
import { getVoting } from "../utils/contracts";
import ProposalCard from "./ProposalCard";
import { FileText } from "lucide-react";

export default function ProposalList({ wallet, limit }) {
  const [count, setCount] = useState(null);

  useEffect(() => {
    if (!wallet.provider) return;
    (async () => {
      try {
        const voting = getVoting(wallet.provider);
        const c = await voting.numberOfProposals();
        setCount(Number(c));
      } catch (e) {
        console.error(e);
        setCount(0);
      }
    })();
  }, [wallet.provider]);

  if (count === null) {
    return (
      <div className="grid lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="glass corner-cut h-96 shimmer" />
        ))}
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="border border-white/10 p-16 text-center">
        <FileText className="w-12 h-12 mx-auto text-white/20 mb-4" />
        <h3 className="font-display text-2xl mb-2">NO PROPOSALS YET</h3>
        <p className="font-serif italic text-white/60">
          The pitch is empty. Be the first to propose.
        </p>
      </div>
    );
  }

  const ids = [...Array(count).keys()].reverse();
  const display = limit ? ids.slice(0, limit) : ids;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {display.map((id, i) => (
        <ProposalCard key={id} proposalId={id} wallet={wallet} index={i} />
      ))}
    </div>
  );
}
