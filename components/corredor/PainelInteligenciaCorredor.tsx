"use client";

import { useEffect, useMemo, useState } from "react";

type Registo = Record<string, any>;

type DadosCorredor = {
  sucesso?: boolean;
  infraestruturas?: Registo[];
  agroindustrias?: Registo[];
  oportunidades?: Registo[];
  producao?: Registo[];
  transportes?: Registo[];
  resumo?: Record<string, number>;
};

type TipoCartao =
  | "produção"
  | "infraestrutura"
  | "transporte"
  | "agroindústria"
  | "oportunidade";

function texto(...valores: any[]): string {
  for (const valor of valores) {
    if (valor === null || valor === undefined || valor === "") continue;
    if (typeof valor === "object") continue;
    return String(valor);
  }
  return "";
}

function numero(valor: any): string {
  if (valor === null || valor === undefined || valor === "") return "";
  const n = Number(valor);
  return Number.isFinite(n)
    ? n.toLocaleString("pt-PT", { maximumFractionDigits: 2 })
    : "";
}

function tituloRegisto(registo: Registo): string {
  return texto(
    registo.cultura,
    registo.mercadoria,
    registo.nome,
    registo.titulo,
    registo.designacao,
    registo.codigo,
    "Registo sem designação"
  );
}

function descricaoRegisto(registo: Registo): string {
  return texto(
    registo.descricao,
    registo.resumo,
    registo.finalidade,
    registo.observacoes,
    registo.nota,
    registo.notas
  );
}

function provinciasRegisto(registo: Registo): string[] {
  return [
    registo.provincia,
    registo.provincia_origem,
    registo.provincia_destino,
  ]
    .filter((valor) => typeof valor === "string" && valor.trim().length > 0)
    .map((valor) => valor.trim());
}

function CartaoRegisto({
  registo,
  tipo,
}: {
  registo: Registo;
  tipo: TipoCartao;
}) {
  const provincias = provinciasRegisto(registo);
  const descricao = descricaoRegisto(registo);
  const ano = texto(registo.ano, registo.campanha);
  const fonte = texto(registo.fonte, registo.entidade_responsavel);
  const estado = texto(registo.estado_operacional, registo.estado);

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-left">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-green-800">
          {tipo}
        </span>

        {provincias.length > 0 && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
            {provincias.join(" · ")}
          </span>
        )}
      </div>

      <h4 className="font-bold text-slate-900">
        {tituloRegisto(registo)}
      </h4>

      {descricao && (
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {descricao}
        </p>
      )}

      {tipo === "produção" && (
        <div className="mt-4 rounded-lg bg-green-50 p-3">
          <p className="text-xs text-green-800">Quantidade produzida</p>
          <p className="mt-1 text-xl font-bold text-green-950">
            {numero(registo.quantidade_produzida) || "Não registada"}
            {texto(registo.unidade_producao)
              ? ` ${registo.unidade_producao}`
              : ""}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            {registo.area_semeada !== null && registo.area_semeada !== undefined && (
              <p className="text-slate-600">
                Área semeada: <strong>{numero(registo.area_semeada)} {texto(registo.unidade_area)}</strong>
              </p>
            )}
            {registo.area_colhida !== null && registo.area_colhida !== undefined && (
              <p className="text-slate-600">
                Área colhida: <strong>{numero(registo.area_colhida)} {texto(registo.unidade_area)}</strong>
              </p>
            )}
            {registo.produtividade !== null && registo.produtividade !== undefined && (
              <p className="text-slate-600">
                Produtividade: <strong>{numero(registo.produtividade)}</strong>
              </p>
            )}
            {registo.valor_producao !== null && registo.valor_producao !== undefined && (
              <p className="text-slate-600">
                Valor da produção: <strong>{numero(registo.valor_producao)} {texto(registo.moeda)}</strong>
              </p>
            )}
          </div>

          {texto(registo.variedade, registo.grupo_cultura) && (
            <p className="mt-2 text-xs text-slate-600">
              {texto(registo.variedade, registo.grupo_cultura)}
            </p>
          )}
        </div>
      )}

      {tipo === "transporte" && (
        <div className="mt-4 rounded-lg bg-blue-50 p-3">
          <p className="text-xs text-blue-800">Quantidade transportada</p>
          <p className="mt-1 text-xl font-bold text-blue-950">
            {numero(registo.quantidade) || "Não registada"}
            {texto(registo.unidade) ? ` ${registo.unidade}` : ""}
          </p>

          <div className="mt-3 space-y-2 text-sm text-slate-700">
            {(texto(registo.origem) || texto(registo.destino)) && (
              <p>
                Percurso: <strong>{texto(registo.origem, "Origem não indicada")}</strong>
                {" → "}
                <strong>{texto(registo.destino, "Destino não indicado")}</strong>
              </p>
            )}
            {texto(registo.modalidade) && (
              <p>Modalidade: <strong>{registo.modalidade}</strong></p>
            )}
            {texto(registo.operador) && (
              <p>Operador: <strong>{registo.operador}</strong></p>
            )}
            {registo.produto_agropecuario === true && (
              <p className="font-semibold text-green-800">
                Mercadoria agropecuária
              </p>
            )}
          </div>
        </div>
      )}

      {(tipo === "infraestrutura" ||
        tipo === "agroindústria" ||
        tipo === "oportunidade") && (
        <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 text-sm">
          {texto(registo.categoria, registo.tipo, registo.setor) && (
            <p className="text-slate-600">
              Categoria: {texto(registo.categoria, registo.tipo, registo.setor)}
            </p>
          )}
          {estado && (
            <p className="text-slate-600">Estado: {estado}</p>
          )}
          {texto(registo.capacidade, registo.capacidade_instalada) && (
            <p className="text-slate-600">
              Capacidade: {texto(registo.capacidade, registo.capacidade_instalada)}
              {texto(registo.unidade_capacidade)
                ? ` ${registo.unidade_capacidade}`
                : ""}
            </p>
          )}
          {texto(registo.operador, registo.entidade_responsavel) && (
            <p className="text-slate-600">
              Operador: {texto(registo.operador, registo.entidade_responsavel)}
            </p>
          )}
        </div>
      )}

      {(ano || fonte) && (
        <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {ano && <p>Referência: {ano}</p>}
          {fonte && <p>Fonte: {fonte}</p>}
        </div>
      )}
    </article>
  );
}

