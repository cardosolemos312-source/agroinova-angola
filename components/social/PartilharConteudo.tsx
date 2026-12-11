"use client";

import { useState } from "react";

type Props = {
  titulo: string;
  texto?: string;
  url?: string;
};

export default function PartilharConteudo({
  titulo,
  texto,
  url,
}: Props) {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState("");

  function obterLigacao(): string {
    return url
      ? new URL(url, window.location.origin).toString()
      : window.location.href;
  }

  function obterTextoPartilha(): string {
    return [texto, titulo, obterLigacao()].filter(Boolean).join("\n");
  }

  function partilharRede(rede: string) {
    const ligacao = obterLigacao();
    const tituloCodificado = encodeURIComponent(titulo);
    const textoCodificado = encodeURIComponent(
      [texto, titulo].filter(Boolean).join(" ")
    );
    const urlCodificado = encodeURIComponent(ligacao);

    const destinos: Record<string, string> = {
      WhatsApp: `https://wa.me/?text=${encodeURIComponent(obterTextoPartilha())}`,
      Facebook: `https://www.facebook.com/sharer/sharer.php?u=${urlCodificado}`,
      Telegram: `https://t.me/share/url?url=${urlCodificado}&text=${textoCodificado}`,
      LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=${urlCodificado}`,
      X: `https://twitter.com/intent/tweet?text=${textoCodificado}&url=${urlCodificado}`,
      Email: `mailto:?subject=${tituloCodificado}&body=${encodeURIComponent(obterTextoPartilha())}`,
    };

    const destino = destinos[rede];

    if (destino) {
      window.open(destino, "_blank", "noopener,noreferrer");
    }
  }

  async function copiarLigacao() {
    try {
      await navigator.clipboard.writeText(obterLigacao());
      setMensagem("Ligação copiada com sucesso.");
    } catch {
      setMensagem("Não foi possível copiar a ligação neste navegador.");
    }
  }

  async function partilharNativamente() {
    const ligacao = obterLigacao();

    if (typeof navigator.share !== "function") {
      await copiarLigacao();
      return;
    }

    try {
      await navigator.share({
        title: titulo,
        text: texto || titulo,
        url: ligacao,
      });
      setMensagem("Partilha concluída.");
    } catch (erro) {
      if (erro instanceof Error && erro.name === "AbortError") {
        return;
      }

      setMensagem("Não foi possível concluir a partilha.");
    }
  }

  const redes = [
    "WhatsApp",
    "Facebook",
    "Telegram",
    "LinkedIn",
    "X",
    "Email",
  ];

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => {
          setAberto((valor) => !valor);
          setMensagem("");
        }}
        className="inline-flex items-center justify-center rounded-xl border border-green-700 px-4 py-2.5 text-sm font-semibold text-green-800 transition hover:bg-green-50"
      >
        {aberto ? "Fechar partilha" : "Partilhar"}
      </button>

      {aberto && (
        <div className="mt-3 rounded-xl border border-green-100 bg-green-50/60 p-4">
          <p className="mb-3 text-sm font-bold text-green-900">
            Partilhar este conteúdo
          </p>

          <div className="flex flex-wrap gap-2">
            {redes.map((rede) => (
              <button
                key={rede}
                type="button"
                onClick={() => partilharRede(rede)}
                className="rounded-lg border border-green-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-green-600 hover:text-green-800"
              >
                {rede === "Email" ? "E-mail" : rede}
              </button>
            ))}

            <button
              type="button"
              onClick={copiarLigacao}
              className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Copiar ligação
            </button>

            <button
              type="button"
              onClick={partilharNativamente}
              className="rounded-lg border border-green-700 px-3 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-100"
            >
              Mais aplicações
            </button>
          </div>

          {mensagem && (
            <p
              role="status"
              aria-live="polite"
              className="mt-3 text-sm font-medium text-green-800"
            >
              {mensagem}
            </p>
          )}
        </div>
      )}
    </div>
  );
}