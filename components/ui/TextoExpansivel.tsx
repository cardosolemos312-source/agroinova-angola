"use client";

import { useState } from "react";

type Props = {
  texto: string;
  className?: string;
  limite?: number;
};

export default function TextoExpansivel({
  texto,
  className = "",
  limite = 320,
}: Props) {
  const [expandido, setExpandido] = useState(false);
  const temMais = texto.length > limite;

  return (
    <div>
      <div
        className={className}
        style={
          temMais && !expandido
            ? {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 4,
                overflow: "hidden",
              }
            : undefined
        }
      >
        {texto}
      </div>

      {temMais && (
        <button
          type="button"
          onClick={() => setExpandido(!expandido)}
          aria-expanded={expandido}
          className="mt-2 text-sm font-semibold text-green-800 hover:text-green-950 hover:underline"
        >
          {expandido ? "Ver menos" : "Ler mais"}
        </button>
      )}
    </div>
  );
}