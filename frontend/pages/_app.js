import "../styles/globals.css";
import { Toaster } from "react-hot-toast";
import Head from "next/head";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>BAR · Barcelona Fan Token</title>
        <meta name="description" content="The official fan token of Cules — built on Ethereum." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Component {...pageProps} />
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#06090F",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0",
            fontSize: "14px",
            fontFamily: "Manrope, sans-serif",
            fontWeight: "500",
            padding: "14px 18px",
            boxShadow: "0 20px 60px -10px rgba(0,77,152,0.3)",
          },
          success: {
            iconTheme: { primary: "#EDBB00", secondary: "#06090F" },
          },
          error: {
            iconTheme: { primary: "#D11A5E", secondary: "#06090F" },
          },
        }}
      />
    </>
  );
}
