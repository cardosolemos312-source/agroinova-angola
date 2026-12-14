"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PartilharConteudo from "@/components/social/PartilharConteudo";
import InteracoesSociais from "@/components/social/InteracoesSociais";

type Evento = {
  id: number;
  titulo: string;
  tipo: string;
  area: string;
  modalidade: string;
  duracao: string;
  nivel: string;
  resumo: string;
  conteudo: string[];
  imagem: string;
  data_evento?: string | null;
  local_evento?: string | null;
  entidade_organizadora?: string | null;
};

export default function PaginaIndividualEvento() {
  const params = useParams<{ id: string }>();
  const [evento, setEvento] = useState<Evento | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let activo = true;

    async function carregarEvento() {
      try {
        const id = Number(params.id);

        if (!Number.isInteger(id) || id <= 0) {
          throw new Error("Identificador de evento inválido.");
        }

        const resposta = await fetch("/api/agroacademia", {
          cache: "no-store",
        });

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar este evento.");
        }

        const dados = await resposta.json();
        const encontrado = (dados.eventos ?? []).find(
          (item: Evento) => Number(item.id) === id
        );

        if (!encontrado) {
          throw new Error("Este evento não existe ou não está publicado.");
        }

        if (activo) {
          setEvento({
            ...encontrado,
            id: Number(encontrado.id),
            conteudo: Array.isArray(encontrado.conteudo)
              ? encontrado.conteudo
              : [],
          });
        }
      } catch (e) {
        if (activo) {
          setErro(
            e instanceof Error ? e.message : "Erro ao carregar o evento."
          );
        }
      } finally {
        if (activo) setACarregar(false);
      }
    }

    void carregarEvento();

    return () => {
      activo = false;
    };
  }, [params.id]);

  if (aCarregar) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-20 text-center">
        A carregar o evento...
      </main>
    );
  }

  if (erro || !evento) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#183d25]">
          Evento indisponível
        </h1>
        <p className="mt-3 text-slate-600">
          {erro || "Não foi possível encontrar este evento."}
        </p>
        <Link
          href="/agroacademia"
          className="mt-6 inline-block rounded-lg bg-[#176534] px-5 py-3 font-bold text-white"
        >
          Voltar à AgroAcademia
        </Link>
      </main>
    );
  }

  const urlEvento =
    typeof window !== "undefined"
      ? `${window.location.origin}/agroacademia/eventos/${evento.id}`
      : `/agroacademia/eventos/${evento.id}`;

  return (
    <main className="min-h-screen bg-[#f6f9f5]">
      <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link
          href="/agroacademia"
          className="text-sm font-semibold text-[#176534] hover:underline"
        >
          ← Voltar à AgroAcademia
        </Link>

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#e0e8de] bg-white shadow-sm">
          {evento.imagem && (
            <div className="h-64 sm:h-[420px]">
              <img
                src={evento.imagem}
                alt={evento.titulo}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-5 sm:p-9">
            <div className="flex flex-wrap gap-2 text-xs font-bold text-[#438253]">
              <span>{evento.tipo}</span>
              <span>·</span>
              <span>{evento.area}</span>
              <span>·</span>
              <span>{evento.modalidade}</span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[#183d25] sm:text-4xl">
              {evento.titulo}
            </h1>

            <p className="mt-5 text-base leading-8 text-slate-700">
              {evento.resumo}
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {evento.data_evento && (
                <div className="rounded-xl bg-[#f3f8f2] p-4">
                  <p className="text-xs font-bold uppercase text-[#54815c]">
                    Data e hora
                  </p>
                  <p className="mt-1 font-semibold text-[#21452b]">
                    {new Date(evento.data_evento).toLocaleString("pt-PT")}
                  </p>
                </div>
              )}

              {evento.local_evento && (
                <div className="rounded-xl bg-[#f3f8f2] p-4">
                  <p className="text-xs font-bold uppercase text-[#54815c]">
                    Local ou ligação
                  </p>
                  <p className="mt-1 font-semibold text-[#21452b]">
                    {evento.local_evento}
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-[#f3f8f2] p-4">
                <p className="text-xs font-bold uppercase text-[#54815c]">
                  Duração
                </p>
                <p className="mt-1 font-semibold text-[#21452b]">
                  {evento.duracao}
                </p>
              </div>

              <div className="rounded-xl bg-[#f3f8f2] p-4">
                <p className="text-xs font-bold uppercase text-[#54815c]">
                  Público-alvo
                </p>
                <p className="mt-1 font-semibold text-[#21452b]">
                  {evento.nivel}
                </p>
              </div>
            </div>

            {evento.entidade_organizadora && (
              <p className="mt-5 text-sm text-slate-600">
                <strong>Entidade organizadora:</strong>{" "}
                {evento.entidade_organizadora}
              </p>
            )}

            <h2 className="mt-9 text-2xl font-extrabold text-[#183d25]">
              Programa da actividade
            </h2>

            {evento.conteudo.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {evento.conteudo.map((item, indice) => (
                  <li
                    key={`${indice}-${item}`}
                    className="flex gap-3 rounded-xl border border-[#e4ece2] bg-white p-4"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e5f2e3] text-xs font-extrabold text-[#1b6332]">
                      {String(indice + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-6 text-slate-700">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                O programa será divulgado em breve.
              </p>
            )}

            <div className="mt-9 border-t border-slate-100 pt-6">
              <h2 className="text-xl font-extrabold text-[#183d25]">
                Partilhar este evento
              </h2>
              <PartilharConteudo
                titulo={evento.titulo}
                texto={evento.resumo}
                url={urlEvento}
              />

              <InteracoesSociais
                conteudoTipo="evento_agroacademia"
                conteudoId={String(evento.id)}
              />
            </div>

            <Link
              href={`/agroacademia?evento=${evento.id}`}
              className="mt-8 inline-flex rounded-lg bg-[#176534] px-6 py-3 text-sm font-bold text-white hover:bg-[#104d28]"
            >
              Inscrever-se nesta actividade
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}