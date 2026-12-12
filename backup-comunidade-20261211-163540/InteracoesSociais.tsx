"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ConteudoTipo = "noticia" | "cultura" | "produto";

type Comentario = {
  id: string;
  utilizador_id: string;
  comentario_pai_id: string | null;
  texto: string;
  estado: string;
  criado_em: string;
};

type Props = {
  conteudoTipo: ConteudoTipo;
  conteudoId: string;
};

export default function InteracoesSociais({
  conteudoTipo,
  conteudoId,
}: Props) {
  const supabase = useMemo(() => createClient(), []);

  const [utilizadorId, setUtilizadorId] = useState<string | null>(null);
  const [gostos, setGostos] = useState(0);
  const [gostou, setGostou] = useState(false);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [avaliacoes, setAvaliacoes] = useState(0);
  const [media, setMedia] = useState(0);
  const [minhaAvaliacao, setMinhaAvaliacao] = useState(0);
  const [texto, setTexto] = useState("");
  const [respostaPara, setRespostaPara] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aEnviar, setAEnviar] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const carregar = useCallback(async () => {
    setCarregando(true);

    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id ?? null;
    setUtilizadorId(userId);

    const [gostosResult, comentariosResult, avaliacoesResult] =
      await Promise.all([
        supabase
          .from("agro_interacoes")
          .select("id, utilizador_id")
          .eq("conteudo_tipo", conteudoTipo)
          .eq("conteudo_id", conteudoId)
          .eq("tipo", "gosto"),

        supabase
          .from("agro_comentarios")
          .select(
            "id, utilizador_id, comentario_pai_id, texto, estado, criado_em"
          )
          .eq("conteudo_tipo", conteudoTipo)
          .eq("conteudo_id", conteudoId)
          .order("criado_em", { ascending: true }),

        supabase
          .from("agro_avaliacoes")
          .select("classificacao, utilizador_id")
          .eq("conteudo_tipo", conteudoTipo)
          .eq("conteudo_id", conteudoId),
      ]);

    if (!gostosResult.error && gostosResult.data) {
      setGostos(gostosResult.data.length);
      setGostou(
        !!userId &&
          gostosResult.data.some((item) => item.utilizador_id === userId)
      );
    }

    if (!comentariosResult.error && comentariosResult.data) {
      setComentarios(comentariosResult.data as Comentario[]);
    }

    if (!avaliacoesResult.error && avaliacoesResult.data) {
      const lista = avaliacoesResult.data;
      const total = lista.reduce(
        (soma, item) => soma + Number(item.classificacao),
        0
      );

      setAvaliacoes(lista.length);
      setMedia(lista.length ? total / lista.length : 0);

      const minha = userId
        ? lista.find((item) => item.utilizador_id === userId)
        : null;

      setMinhaAvaliacao(minha ? Number(minha.classificacao) : 0);
    }

    setCarregando(false);
  }, [supabase, conteudoTipo, conteudoId]);

  useEffect(() => {
    void carregar();

    const { data } = supabase.auth.onAuthStateChange(() => {
      void carregar();
    });

    return () => data.subscription.unsubscribe();
  }, [carregar, supabase]);

  async function alternarGosto() {
    setMensagem("");

    if (!utilizadorId) {
      setMensagem("Inicia sessão para gostar desta publicação.");
      return;
    }

    if (gostou) {
      const { error } = await supabase
        .from("agro_interacoes")
        .delete()
        .eq("conteudo_tipo", conteudoTipo)
        .eq("conteudo_id", conteudoId)
        .eq("tipo", "gosto")
        .eq("utilizador_id", utilizadorId);

      if (error) {
        setMensagem("Não foi possível retirar o gosto.");
        return;
      }
    } else {
      const { error } = await supabase.from("agro_interacoes").insert({
        utilizador_id: utilizadorId,
        conteudo_tipo: conteudoTipo,
        conteudo_id: conteudoId,
        tipo: "gosto",
      });

      if (error) {
        setMensagem("Não foi possível registar o gosto.");
        return;
      }
    }

    await carregar();
  }

  async function enviarComentario(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensagem("");

    if (!utilizadorId) {
      setMensagem("Inicia sessão para comentar.");
      return;
    }

    const textoLimpo = texto.trim();

    if (!textoLimpo || textoLimpo.length > 3000) {
      setMensagem("O comentário deve ter entre 1 e 3000 caracteres.");
      return;
    }

    setAEnviar(true);

    const { error } = await supabase.from("agro_comentarios").insert({
      utilizador_id: utilizadorId,
      conteudo_tipo: conteudoTipo,
      conteudo_id: conteudoId,
      comentario_pai_id: respostaPara,
      texto: textoLimpo,
    });

    setAEnviar(false);

    if (error) {
      setMensagem(
        "Não foi possível enviar. Confirma a sessão e tenta novamente."
      );
      return;
    }

    setTexto("");
    setRespostaPara(null);
    setMensagem("Comentário enviado. Aguarda a aprovação da equipa.");
    await carregar();
  }

  async function avaliar(classificacao: number) {
    setMensagem("");

    if (!utilizadorId) {
      setMensagem("Inicia sessão para avaliar.");
      return;
    }

    const { error } = await supabase.from("agro_avaliacoes").upsert(
      {
        utilizador_id: utilizadorId,
        conteudo_tipo: conteudoTipo,
        conteudo_id: conteudoId,
        classificacao,
      },
      { onConflict: "utilizador_id,conteudo_tipo,conteudo_id" }
    );

    if (error) {
      setMensagem("Não foi possível guardar a avaliação.");
      return;
    }

    setMensagem("Avaliação registada.");
    await carregar();
  }

  const principais = comentarios.filter(
    (comentario) => !comentario.comentario_pai_id
  );

  function formatarData(data: string) {
    return new Intl.DateTimeFormat("pt-PT", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(data));
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-slate-900">
        Participação da comunidade
      </h2>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={alternarGosto}
          className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
            gostou
              ? "border-green-700 bg-green-50 text-green-800"
              : "border-slate-300 text-slate-700 hover:bg-slate-50"
          }`}
        >
          {gostou ? "Gostaste" : "Gosto"} ({gostos})
        </button>

        <div className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            {media.toFixed(1)} / 5
          </span>
          {" · "}
          {avaliacoes} {avaliacoes === 1 ? "avaliação" : "avaliações"}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-slate-800">
          Avalia esta publicação
        </p>
        <div className="mt-2 flex gap-2" aria-label="Avaliação de 1 a 5">
          {[1, 2, 3, 4, 5].map((estrela) => (
            <button
              key={estrela}
              type="button"
              onClick={() => void avaliar(estrela)}
              aria-label={`${estrela} estrelas`}
              aria-pressed={minhaAvaliacao === estrela}
              className={`text-3xl transition ${
                estrela <= minhaAvaliacao
                  ? "text-amber-500"
                  : "text-slate-300 hover:text-amber-400"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 border-t border-slate-200 pt-6">
        <h3 className="text-lg font-bold text-slate-900">
          Comentários ({principais.length})
        </h3>

        <form onSubmit={enviarComentario} className="mt-4 space-y-3">
          {respostaPara && (
            <div className="flex items-center justify-between rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
              <span>A responder a um comentário</span>
              <button
                type="button"
                onClick={() => setRespostaPara(null)}
                className="font-semibold underline"
              >
                Cancelar
              </button>
            </div>
          )}

          <textarea
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            rows={3}
            maxLength={3000}
            placeholder="Partilha a tua opinião..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {texto.length}/3000 caracteres
            </span>
            <button
              type="submit"
              disabled={aEnviar || !texto.trim()}
              className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {aEnviar ? "A enviar..." : "Enviar comentário"}
            </button>
          </div>
        </form>

        {mensagem && (
          <p className="mt-3 text-sm text-slate-600" role="status">
            {mensagem}
          </p>
        )}

        {carregando ? (
          <p className="mt-5 text-sm text-slate-500">
            A carregar participação...
          </p>
        ) : principais.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            Ainda não existem comentários aprovados. Sê o primeiro a participar.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {principais.map((comentario) => {
              const respostas = comentarios.filter(
                (item) => item.comentario_pai_id === comentario.id
              );

              return (
                <article
                  key={comentario.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800">
                      Membro AGROINOVA
                    </span>
                    <time className="text-xs text-slate-500">
                      {formatarData(comentario.criado_em)}
                    </time>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {comentario.texto}
                  </p>

                  {comentario.utilizador_id === utilizadorId &&
                    comentario.estado === "pendente" && (
                      <p className="mt-2 text-xs font-medium text-amber-700">
                        Pendente de aprovação
                      </p>
                    )}

                  {comentario.estado === "aprovado" && utilizadorId && (
                    <button
                      type="button"
                      onClick={() => {
                        setRespostaPara(comentario.id);
                        setMensagem("");
                      }}
                      className="mt-3 text-xs font-semibold text-green-800 hover:underline"
                    >
                      Responder
                    </button>
                  )}

                  {respostas.map((resposta) => (
                    <div
                      key={resposta.id}
                      className="mt-4 border-l-2 border-green-200 pl-4"
                    >
                      <p className="text-xs font-semibold text-slate-700">
                        Membro AGROINOVA
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {resposta.texto}
                      </p>
                      <time className="mt-1 block text-xs text-slate-400">
                        {formatarData(resposta.criado_em)}
                      </time>
                    </div>
                  ))}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}