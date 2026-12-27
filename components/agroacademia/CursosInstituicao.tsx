"use client";

import { useEffect, useMemo, useState } from "react";

export type Curso = {
  id: number | string;
  nome: string | null;
  grau?: string | null;
  faculdade?: string | null;
  area_cientifica?: string | null;
  duracao?: string | null;
  regime?: string | null;
  modalidade?: string | null;
  descricao?: string | null;
  plano_curricular?: string | null;
  requisitos_acesso?: string | null;
  documentos_necessarios?: string | null;
  vagas?: string | number | null;
  periodo_candidatura?: string | null;
  propinas?: string | null;
  url_candidatura?: string | null;
  contacto_candidatura?: string | null;
};

function valor(v: unknown) {
  return String(v ?? "").trim();
}

function linhasPlano(plano: string) {
  return plano
    .replace(/\*\*/g, "")
    .split(/[,;\n\r]+/)
    .map(x => x.trim())
    .filter(Boolean);
}

export default function CursosInstituicao({ cursos }: { cursos: Curso[] }) {
  const [pesquisa, setPesquisa] = useState("");
  const [grau, setGrau] = useState("Todos");
  const [modalidade, setModalidade] = useState("Todas");
  const [cursoSelecionado, setCursoSelecionado] = useState<Curso | null>(null);

  const graus = useMemo(
    () => [...new Set(cursos.map(c => valor(c.grau)).filter(Boolean))].sort(),
    [cursos]
  );

  const modalidades = useMemo(
    () => [...new Set(cursos.map(c => valor(c.modalidade)).filter(Boolean))].sort(),
    [cursos]
  );

  const filtrados = useMemo(() => cursos.filter(c => {
    const termo = pesquisa.toLocaleLowerCase("pt");
    const texto = [c.nome, c.grau, c.faculdade, c.area_cientifica]
      .map(valor).join(" ").toLocaleLowerCase("pt");

    return (!termo || texto.includes(termo))
      && (grau === "Todos" || valor(c.grau) === grau)
      && (modalidade === "Todas" || valor(c.modalidade) === modalidade);
  }), [cursos, pesquisa, grau, modalidade]);

  useEffect(() => {
    if (!cursoSelecionado) return;

    function fecharComEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setCursoSelecionado(null);
    }

    document.addEventListener("keydown", fecharComEscape);
    return () => document.removeEventListener("keydown", fecharComEscape);
  }, [cursoSelecionado]);

  return (
    <section className="bg-gradient-to-b from-[#edf6ef] via-white to-[#f7faf7] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#dce9dd] pb-6">
          <div>
            <span className="rounded-full bg-[#dff1e3] px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-[#176534]">
              Oferta formativa
            </span>
            <h2 className="mt-4 text-3xl font-black text-[#123d27]">
              Cursos ministrados
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Seleccione um curso para consultar todas as informações académicas.
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce9dd] bg-white px-5 py-3 shadow-sm">
            <strong className="block text-2xl text-[#176534]">{filtrados.length}</strong>
            <span className="text-xs text-slate-500">Cursos encontrados</span>
          </div>
        </div>

        {cursos.length > 0 && (
          <div className="mb-7 grid gap-3 rounded-3xl border border-[#dce9dd] bg-white p-5 shadow-sm md:grid-cols-3">
            <label className="text-xs font-bold text-slate-600">
              Pesquisar curso
              <input
                value={pesquisa}
                onChange={e => setPesquisa(e.target.value)}
                placeholder="Nome ou área científica..."
                className="mt-2 w-full rounded-xl border border-[#d8e4d9] bg-[#fbfdfb] px-4 py-3 text-sm outline-none focus:border-[#27834a] focus:ring-4 focus:ring-[#27834a]/10"
              />
            </label>

            <label className="text-xs font-bold text-slate-600">
              Grau académico
              <select
                value={grau}
                onChange={e => setGrau(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#d8e4d9] bg-[#fbfdfb] px-4 py-3 text-sm"
              >
                <option value="Todos">Todos os graus</option>
                {graus.map(x => <option key={x} value={x}>{x}</option>)}
              </select>
            </label>

            <label className="text-xs font-bold text-slate-600">
              Modalidade
              <select
                value={modalidade}
                onChange={e => setModalidade(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#d8e4d9] bg-[#fbfdfb] px-4 py-3 text-sm"
              >
                <option value="Todas">Todas as modalidades</option>
                {modalidades.map(x => <option key={x} value={x}>{x}</option>)}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                setPesquisa("");
                setGrau("Todos");
                setModalidade("Todas");
              }}
              className="text-left text-xs font-bold text-[#176534] hover:text-[#a47725] md:col-span-3"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {cursos.length === 0 ? (
          <div className="rounded-3xl border border-[#dce9dd] bg-white p-10 text-center text-slate-600">
            Ainda não existem cursos publicados para esta instituição.
          </div>
        ) : filtrados.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-600">
            Nenhum curso corresponde aos filtros seleccionados.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtrados.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCursoSelecionado(c)}
                className="group w-full rounded-2xl border border-[#dce8dc] bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#8dbb96] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#27834a]/20"
                aria-label={`Consultar informações do curso ${valor(c.nome)}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full bg-[#e8f3e9] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#176534]">
                    {valor(c.grau) || "Formação académica"}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {valor(c.modalidade)}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold leading-snug text-[#123d27] group-hover:text-[#23834b]">
                  {c.nome || "Curso sem designação"}
                </h3>

                {c.faculdade && (
                  <p className="mt-1 text-sm text-slate-500">{c.faculdade}</p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {c.duracao && (
                    <span className="rounded-lg bg-[#f2f7f2] px-3 py-1.5 text-xs font-semibold text-[#315d3b]">
                      <span className="mr-1">Duração:</span>{c.duracao}
                    </span>
                  )}
                  {c.regime && (
                    <span className="rounded-lg bg-[#f2f7f2] px-3 py-1.5 text-xs font-semibold text-[#315d3b]">
                      {c.regime}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#edf1ed] pt-4">
                  <span className="text-xs text-slate-400">Consultar detalhes do curso</span>
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#176534] group-hover:text-[#a47725]">
                    Ver informações
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {cursoSelecionado && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071b10]/75 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setCursoSelecionado(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="curso-modal-titulo"
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <header className="relative shrink-0 bg-gradient-to-r from-[#103d27] via-[#176534] to-[#23834b] px-6 py-7 pr-16 text-white sm:px-9">
              <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-bold text-[#f5e7bd]">
                {valor(cursoSelecionado.grau) || "Formação académica"}
              </span>

              <h2 id="curso-modal-titulo" className="mt-4 text-2xl font-black sm:text-3xl">
                {cursoSelecionado.nome}
              </h2>

              {cursoSelecionado.faculdade && (
                <p className="mt-2 text-sm text-white/80">
                  {cursoSelecionado.faculdade}
                </p>
              )}

              <button
                type="button"
                onClick={() => setCursoSelecionado(null)}
                aria-label="Fechar informações do curso"
                className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-2xl text-white transition hover:bg-white/25"
              >
                ×
              </button>
            </header>

            <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-6 sm:p-9">
              <section>
                <h3 className="mb-4 font-extrabold text-[#174b2a]">Caracterização académica</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {([
                    ["Duração", cursoSelecionado.duracao],
                    ["Regime", cursoSelecionado.regime],
                    ["Modalidade", cursoSelecionado.modalidade],
                    ["Área científica", cursoSelecionado.area_cientifica],
                    ["Faculdade / Unidade orgânica", cursoSelecionado.faculdade],
                  ] as [string, string | null | undefined][]).filter(x => valor(x[1])).map(([nome, dado]) => (
                    <div key={nome} className="rounded-xl border border-[#e2ece2] bg-[#f3f8f3] p-4">
                      <span className="text-xs font-bold uppercase text-[#568064]">{nome}</span>
                      <p className="mt-1 text-sm font-bold text-[#214b30]">{dado}</p>
                    </div>
                  ))}
                </div>
              </section>

              {cursoSelecionado.descricao && (
                <section className="border-t border-slate-200 pt-6">
                  <h3 className="font-extrabold text-[#174b2a]">Apresentação do curso</h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-600">
                    {cursoSelecionado.descricao}
                  </p>
                </section>
              )}

              {cursoSelecionado.plano_curricular && (
                <section className="border-t border-slate-200 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Organização académica
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">Plano curricular</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Unidades curriculares que integram a formação.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                    {linhasPlano(valor(cursoSelecionado.plano_curricular)).map((disciplina, i) => (
                      <div
                        key={`${i}-${disciplina}`}
                        className="flex min-w-0 items-start gap-3 border-b border-slate-100 py-3"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#166534]" />
                        <span className="min-w-0 text-sm leading-6 text-slate-700">
                          {disciplina}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-4 text-xs text-slate-400">
                    Informação curricular conforme os dados disponibilizados pela instituição.
                  </p>
                </section>
              )}

              {cursoSelecionado.requisitos_acesso && (
                <section className="border-t border-[#e5ece5] pt-6">
                  <h3 className="font-extrabold text-[#174b2a]">Requisitos de acesso</h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {cursoSelecionado.requisitos_acesso}
                  </p>
                </section>
              )}

              {cursoSelecionado.documentos_necessarios && (
                <section className="rounded-2xl bg-[#f3f8f3] p-5">
                  <h3 className="font-extrabold text-[#174b2a]">Documentos necessários</h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {cursoSelecionado.documentos_necessarios}
                  </p>
                </section>
              )}

              {(cursoSelecionado.vagas || cursoSelecionado.periodo_candidatura ||
                cursoSelecionado.propinas || cursoSelecionado.contacto_candidatura ||
                cursoSelecionado.url_candidatura) && (
                <section className="rounded-2xl border border-[#eadfbe] bg-[#fffdf6] p-5">
                  <h3 className="text-lg font-black text-[#174b2a]">Informações de candidatura</h3>

                  <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    {([
                      ["Número de vagas", cursoSelecionado.vagas],
                      ["Período de candidatura", cursoSelecionado.periodo_candidatura],
                      ["Propinas e taxas", cursoSelecionado.propinas],
                      ["Contacto de candidatura", cursoSelecionado.contacto_candidatura],
                    ] as [string, string | number | null | undefined][]).filter(x => valor(x[1])).map(([nome, dado]) => (
                      <div key={nome}>
                        <dt className="text-xs font-bold text-slate-500">{nome}</dt>
                        <dd className="mt-1 text-sm font-bold text-[#214b30]">{dado}</dd>
                      </div>
                    ))}
                  </dl>

                  {cursoSelecionado.url_candidatura && (
                    <a
                      href={cursoSelecionado.url_candidatura}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex rounded-xl bg-[#176534] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#104725]"
                    >
                      Consultar candidatura
                      <span className="ml-2" aria-hidden="true">↗</span>
                    </a>
                  )}
                </section>
              )}
            </div>

            <footer className="shrink-0 border-t border-[#e5ece5] bg-white px-6 py-4 text-right sm:px-9">
              <button
                type="button"
                onClick={() => setCursoSelecionado(null)}
                className="rounded-xl border border-[#d5e3d6] px-6 py-2.5 text-sm font-bold text-[#315d3b] transition hover:bg-[#f2f7f2]"
              >
                Fechar informações
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}