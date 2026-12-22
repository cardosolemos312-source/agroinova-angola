"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ConteudoTipo = "noticia" | "cultura" | "pecuaria" | "produto" | "evento_agroacademia" | "levantamento" | "tecnico";
type AlvoTipo = ConteudoTipo | "comentario";
type Reacao = "gosto" | "adoro" | "haha" | "uau" | "triste" | "apoio";

type Comentario = {
  id: string;
  utilizador_id: string;
  comentario_pai_id: string | null;
  texto: string;
  estado: string;
  criado_em: string;
};

type Interacao = {
  id: string;
  utilizador_id: string;
  conteudo_tipo: string;
  conteudo_id: string;
  tipo: Reacao;
};

type Props = {
  conteudoTipo: ConteudoTipo;
  conteudoId: string;
};

const reacoes: { tipo: Reacao; emoji: string; nome: string }[] = [
  { tipo: "gosto", emoji: "👍", nome: "Gostei" },
  { tipo: "adoro", emoji: "❤️", nome: "Adoro" },
  { tipo: "haha", emoji: "😂", nome: "Engraçado" },
  { tipo: "uau", emoji: "😮", nome: "Surpreendido" },
  { tipo: "triste", emoji: "😢", nome: "Triste" },
  { tipo: "apoio", emoji: "👏", nome: "Apoio" },
];

