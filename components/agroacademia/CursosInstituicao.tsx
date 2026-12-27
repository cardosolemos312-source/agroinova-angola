"use client";

import { useMemo, useState } from "react";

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
              Explore os cursos e as oportunidades de formação desta instituição.
            </p>
          </div>
          <div className="rounded-2xl border border-[#dce9dd] bg-white px-5 py-3 shadow-sm">
            <strong className="block text-2xl text-[#176534]">{filtrados.length}</strong>
            <span className="text-xs text-slate-500">Cursos encontrados</span>
          </div>
        </div>

        {cursos.length > 0 && (
          <div className="mb-8 grid gap-3 rounded-3xl border border-[#dce9dd] bg-white p-5 shadow-sm md:grid-cols-3">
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
              <select value={grau} onChange={e => setGrau(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#d8e4d9] bg-[#fbfdfb] px-4 py-3 text-sm">
                <option value="Todos">Todos os graus</option>
                {graus.map(x => <option key={x} value={x}>{x}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Modalidade
              <select value={modalidade} onChange={e => setModalidade(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#d8e4d9] bg-[#fbfdfb] px-4 py-3 text-sm">
                <option value="Todas">Todas as modalidades</option>
                {modalidades.map(x => <option key={x} value={x}>{x}</option>)}
              </select>
            </label>
            <button type="button"
              onClick={() => { setPesquisa(""); setGrau("Todos"); setModalidade("Todas"); }}
              className="text-left text-xs font-bold text-[#176534] hover:text-[#a47725] md:col-span-3">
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
          <div className="space-y-7">
            {filtrados.map(c => (
              <article key={c.id} className="overflow-hidden rounded-3xl border border-[#dce8dc] bg-white shadow-lg shadow-[#14532d]/5">
                <header className="bg-gradient-to-r from-[#103d27] via-[#176534] to-[#23834b] p-7 text-white">
                  <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-bold text-[#f5e7bd]">
                    {valor(c.grau) || "Formação académica"}
                  </span>
                  <h3 className="mt-4 text-2xl font-black">{c.nome}</h3>
                  {c.faculdade && <p className="mt-2 text-sm text-white/80">{c.faculdade}</p>}
                </header>

                <div className="space-y-7 p-6 md:p-8">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      ["Duração", c.duracao],
                      ["Regime", c.regime],
                      ["Modalidade", c.modalidade],
                      ["Área científica", c.area_cientifica]
                    ].filter(x => valor(x[1])).map(([nome, dado]) => (
                      <div key={nome} className="rounded-xl border border-[#e2ece2] bg-[#f3f8f3] p-4">
                        <span className="text-xs font-bold uppercase text-[#568064]">{nome}</span>
                        <p className="mt-1 text-sm font-bold text-[#214b30]">{dado}</p>
                      </div>
                    ))}
                  </div>

                  {c.descricao && (
                    <section>
                      <h4 className="font-extrabold text-[#174b2a]">Apresentação do curso</h4>
                      <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-600">{c.descricao}</p>
                    </section>
                  )}

                  {c.plano_curricular && (
                    <section className="border-t border-slate-200 pt-7">
                      <div className="mb-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                          Organização académica
                        </p>
                        <h4 className="mt-1 text-xl font-bold text-slate-900">
                          Plano curricular
                        </h4>
                        <p className="mt-1 text-sm text-slate-500">
                          Unidades curriculares que integram a formação.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                        {linhasPlano(valor(c.plano_curricular)).map((disciplina, i) => (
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

                  {c.requisitos_acesso && (
                    <section className="border-t border-[#e5ece5] pt-6">
                      <h4 className="font-extrabold text-[#174b2a]">Requisitos de acesso</h4>
                      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{c.requisitos_acesso}</p>
                    </section>
                  )}

                  {c.documentos_necessarios && (
                    <section className="rounded-2xl bg-[#f3f8f3] p-5">
                      <h4 className="font-extrabold text-[#174b2a]">Documentos necessários</h4>
                      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{c.documentos_necessarios}</p>
                    </section>
                  )}

                  {(c.vagas || c.periodo_candidatura || c.propinas || c.contacto_candidatura || c.url_candidatura) && (
                    <section className="rounded-2xl border border-[#eadfbe] bg-[#fffdf6] p-5">
                      <h4 className="text-lg font-black text-[#174b2a]">Informações de candidatura</h4>
                      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                        {[
                          ["Número de vagas", c.vagas],
                          ["Período de candidatura", c.periodo_candidatura],
                          ["Propinas e taxas", c.propinas],
                          ["Contacto de candidatura", c.contacto_candidatura]
                        ].filter(x => valor(x[1])).map(([nome, dado]) => (
                          <div key={nome}>
                            <dt className="text-xs font-bold text-slate-500">{nome}</dt>
                            <dd className="mt-1 text-sm font-bold text-[#214b30]">{dado}</dd>
                          </div>
                        ))}
                      </dl>
                      {c.url_candidatura && (
                        <a href={c.url_candidatura} target="_blank" rel="noreferrer"
                          className="mt-6 inline-flex rounded-xl bg-[#176534] px-6 py-3 text-sm font-bold text-white hover:bg-[#104725]">
                          Consultar candidatura
                        </a>
                      )}
                    </section>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}