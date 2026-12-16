import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import { CoinMark } from "../components/ui/Kit";
import { primaryBtnClass } from "../components/ui/styles";

export default function NotFoundPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-canvas px-6 text-center">
      <div aria-hidden className="bg-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative max-w-md">
        <div className="flex items-center justify-center gap-3 font-display text-8xl font-extrabold text-ink sm:text-9xl">
          <span>4</span>
          <motion.span
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="inline-block"
          >
            <CoinMark size={92} />
          </motion.span>
          <span>4</span>
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold text-ink">Cette page s'est évaporée 💸</h1>
        <p className="mt-2 text-muted">
          L'adresse demandée n'existe pas ou a été déplacée. Revenez à l'accueil pour retrouver vos caisses.
        </p>
        <Link to="/" className={`${primaryBtnClass} mt-8`}>
          <ArrowLeft size={18} /> Retour à l'accueil
        </Link>
      </div>
    </main>
  );
}