export default function InteracoesSociais({
  conteudoTipo,
  conteudoId,
}: Props) {
  const supabase = useMemo(() => createClient(), []);

  const [utilizadorId, setUtilizadorId] = useState<string | null>(null);
  const [interacoes, setInteracoes] = useState<Interacao[]>([]);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [nomesUtilizadores, setNomesUtilizadores] = useState<Record<string, string>>({});
  const [avaliacoes, setAvaliacoes] = useState(0);
  const [media, setMedia] = useState(0);
  const [minhaAvaliacao, setMinhaAvaliacao] = useState(0);
  const [texto, setTexto] = useState("");
  const [respostaPara, setRespostaPara] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aEnviar, setAEnviar] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [comentarioEmEdicao, setComentarioEmEdicao] = useState<string | null>(null);
  const [textoEdicao, setTextoEdicao] = useState("");
  const [aGuardarEdicao, setAGuardarEdicao] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);

    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id ?? null;
    setUtilizadorId(userId);

    const [comentariosResult, avaliacoesResult, interacoesResult] =
      await Promise.all([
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

        supabase
          .from("agro_interacoes")
          .select("id, utilizador_id, conteudo_tipo, conteudo_id, tipo")
          .eq("conteudo_tipo", conteudoTipo)
          .eq("conteudo_id", conteudoId),
      ]);

    const listaComentarios =
      !comentariosResult.error && comentariosResult.data
        ? (comentariosResult.data as Comentario[])
        : [];

    setComentarios(listaComentarios);

    const idsUtilizadores = [...new Set(listaComentarios.map((item) => item.utilizador_id))];

    if (idsUtilizadores.length > 0) {
      const { data: perfis, error: erroPerfis } = await supabase
        .from("agro_perfis")
        .select("utilizador_id, nome")
        .in("utilizador_id", idsUtilizadores);

      if (!erroPerfis && perfis) {
        setNomesUtilizadores(
          Object.fromEntries(perfis.map((perfil) => [perfil.utilizador_id, perfil.nome]))
        );
      }
    } else {
      setNomesUtilizadores({});
    }

    let reacoesComentarios: Interacao[] = [];

    if (listaComentarios.length > 0) {
      const ids = listaComentarios.map((item) => item.id);

      const { data, error } = await supabase
        .from("agro_interacoes")
        .select("id, utilizador_id, conteudo_tipo, conteudo_id, tipo")
        .eq("conteudo_tipo", "comentario")
        .in("conteudo_id", ids);

      if (!error && data) {
        reacoesComentarios = data as Interacao[];
      }
    }

    const reacoesPublicacao =
      !interacoesResult.error && interacoesResult.data
        ? (interacoesResult.data as Interacao[])
        : [];

    setInteracoes([...reacoesPublicacao, ...reacoesComentarios]);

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

  function pedirAutenticacao() {
    const destino =
      `${window.location.pathname}${window.location.search}${window.location.hash}`;

    window.location.href =
      `/comunidade/entrar?redirect=${encodeURIComponent(destino)}`;
  }

  async function alternarReacao(
    alvoTipo: AlvoTipo,
    alvoId: string,
    novaReacao: Reacao
  ) {
    setMensagem("");

    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id ?? null;

    if (!userId) {
      pedirAutenticacao();
      return;
    }

    const existente = interacoes.find(
      (item) =>
        item.utilizador_id === userId &&
        item.conteudo_tipo === alvoTipo &&
        item.conteudo_id === alvoId
    );

    if (existente && existente.tipo === novaReacao) {
      const { error } = await supabase
        .from("agro_interacoes")
        .delete()
        .eq("id", existente.id)
        .eq("utilizador_id", userId);

      if (error) {
        setMensagem("Não foi possível retirar a reação.");
        return;
      }
    } else {
      if (existente) {
        const { error: erroRemocao } = await supabase
          .from("agro_interacoes")
          .delete()
          .eq("id", existente.id)
          .eq("utilizador_id", userId);

        if (erroRemocao) {
          setMensagem("Não foi possível alterar a reação.");
          return;
        }
      }

      const { error } = await supabase.from("agro_interacoes").insert({
        utilizador_id: userId,
        conteudo_tipo: alvoTipo,
        conteudo_id: alvoId,
        tipo: novaReacao,
      });

      if (error) {
        setMensagem("Não foi possível registar a reação.");
        await carregar();
        return;
      }
    }

    await carregar();
  }

  function renderizarReacoes(alvoTipo: AlvoTipo, alvoId: string) {
    const minhas = interacoes.find(
      (item) =>
        item.utilizador_id === utilizadorId &&
        item.conteudo_tipo === alvoTipo &&
        item.conteudo_id === alvoId
    );

    return (
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {reacoes.map((reacao) => {
          const total = interacoes.filter(
            (item) =>
              item.conteudo_tipo === alvoTipo &&
              item.conteudo_id === alvoId &&
              item.tipo === reacao.tipo
          ).length;

          const selecionada = minhas?.tipo === reacao.tipo;

          return (
            <button
              key={reacao.tipo}
              type="button"
              title={reacao.nome}
              aria-label={`${reacao.nome}: ${total}`}
              aria-pressed={selecionada}
              onClick={() =>
                void alternarReacao(alvoTipo, alvoId, reacao.tipo)
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-sm transition ${
                selecionada
                  ? "border-green-700 bg-green-50 text-green-900"
                  : "border-slate-200 bg-white text-slate-600 hover:border-green-400 hover:bg-green-50"
              }`}
            >
              <span>{reacao.emoji}</span>
              {total > 0 && (
                <span className="text-xs font-semibold tabular-nums">
                  {total}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  async function enviarComentario(
    evento: React.FormEvent<HTMLFormElement>
  ) {
    evento.preventDefault();
    setMensagem("");

    const { data: authAtual } = await supabase.auth.getUser();
    const userId = authAtual.user?.id ?? null;

    if (!userId) {
      pedirAutenticacao();
      return;
    }

    const textoLimpo = texto.trim();

    if (!textoLimpo || textoLimpo.length > 3000) {
      setMensagem("O comentário deve ter entre 1 e 3000 caracteres.");
      return;
    }

    setAEnviar(true);

    const { error } = await supabase.from("agro_comentarios").insert({
      utilizador_id: userId,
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
    setMensagem("Comentário publicado com sucesso.");
    await carregar();
  }

  async function guardarEdicao(comentarioId: string) {
    const textoLimpo = textoEdicao.trim();

    if (!textoLimpo || textoLimpo.length > 3000) {
      setMensagem("O comentário deve ter entre 1 e 3000 caracteres.");
      return;
    }

    if (!utilizadorId) {
      pedirAutenticacao();
      return;
    }

    setAGuardarEdicao(true);
    setMensagem("");

    const { data, error } = await supabase
      .from("agro_comentarios")
      .update({ texto: textoLimpo })
      .eq("id", comentarioId)
      .eq("utilizador_id", utilizadorId)
      .select("id")
      .maybeSingle();

    setAGuardarEdicao(false);

    if (error || !data) {
      setMensagem("Não foi possível editar o comentário.");
      return;
    }

    setComentarios((anteriores) =>
      anteriores.map((item) =>
        item.id === comentarioId ? { ...item, texto: textoLimpo } : item
      )
    );

    setComentarioEmEdicao(null);
    setTextoEdicao("");
    setMensagem("Comentário actualizado com sucesso.");
  }

  async function eliminarComentario(comentarioId: string) {
    if (!utilizadorId) {
      pedirAutenticacao();
      return;
    }

    if (!window.confirm("Tens a certeza de que pretendes eliminar este comentário?")) {
      return;
    }

    setMensagem("");

    const { data, error } = await supabase
      .from("agro_comentarios")
      .delete()
      .eq("id", comentarioId)
      .eq("utilizador_id", utilizadorId)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      setMensagem(
        "Não foi possível eliminar. Verifica se existem respostas associadas."
      );
      return;
    }

    setComentarios((anteriores) =>
      anteriores.filter((item) => item.id !== comentarioId)
    );

    setInteracoes((anteriores) =>
      anteriores.filter(
        (item) =>
          !(item.conteudo_tipo === "comentario" && item.conteudo_id === comentarioId)
      )
    );

    if (respostaPara === comentarioId) {
      setRespostaPara(null);
    }

    if (comentarioEmEdicao === comentarioId) {
      setComentarioEmEdicao(null);
      setTextoEdicao("");
    }

    setMensagem("Comentário eliminado com sucesso.");
  }
  async function avaliar(classificacao: number) {
    setMensagem("");

    if (!utilizadorId) {
      pedirAutenticacao();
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

      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-800">
          Reações à publicação
        </p>
        {renderizarReacoes(conteudoTipo, conteudoId)}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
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

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={aEnviar}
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
          null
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
                      {nomesUtilizadores[comentario.utilizador_id] || "Membro AGROINOVA"}
                    </span>
                    <time className="text-xs text-slate-500">
                      {formatarData(comentario.criado_em)}
                    </time>
                  </div>

                  {comentarioEmEdicao === comentario.id ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        value={textoEdicao}
                        onChange={(evento) => setTextoEdicao(evento.target.value)}
                        maxLength={3000}
                        rows={3}
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                      />
                      <div className="flex gap-3">
                        <button
                          type="button"
                          disabled={aGuardarEdicao}
                          onClick={() => void guardarEdicao(comentario.id)}
                          className="text-xs font-semibold text-green-800 hover:underline disabled:opacity-50"
                        >
                          {aGuardarEdicao ? "A guardar..." : "Guardar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setComentarioEmEdicao(null);
                            setTextoEdicao("");
                          }}
                          className="text-xs text-slate-500 hover:underline"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {comentario.texto}
                      </p>
                      {utilizadorId === comentario.utilizador_id && (
                        <div className="mt-2 flex gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setComentarioEmEdicao(comentario.id);
                              setTextoEdicao(comentario.texto);
                              setMensagem("");
                            }}
                            className="text-xs font-semibold text-green-800 hover:underline"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void eliminarComentario(comentario.id)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {renderizarReacoes("comentario", comentario.id)}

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
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-700">
                          {nomesUtilizadores[resposta.utilizador_id] || "Membro AGROINOVA"}
                        </p>
                        <time className="text-xs text-slate-400">
                          {formatarData(resposta.criado_em)}
                        </time>
                      </div>

                      {comentarioEmEdicao === resposta.id ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            value={textoEdicao}
                            onChange={(evento) => setTextoEdicao(evento.target.value)}
                            maxLength={3000}
                            rows={3}
                            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                          />
                          <div className="flex gap-3">
                            <button
                              type="button"
                              disabled={aGuardarEdicao}
                              onClick={() => void guardarEdicao(resposta.id)}
                              className="text-xs font-semibold text-green-800 hover:underline disabled:opacity-50"
                            >
                              {aGuardarEdicao ? "A guardar..." : "Guardar"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setComentarioEmEdicao(null);
                                setTextoEdicao("");
                              }}
                              className="text-xs text-slate-500 hover:underline"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                            {resposta.texto}
                          </p>
                          {utilizadorId === resposta.utilizador_id && (
                            <div className="mt-2 flex gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setComentarioEmEdicao(resposta.id);
                                  setTextoEdicao(resposta.texto);
                                  setMensagem("");
                                }}
                                className="text-xs font-semibold text-green-800 hover:underline"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => void eliminarComentario(resposta.id)}
                                className="text-xs font-semibold text-red-600 hover:underline"
                              >
                                Eliminar
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      {renderizarReacoes("comentario", resposta.id)}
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