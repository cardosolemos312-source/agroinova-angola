"use client";

import { useState } from "react";

type Props = {
  titulo: string;
  descricao: string;
  url: string;
};

export default function PartilharRegisto({ titulo, descricao, url }: Props) {
  const [copiado, setCopiado] = useState(false);
  const encodedUrl = encodeURIComponent(url);

  async function copiarLigacao() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">Partilhar este conteúdo</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={copiarLigacao} className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white">
          {copiado ? "Ligação copiada" : "Copiar ligação"}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${titulo} - ${descricao}\n${url}`)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-4 py-2 text-sm font-semibold">WhatsApp</a>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-4 py-2 text-sm font-semibold">Facebook</a>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-4 py-2 text-sm font-semibold">LinkedIn</a>
        <a href={`https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(titulo)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-4 py-2 text-sm font-semibold">Telegram</a>
      </div>
    </section>
  );
}