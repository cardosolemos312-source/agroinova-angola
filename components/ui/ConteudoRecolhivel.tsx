"use client";

import { useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function ConteudoRecolhivel({ children }: Props) {
  const [expandido, setExpandido] = useState(false);

  return (
    <section>
      <div
        className="relative overflow-hidden"
        style={{ maxHeight: expandido ? "none" : "1000px" }}
      >
        {children}

        {!expandido && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/25 via-white/10 to-transparent"
          />
        )}
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => setExpandido((valor) => !valor)}
          aria-expanded={expandido}
          className="rounded-lg px-5 py-2.5 text-sm font-semibold text-green-800 transition hover:bg-green-50 hover:text-green-950"
        >
          {expandido ? "Ver menos" : "Ler mais"}
        </button>
      </div>
    </section>
  );
}