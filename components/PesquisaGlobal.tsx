"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Resultado = {
  titulo: string;
  descricao: string;
  href: string;
  categoria?: string;
  palavras?: string;
};

type RespostaPesquisa = {
  resultados?: Resultado[];
  erro?: string;
};

const INDICE: Resultado[] = [
  { titulo: "Agricultura", descricao: "Culturas agrícolas e produção vegetal em Angola.", href: "/agricultura", palavras: "agricultura culturas lavoura milho mandioca café produção vegetal" },
  { titulo: "Floricultura", descricao: "Flores, variedades, solos e produção ornamental.", href: "/floricultura", palavras: "floricultura flores rosas orquídeas plantas ornamentais solos" },
  { titulo: "Pecuária", descricao: "Criação animal e sistemas de produção pecuária.", href: "/pecuaria", palavras: "pecuária gado bovinos caprinos suínos aves animais" },
  { titulo: "Pescas", descricao: "Recursos pesqueiros e aquicultura.", href: "/pesca", palavras: "pesca pescas peixes aquicultura mar rios" },
  { titulo: "Florestas", descricao: "Recursos florestais, espécies e conservação.", href: "/florestas", palavras: "florestas árvores madeira miombo maiombe conservação" },
  { titulo: "Solos", descricao: "Informação sobre solos e características pedológicas.", href: "/solos", palavras: "solos fertilidade argila areia nutrientes pedologia" },
  { titulo: "Clima", descricao: "Clima, precipitação e informação climática.", href: "/clima", palavras: "clima chuva temperatura precipitação seca meteorologia" },
  { titulo: "Investigação", descricao: "Áreas de investigação agropecuária.", href: "/investigacao", palavras: "investigação ciência estudos investigadores pesquisa" },
  { titulo: "Tecnologias", descricao: "Tecnologias e soluções para o sector agropecuário.", href: "/tecnologias", palavras: "tecnologias máquinas drones irrigação inovação" },
  { titulo: "Biblioteca", descricao: "Livros, documentos e publicações.", href: "/biblioteca", palavras: "biblioteca livros documentos pdf publicações leitura" },
  { titulo: "AgroAcademia", descricao: "Cursos, eventos, palestras e formação.", href: "/agroacademia", palavras: "agroacademia cursos formação palestras workshops eventos" },
  { titulo: "Dados", descricao: "Indicadores e estatísticas agropecuárias.", href: "/dados", palavras: "dados estatísticas indicadores números gráficos" },
  { titulo: "Mapa agrícola", descricao: "Mapa territorial e informação por província.", href: "/mapa", palavras: "mapa províncias território geografia localização" },
  { titulo: "Directório", descricao: "Instituições e entidades do sector.", href: "/directorio", palavras: "directório instituições contactos entidades organizações" },
  { titulo: "AGROIA", descricao: "Assistente de inteligência artificial agropecuária.", href: "/agroia", palavras: "agroia inteligência artificial assistente perguntas respostas" },
];

type Props = {
  aberto: boolean;
  aoFechar: () => void;
  termoInicial?: string;
};

