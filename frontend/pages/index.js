import { useEffect, useState } from "react";
import { useWallet } from "../hooks/useWallet";
import { getBarToken, formatBAR } from "../utils/contracts";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import ClaimPanel from "../components/ClaimPanel";
import NewsSection from "../components/NewsSection";
import Footer from "../components/Footer";

export default function HomePage() {
  const wallet = useWallet();
  const [barBalance, setBarBalance] = useState("0");

  useEffect(() => {
    loadBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.account, wallet.provider]);

  async function loadBalance() {
    if (!wallet.account || !wallet.provider) return;
    try {
      const bar = getBarToken(wallet.provider);
      const bal = await bar.balanceOf(wallet.account);
      setBarBalance(formatBAR(bal, 0));
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <>
      <Navbar wallet={wallet} />
      <main>
        <Hero wallet={wallet} barBalance={barBalance} />

        {/* NEWS SECTION — bài viết về CLB */}
        <NewsSection />

        {/* CLAIM SECTION — nhận 100 BAR */}
        <ClaimPanel wallet={wallet} onSuccess={loadBalance} />
      </main>
      <Footer />
    </>
  );
}