function SecaoPilar({
  numero,
  titulo,
  descricao,
  registos,
  tipo,
  vazio,
}: {
  numero: string;
  titulo: string;
  descricao: string;
  registos: Registo[];
  tipo: TipoCartao;
  vazio: string;
}) {
  return (
    <section className="mt-8 text-left">
      <div className="mb-5 border-b border-slate-200 pb-4 text-left">
        <p className="text-xs font-bold tracking-widest text-green-800">
          PILAR {numero}
        </p>
        <h3 className="mt-2 text-xl font-bold text-slate-900">{titulo}</h3>
        <p className="mt-2 max-w-3xl text-left text-sm leading-6 text-slate-600 break-words">
          {descricao}
        </p>
        <p className="mt-3 text-sm font-semibold text-slate-700">
          {registos.length} registo(s) publicado(s)
        </p>
      </div>

      {registos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
          {vazio}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {registos.map((registo, indice) => (
            <CartaoRegisto
              key={texto(registo.id, registo.codigo, indice)}
              registo={registo}
              tipo={tipo}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function PainelInteligenciaCorredor() {
  const [dados, setDados] = useState<DadosCorredor | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [provinciaSelecionada, setProvinciaSelecionada] = useState("Todas");

  useEffect(() => {
    let activo = true;

    async function carregar() {
      try {
        setCarregando(true);
        setErro("");

        const resposta = await fetch("/api/corredor-lobito", {
          cache: "no-store",
        });

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar os dados do Observatório.");
        }

        const corredor: DadosCorredor = await resposta.json();

        if (!corredor.sucesso) {
          throw new Error("A API do Observatório devolveu uma resposta inválida.");
        }

        if (activo) setDados(corredor);
      } catch (erroCarregamento) {
        if (activo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : "Erro ao consultar os dados."
          );
        }
      } finally {
        if (activo) setCarregando(false);
      }
    }

    carregar();

    return () => {
      activo = false;
    };
  }, []);

  const producao = dados?.producao ?? [];
  const transportes = dados?.transportes ?? [];
  const infraestruturas = dados?.infraestruturas ?? [];
  const agroindustrias = dados?.agroindustrias ?? [];
  const oportunidades = dados?.oportunidades ?? [];

  const todosRegistos = useMemo(
    () => [
      ...producao,
      ...transportes,
      ...infraestruturas,
      ...agroindustrias,
      ...oportunidades,
    ],
    [producao, transportes, infraestruturas, agroindustrias, oportunidades]
  );

  const provincias = useMemo(() => {
    const nomes = todosRegistos.flatMap(provinciasRegisto);
    return [...new Set(nomes)].sort((a, b) => a.localeCompare(b, "pt"));
  }, [todosRegistos]);

  function filtrar(registos: Registo[]) {
    if (provinciaSelecionada === "Todas") return registos;

    return registos.filter((registo) =>
      provinciasRegisto(registo).includes(provinciaSelecionada)
    );
  }

  const cartoesResumo = [
    { titulo: "Registos de produção", valor: producao.length },
    { titulo: "Registos de transporte", valor: transportes.length },
    { titulo: "Infraestruturas", valor: infraestruturas.length },
    {
      titulo: "Agroindústrias e oportunidades",
      valor: agroindustrias.length + oportunidades.length,
    },
  ];

  return (
    <section
      id="inteligencia-territorial"
      className="mx-auto mt-12 w-full max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl bg-green-950 p-6 text-white md:p-8">
        <p className="text-xs font-bold tracking-[0.2em] text-green-300">
          AGROINOVA ANGOLA · OBSERVATÓRIO
        </p>
        <h2 className="mt-3 text-2xl font-bold md:text-3xl">
          Inteligência territorial e económica
        </h2>
        <p className="mt-3 max-w-3xl text-left text-sm leading-6 text-green-100">
          Acompanhamento da produção agropecuária nas províncias de análise,
          dos fluxos efectivos de mercadorias, das infraestruturas,
          da agroindústria e das oportunidades económicas do Corredor do Lobito.
        </p>
      </div>

      {erro && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {erro}
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cartoesResumo.map((item) => (
          <div
            key={item.titulo}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.titulo}</p>
            <p className="mt-2 text-3xl font-bold text-green-900">
              {carregando ? "—" : item.valor.toLocaleString("pt-PT")}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="font-semibold text-slate-900">Filtrar por província</p>
          <p className="mt-1 text-xs text-slate-500">
            O filtro aplica-se aos cinco pilares, incluindo origem e destino dos transportes.
          </p>
        </div>
        <select
          value={provinciaSelecionada}
          onChange={(evento) => setProvinciaSelecionada(evento.target.value)}
          className="min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
        >
          <option value="Todas">Todas as províncias</option>
          {provincias.map((provincia) => (
            <option key={provincia} value={provincia}>
              {provincia}
            </option>
          ))}
        </select>
      </div>

      {carregando ? (
        <div className="mt-8 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          A carregar informação territorial e económica...
        </div>
      ) : (
        <>
          <SecaoPilar
            numero="01"
            titulo="Produção agropecuária"
            descricao="Produção anual por província, cultura, campanha, área cultivada, quantidade produzida e produtividade, com base nos levantamentos próprios do Observatório."
            registos={filtrar(producao)}
            tipo="produção"
            vazio="Ainda não existem registos de produção agropecuária publicados para esta selecção. A ausência de registos não representa ausência de actividade agrícola."
          />

          <SecaoPilar
            numero="02"
            titulo="Logística e infraestruturas"
            descricao="Infraestruturas ferroviárias, rodoviárias, portuárias, armazenagem, conservação, recolha e escoamento da produção."
            registos={filtrar(infraestruturas)}
            tipo="infraestrutura"
            vazio="Ainda não existem infraestruturas publicadas nesta categoria ou província. O levantamento permanece pendente."
          />

          <SecaoPilar
            numero="03"
            titulo="Transporte e fluxos de mercadorias"
            descricao="Registos de mercadorias efectivamente transportadas, com quantidades, origem, destino, modalidade e operador. Não representa metas ou capacidade projectada."
            registos={filtrar(transportes)}
            tipo="transporte"
            vazio="Ainda não existem fluxos de transporte publicados. Os volumes só serão apresentados quando forem registados e validados."
          />

          <SecaoPilar
            numero="04"
            titulo="Agroindústria e transformação"
            descricao="Unidades agroindustriais, transformação de produtos agrícolas, capacidade instalada, operadores e actividades industriais."
            registos={filtrar(agroindustrias)}
            tipo="agroindústria"
            vazio="Ainda não existem unidades agroindustriais publicadas para esta selecção. É necessário prosseguir o levantamento territorial."
          />

          <SecaoPilar
            numero="05"
            titulo="Oportunidades e investimento"
            descricao="Projectos, oportunidades de investimento, iniciativas de desenvolvimento e potencial de integração económica do Corredor."
            registos={filtrar(oportunidades)}
            tipo="oportunidade"
            vazio="Não existem oportunidades publicadas para esta selecção. A ausência de registos não significa ausência de potencial de investimento."
          />
        </>
      )}

      <div className="mt-8 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
        Informação proveniente das bases de dados próprias do Observatório
        do Corredor do Lobito. A produção provincial e os fluxos efectivos
        de transporte são apresentados separadamente. Os registos dependem
        da publicação e validação das respectivas fontes. Valores não
        registados não são estimados nem tratados como zero.
      </div>
    </section>
  );
}