function normalizar(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function PesquisaGlobal({ aberto, aoFechar, termoInicial }: Props) {
  const [consulta, setConsulta] = useState("");
  const [resultadosBase, setResultadosBase] = useState<Resultado[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const termo = consulta.trim();

  const resultadosAreas = useMemo(() => {
    if (!termo) return INDICE.slice(0, 6);

    const termos = normalizar(termo).split(/\s+/).filter(Boolean);

    return INDICE.map((item) => {
      const texto = normalizar(
        `${item.titulo} ${item.descricao} ${item.palavras || ""}`
      );

      const pontuacao = termos.reduce(
        (total, palavra) => total + (texto.includes(palavra) ? 1 : 0),
        0
      );

      return { ...item, pontuacao };
    })
      .filter((item) => item.pontuacao > 0)
      .sort((a, b) => b.pontuacao - a.pontuacao)
      .slice(0, 5);
  }, [termo]);

  useEffect(() => {
    if (!aberto || termo.length < 2) {
      setResultadosBase([]);
      setCarregando(false);
      setErro("");
      return;
    }

    const controlador = new AbortController();

    const temporizador = window.setTimeout(async () => {
      setCarregando(true);
      setErro("");

      try {
        const parametros = new URLSearchParams({ termo });

        const resposta = await fetch(
          `/api/pesquisa-mundial?${parametros.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controlador.signal,
          }
        );

        if (!resposta.ok) {
          throw new Error("Não foi possível consultar a base de dados.");
        }

        const dados = (await resposta.json()) as RespostaPesquisa;

        if (dados.erro) {
          throw new Error(dados.erro);
        }

        setResultadosBase(
          Array.isArray(dados.resultados)
            ? dados.resultados.filter(
                (item) => item.titulo && item.href
              )
            : []
        );
      } catch (erroPesquisa) {
        if (controlador.signal.aborted) return;

        setResultadosBase([]);
        setErro(
          erroPesquisa instanceof Error
            ? erroPesquisa.message
            : "Erro ao pesquisar na base de dados."
        );
      } finally {
        if (!controlador.signal.aborted) {
          setCarregando(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(temporizador);
      controlador.abort();
    };
  }, [aberto, termo]);

  useEffect(() => {
    if (!aberto) {
      setConsulta("");
      setResultadosBase([]);
      setErro("");
      setCarregando(false);
    }
  }, [aberto]);
  useEffect(() => {
    if (aberto && termoInicial !== undefined) {
      setConsulta(termoInicial);
    }
  }, [aberto, termoInicial]);


  useEffect(() => {
    if (!aberto) return;

    const tratarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") aoFechar();
    };

    document.addEventListener("keydown", tratarTecla);
    return () => document.removeEventListener("keydown", tratarTecla);
  }, [aberto, aoFechar]);

  const culturas = resultadosBase.filter(
    (item) =>
      item.href.startsWith("/agricultura/culturas/")
  );

  const pecuaria = resultadosBase.filter(
    (item) =>
      item.href.startsWith("/pecuaria/especies/")
  );

  const conteudos = resultadosBase.filter(
    (item) =>
      !item.href.startsWith("/agricultura/culturas/") &&
      !item.href.startsWith("/pecuaria/especies/")
  );

  if (!aberto) return null;

  const renderizarResultados = (items: Resultado[]) => (
    <div style={{ display: "grid", gap: 9 }}>
      {items.map((item, indice) => (
        <Link
          key={`${item.href}-${item.titulo}-${indice}`}
          href={item.href}
          onClick={aoFechar}
          style={{
            display: "block",
            textDecoration: "none",
            padding: "14px 15px",
            border: "1px solid #e2e8e0",
            borderRadius: 13,
            background: "#fbfdfb",
            color: "#17221b",
          }}
        >
          <div style={{ fontWeight: 800, color: "#166534", marginBottom: 4 }}>
            {item.titulo}
          </div>
          {item.descricao && (
            <div style={{ color: "#64748b", fontSize: 13, lineHeight: 1.5 }}>
              {item.descricao}
            </div>
          )}
          {item.categoria && (
            <div style={{ color: "#166534", fontSize: 11, marginTop: 7, fontWeight: 700 }}>
              {item.categoria}
            </div>
          )}
        </Link>
      ))}
    </div>
  );

  return (
    <div
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) aoFechar();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 25, 15, 0.72)",
        backdropFilter: "blur(7px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "9vh 16px 24px",
        overflowY: "auto",
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Pesquisa global AGROINOVA ANGOLA"
        style={{
          width: "100%",
          maxWidth: 720,
          borderRadius: 22,
          background: "#ffffff",
          overflow: "hidden",
          boxShadow: "0 28px 90px rgba(0,0,0,.35)",
          border: "1px solid #dce8de",
        }}
      >
        <div style={{
          background: "linear-gradient(135deg,#14532d,#166534,#22c55e)",
          padding: "24px 26px",
          color: "#fff",
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, opacity: .85 }}>
                AGROINOVA ANGOLA
              </div>
              <h2 style={{ fontSize: 25, fontWeight: 800, margin: "7px 0 4px" }}>
                Pesquisa global
              </h2>
              <p style={{ fontSize: 13, margin: 0, opacity: .9 }}>
                Pesquise culturas, conhecimento científico e áreas da plataforma.
              </p>
            </div>
            <button
              type="button"
              onClick={aoFechar}
              aria-label="Fechar pesquisa"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,.4)",
                background: "rgba(255,255,255,.13)",
                color: "#fff",
                fontSize: 24,
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          <div style={{ marginTop: 20, position: "relative" }}>
            <span style={{ position: "absolute", left: 15, top: 13, fontSize: 20 }}>
              ⌕
            </span>
            <input
              autoFocus
              value={consulta}
              onChange={(evento) => setConsulta(evento.target.value)}
              placeholder="Pesquisar milho, Zea mays, mandioca..."
              aria-label="Pesquisar na plataforma"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "15px 16px 15px 45px",
                borderRadius: 13,
                border: "2px solid rgba(255,255,255,.65)",
                outline: "none",
                background: "#fff",
                color: "#17221b",
                fontSize: 15,
              }}
            />
          </div>
        </div>

        <div style={{ padding: 22, maxHeight: "55vh", overflowY: "auto" }}>
          {!termo ? (
            <>
              <strong style={{ color: "#14532d", fontSize: 14 }}>
                Áreas em destaque
              </strong>
              <div style={{ marginTop: 12 }}>
                {renderizarResultados(resultadosAreas)}
              </div>
            </>
          ) : termo.length < 2 ? (
            <p style={{ color: "#64748b", fontSize: 13 }}>
              Introduza pelo menos dois caracteres para pesquisar.
            </p>
          ) : (
            <>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                marginBottom: 16,
              }}>
                <strong style={{ color: "#14532d", fontSize: 14 }}>
                  Resultados da pesquisa
                </strong>
                {carregando && (
                  <span style={{ color: "#64748b", fontSize: 12 }}>
                    A pesquisar...
                  </span>
                )}
              </div>

              {erro && (
                <div style={{
                  padding: 13,
                  marginBottom: 14,
                  borderRadius: 10,
                  background: "#fff7ed",
                  color: "#9a3412",
                  fontSize: 13,
                }}>
                  {erro}
                </div>
              )}

              {culturas.length > 0 && (
                <section style={{ marginBottom: 20 }}>
                  <h3 style={{
                    color: "#14532d",
                    fontSize: 14,
                    margin: "0 0 10px",
                  }}>
                    Culturas da base de dados ({culturas.length})
                  </h3>
                  {renderizarResultados(culturas)}
                </section>
              )}

              {pecuaria.length > 0 && (
                <section style={{ marginBottom: 20 }}>
                  <h3 style={{
                    color: "#14532d",
                    fontSize: 14,
                    margin: "0 0 10px",
                  }}>
                    Espécies pecuárias da base de dados ({pecuaria.length})
                  </h3>
                  {renderizarResultados(pecuaria)}
                </section>
              )}

              {conteudos.length > 0 && (
                <section style={{ marginBottom: 20 }}>
                  <h3 style={{
                    color: "#14532d",
                    fontSize: 14,
                    margin: "0 0 10px",
                  }}>
                    Conhecimento científico e técnico ({conteudos.length})
                  </h3>
                  {renderizarResultados(conteudos)}
                </section>
              )}

              {resultadosAreas.length > 0 && (
                <section style={{ marginBottom: 20 }}>
                  <h3 style={{
                    color: "#14532d",
                    fontSize: 14,
                    margin: "0 0 10px",
                  }}>
                    Áreas da plataforma ({resultadosAreas.length})
                  </h3>
                  {renderizarResultados(resultadosAreas)}
                </section>
              )}

              {!carregando &&
                !erro &&
                culturas.length === 0 &&
                pecuaria.length === 0 &&
                conteudos.length === 0 &&
                resultadosAreas.length === 0 && (
                  <div style={{
                    padding: "28px 14px",
                    textAlign: "center",
                    background: "#f8faf8",
                    borderRadius: 14,
                  }}>
                    <strong style={{ color: "#14532d" }}>
                      Não encontrámos resultados
                    </strong>
                    <p style={{ color: "#64748b", fontSize: 13 }}>
                      Experimente outro nome, nome científico ou termo técnico.
                    </p>
                  </div>
                )}
            </>
          )}

          <p style={{
            margin: "16px 0 0",
            color: "#94a3b8",
            fontSize: 11,
            lineHeight: 1.5,
          }}>
            A pesquisa de culturas e conteúdos utiliza a base científica da AGROINOVA ANGOLA.
          </p>
        </div>
      </section>
    </div>
  );
}
