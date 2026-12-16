"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  Truck,
  XCircle,
} from "lucide-react";

type ItemEncomenda = {
  id: string;
  nome_produto: string;
  unidade: string;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
};

type Encomenda = {
  id: string;
  grupo_compra_id: string;
  comprador_id: string;
  vendedor_id: string;
  nome_comprador?: string | null;
  destinatario: string;
  telefone_entrega: string;
  provincia_entrega: string;
  municipio_entrega: string;
  endereco_entrega: string;
  subtotal: number;
  custo_entrega: number;
  total: number;
  moeda: string;
  estado: string;
  estado_pagamento: string;
  metodo_pagamento: string;
  criado_em: string;
  itens: ItemEncomenda[];
  papel: "comprador" | "vendedor";
};

type Negociacao = {
  id: string;
  produto_id: string;
  comprador_id: string;
  vendedor_id: string;
  nome_comprador?: string | null;
  quantidade: number;
  preco_proposto: number | null;
  estado: string;
  mensagem_comprador: string | null;
  mensagem_vendedor: string | null;
  criada_em: string;
  papel: "comprador" | "vendedor";
  produto: { id: string; nome: string; unidade: string } | null;
};

type Separador = "todas" | "compras" | "vendas";

const estados: Record<
  string,
  { titulo: string; classe: string; descricao: string }
> = {
  aguardando_pagamento: {
    titulo: "A aguardar pagamento",
    classe: "bg-amber-50 text-amber-800 ring-amber-200",
    descricao: "A encomenda aguarda confirmação do pagamento.",
  },
  pago: {
    titulo: "Pago",
    classe: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    descricao: "O pagamento foi confirmado.",
  },
  em_preparacao: {
    titulo: "Em preparação",
    classe: "bg-blue-50 text-blue-800 ring-blue-200",
    descricao: "O vendedor está a preparar os produtos.",
  },
  enviado: {
    titulo: "Enviado",
    classe: "bg-indigo-50 text-indigo-800 ring-indigo-200",
    descricao: "A encomenda foi enviada.",
  },
  entregue: {
    titulo: "Entregue",
    classe: "bg-green-50 text-green-800 ring-green-200",
    descricao: "A encomenda foi entregue.",
  },
  cancelado: {
    titulo: "Cancelado",
    classe: "bg-red-50 text-red-800 ring-red-200",
    descricao: "Esta encomenda foi cancelada.",
  },
};

function formatarPreco(valor: number | string | null | undefined) {
  const numero = Number(valor ?? 0);

  return `${new Intl.NumberFormat("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numero) ? numero : 0)} Kz`;
}

function formatarData(valor: string) {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) return "Data indisponível";

  return data.toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatarEstado(valor: string) {
  return estados[valor] ?? {
    titulo: valor.replaceAll("_", " "),
    classe: "bg-slate-100 text-slate-700 ring-slate-200",
    descricao: "Estado actual da encomenda.",
  };
}

export default function EncomendasPage() {
  const [encomendas, setEncomendas] = useState<Encomenda[]>([]);
  const [separador, setSeparador] = useState<Separador>("todas");
  const [carregando, setCarregando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroAcao, setErroAcao] = useState("");
  const [actualizandoEncomendaId, setActualizandoEncomendaId] = useState("");
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([]);
  const [precosPropostos, setPrecosPropostos] = useState<Record<string, string>>({});
  const [mensagensPropostas, setMensagensPropostas] = useState<Record<string, string>>({});
  const [aActualizarNegociacao, setAActualizarNegociacao] = useState("");
  const [erroNegociacao, setErroNegociacao] = useState("");
  const [sucessoNegociacao, setSucessoNegociacao] = useState("");
  const router = useRouter();

  useEffect(() => {
    let activo = true;

    async function verificarSessao() {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (activo && (error || !user)) {
        router.replace("/mercado/entrar?redirect=%2Fmercado%2Fencomendas");
      }
    }

    void verificarSessao();

    return () => {
      activo = false;
    };
  }, [router]);

  const carregarEncomendas = useCallback(async (silencioso = false) => {
    if (silencioso) {
      setActualizando(true);
    } else {
      setCarregando(true);
    }

    setErro("");

    try {
      const resposta = await fetch("/api/mercado/encomendas", {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          resultado.erro || "Não foi possível carregar as encomendas.",
        );
      }

      setEncomendas(
        Array.isArray(resultado.encomendas)
          ? resultado.encomendas
          : [],
      );
    } catch (erroConsulta) {
      setErro(
        erroConsulta instanceof Error
          ? erroConsulta.message
          : "Ocorreu um erro ao carregar as encomendas.",
      );
    } finally {
      setCarregando(false);
      setActualizando(false);
    }
  }, []);

  const actualizarEstado = async (
    encomenda: Encomenda,
    novoEstado: string,
  ) => {
    setActualizandoEncomendaId(encomenda.id);
    setErroAcao("");

    try {
      const resposta = await fetch("/api/mercado/encomendas", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          encomenda_id: encomenda.id,
          estado: novoEstado,
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          resultado.erro || "Não foi possível actualizar a encomenda.",
        );
      }

      await carregarEncomendas(true);
    } catch (erroActualizacao) {
      setErroAcao(
        erroActualizacao instanceof Error
          ? erroActualizacao.message
          : "Ocorreu um erro ao actualizar a encomenda.",
      );
    } finally {
      setActualizandoEncomendaId("");
    }
  };
  const carregarNegociacoes = useCallback(async () => {
    try {
      const resposta = await fetch("/api/mercado/negociacoes", {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.erro || "Não foi possível carregar as negociações.");
      }

      setNegociacoes(
        Array.isArray(resultado.negociacoes) ? resultado.negociacoes : []
      );
    } catch (error) {
      setErroNegociacao(
        error instanceof Error ? error.message : "Erro ao carregar negociações."
      );
    }
  }, []);

  const responderNegociacao = async (
    negociacao: Negociacao,
    acao: "propor" | "aceitar" | "rejeitar"
  ) => {
    setAActualizarNegociacao(negociacao.id);
    setErroNegociacao("");
    setSucessoNegociacao("");

    try {
      const resposta = await fetch("/api/mercado/negociacoes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: negociacao.id,
          acao,
          ...(acao === "propor"
            ? {
                preco_proposto: Number(precosPropostos[negociacao.id]),
                mensagem_vendedor: mensagensPropostas[negociacao.id] || "",
              }
            : {}),
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.erro || "Não foi possível actualizar a negociação.");
      }

      if (acao === "aceitar") {
        const precoAceite = Number(negociacao.preco_proposto);

        if (!Number.isFinite(precoAceite) || precoAceite <= 0) {
          throw new Error("A proposta não contém um preço válido.");
        }

        const chaveCarrinho = "agroinova-mercado-carrinho";
        const carrinhoActual = JSON.parse(
          window.localStorage.getItem(chaveCarrinho) || "[]"
        );

        const itemActualizado = {
          id: negociacao.produto_id,
          nome: negociacao.produto?.nome || "Produto negociado",
          preco: precoAceite,
          unidade: negociacao.produto?.unidade || "unidade",
          quantidade: Number(negociacao.quantidade),
          negociavel: false,
          negociacao_id: negociacao.id,
        };

        const existe = carrinhoActual.some(
          (item: { id: string }) => item.id === negociacao.produto_id
        );

        const novoCarrinho = existe
          ? carrinhoActual.map((item: { id: string }) =>
              item.id === negociacao.produto_id
                ? { ...item, ...itemActualizado }
                : item
            )
          : [...carrinhoActual, itemActualizado];

        window.localStorage.setItem(
          chaveCarrinho,
          JSON.stringify(novoCarrinho)
        );
      }

      setSucessoNegociacao(
        resultado.mensagem || "Negociação actualizada com sucesso."
      );
      await carregarNegociacoes();
    } catch (error) {
      setErroNegociacao(
        error instanceof Error ? error.message : "Erro ao actualizar a negociação."
      );
    } finally {
      setAActualizarNegociacao("");
    }
  };

  useEffect(() => {
    void carregarEncomendas();
    void carregarNegociacoes();
  }, [carregarEncomendas, carregarNegociacoes]);
  useEffect(() => {
    const intervaloNegociacoes = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void carregarNegociacoes();
      }
    }, 10000);

    const actualizarAoVoltar = () => {
      if (document.visibilityState === "visible") {
        void carregarNegociacoes();
      }
    };

    window.addEventListener("focus", actualizarAoVoltar);
    document.addEventListener("visibilitychange", actualizarAoVoltar);

    return () => {
      window.clearInterval(intervaloNegociacoes);
      window.removeEventListener("focus", actualizarAoVoltar);
      document.removeEventListener("visibilitychange", actualizarAoVoltar);
    };
  }, [carregarNegociacoes]);

  const compras = useMemo(
    () => encomendas.filter((item) => item.papel === "comprador"),
    [encomendas],
  );

  const vendas = useMemo(
    () => encomendas.filter((item) => item.papel === "vendedor"),
    [encomendas],
  );

  const lista = useMemo(() => {
    if (separador === "compras") return compras;
    if (separador === "vendas") return vendas;
    return encomendas;
  }, [separador, compras, vendas, encomendas]);

  const totalCompras = compras.reduce(
    (soma, item) => soma + Number(item.total || 0),
    0,
  );

  const pendentes = vendas.filter(
    (item) =>
      item.estado === "aguardando_pagamento" ||
      item.estado === "em_preparacao",
  ).length;

  return (
    <main className="min-h-screen bg-[#f5f8f5] pb-16">
      <div className="border-b border-emerald-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <Link
            href="/mercado"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={17} />
            Voltar ao Mercado
          </Link>

          <div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                AGROINOVA ANGOLA · MERCADO
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#17221b] sm:text-4xl">
                As minhas encomendas
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                Acompanha as tuas compras, gere as vendas e consulta o estado
                de cada encomenda num único lugar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void carregarEncomendas(true)}
              disabled={carregando || actualizando}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={actualizando ? "animate-spin" : ""}
              />
              Actualizar
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Total de encomendas
              </span>
              <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <Package size={19} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-extrabold tabular-nums text-[#17221b]">
              {encomendas.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Compras e vendas registadas
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                As minhas compras
              </span>
              <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <ShoppingBag size={19} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-extrabold tabular-nums text-[#17221b]">
              {compras.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Encomendas efectuadas
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                As minhas vendas
              </span>
              <span className="rounded-xl bg-violet-50 p-2.5 text-violet-700">
                <Store size={19} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-extrabold tabular-nums text-[#17221b]">
              {vendas.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Encomendas dos clientes
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Vendas por acompanhar
              </span>
              <span className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                <Clock3 size={19} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-extrabold tabular-nums text-[#17221b]">
              {pendentes}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Vendas pendentes de pagamento ou preparação
            </p>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Volume das minhas compras
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#166534] sm:text-3xl">
            {formatarPreco(totalCompras)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Valor total das encomendas em que és o comprador.
          </p>
        </section>

        <section className="mt-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Negociações de preços</h2>
              <p className="mt-1 text-sm text-gray-500">
                Consulte propostas e responda às negociações dos produtos.
              </p>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-800">
              {negociacoes.length} negociação(ões)
            </span>
          </div>

          {erroNegociacao && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {erroNegociacao}
            </p>
          )}

          {sucessoNegociacao && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {sucessoNegociacao}
            </p>
          )}

          {negociacoes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
              Ainda não existem negociações de preços.
            </div>
          ) : (
            <div className="space-y-4">
              {negociacoes.map((negociacao) => (
                <article
                  key={negociacao.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {negociacao.produto?.nome || "Produto indisponível"}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Quantidade: {negociacao.quantidade}{" "}
                        {negociacao.produto?.unidade || ""}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(negociacao.criada_em).toLocaleString("pt-AO")}
                      </p>
                    </div>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                      {negociacao.estado.replaceAll("_", " ")}
                    </span>
                  </div>

                  {negociacao.mensagem_comprador && (
                    <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                      <strong>Mensagem do comprador:</strong>{" "}
                      {negociacao.mensagem_comprador}
                    </div>
                  )}

                  {negociacao.estado === "solicitada" &&
                    negociacao.papel === "vendedor" && (
                      <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Preço proposto (Kz)
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={precosPropostos[negociacao.id] || ""}
                            onChange={(e) =>
                              setPrecosPropostos((actual) => ({
                                ...actual,
                                [negociacao.id]: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                            placeholder="Introduza o preço"
                          />
                        </label>

                        <label className="block text-sm font-medium text-gray-700">
                          Mensagem (opcional)
                          <textarea
                            value={mensagensPropostas[negociacao.id] || ""}
                            onChange={(e) =>
                              setMensagensPropostas((actual) => ({
                                ...actual,
                                [negociacao.id]: e.target.value,
                              }))
                            }
                            rows={2}
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                            placeholder="Condições da proposta..."
                          />
                        </label>

                        <button
                          type="button"
                          disabled={
                            aActualizarNegociacao === negociacao.id ||
                            !precosPropostos[negociacao.id] ||
                            Number(precosPropostos[negociacao.id]) <= 0
                          }
                          onClick={() =>
                            void responderNegociacao(negociacao, "propor")
                          }
                          className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {aActualizarNegociacao === negociacao.id
                            ? "A enviar..."
                            : "Enviar proposta"}
                        </button>
                      </div>
                    )}

                  {negociacao.estado === "proposta_enviada" && (
                    <div className="mt-4 rounded-lg bg-blue-50 p-3">
                      <p className="text-sm font-semibold text-blue-900">
                        Proposta:{" "}
                        {negociacao.preco_proposto !== null
                          ? `${Number(negociacao.preco_proposto).toLocaleString("pt-AO")} Kz`
                          : "Preço não indicado"}
                      </p>
                      {negociacao.mensagem_vendedor && (
                        <p className="mt-1 text-sm text-blue-800">
                          {negociacao.mensagem_vendedor}
                        </p>
                      )}

                      {negociacao.papel === "comprador" && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={aActualizarNegociacao === negociacao.id}
                            onClick={() =>
                              void responderNegociacao(negociacao, "aceitar")
                            }
                            className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                          >
                            Aceitar proposta
                          </button>
                          <button
                            type="button"
                            disabled={aActualizarNegociacao === negociacao.id}
                            onClick={() =>
                              void responderNegociacao(negociacao, "rejeitar")
                            }
                            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Rejeitar
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {negociacao.estado === "aceite" && (
                    <p className="mt-3 text-sm font-medium text-green-700">
                      Proposta aceite.
                    </p>
                  )}

                  {negociacao.estado === "rejeitada" && (
                    <p className="mt-3 text-sm font-medium text-red-700">
                      Negociação rejeitada.
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="mt-9">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-extrabold text-[#17221b]">
                Histórico de encomendas
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Consulta os artigos, valores e estados de cada operação.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {(
                [
                  ["todas", "Todas", encomendas.length],
                  ["compras", "Compras", compras.length],
                  ["vendas", "Vendas", vendas.length],
                ] as const
              ).map(([valor, titulo, quantidade]) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => setSeparador(valor)}
                  className={`inline-flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-bold transition ${
                    separador === valor
                      ? "bg-[#166534] text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  <span>{titulo}</span>
                  <span
                    className={`inline-flex min-w-7 items-center justify-center rounded-lg px-2 py-1 text-xs tabular-nums ${
                      separador === valor
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {quantidade}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {carregando ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <LoaderCircle
                size={34}
                className="animate-spin text-emerald-700"
              />
              <p className="mt-4 text-sm font-semibold text-slate-600">
                A carregar as tuas encomendas...
              </p>
            </div>
          ) : erro ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <XCircle className="mx-auto text-red-600" size={30} />
              <p className="mt-3 font-bold text-red-800">
                Não foi possível carregar os dados
              </p>
              <p className="mt-1 text-sm text-red-700">{erro}</p>
              <button
                type="button"
                onClick={() => void carregarEncomendas()}
                className="mt-4 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-800"
              >
                Tentar novamente
              </button>
            </div>
          ) : lista.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-emerald-200 bg-white px-5 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                {separador === "vendas" ? (
                  <Store size={29} />
                ) : (
                  <ShoppingBag size={29} />
                )}
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-[#17221b]">
                {separador === "vendas"
                  ? "Ainda não recebeste encomendas"
                  : separador === "compras"
                    ? "Ainda não efectuaste compras"
                    : "Ainda não tens encomendas"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Quando realizares uma compra ou receberes uma encomenda como
                vendedor, os respectivos registos aparecerão aqui.
              </p>
              <Link
                href="/mercado"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#14532d]"
              >
                Explorar o Mercado
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {lista.map((encomenda) => {
                const estado = formatarEstado(encomenda.estado);
                const proximaAcao =
                  encomenda.estado === "pago"
                    ? { valor: "em_preparacao", titulo: "Iniciar preparação" }
                    : encomenda.estado === "em_preparacao"
                      ? { valor: "enviado", titulo: "Marcar como enviado" }
                      : encomenda.estado === "enviado"
                        ? { valor: "entregue", titulo: "Confirmar entrega" }
                        : null;
                const pagamentoPendente =
                  encomenda.estado_pagamento === "demonstracao_pendente" ||
                  encomenda.estado_pagamento === "pendente";

                return (
                  <article
                    key={encomenda.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 border-b border-slate-100 bg-[#fbfdfb] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#17221b]">
                            #{encomenda.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${estado.classe}`}
                          >
                            {estado.titulo}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            {formatarData(encomenda.criado_em)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            {encomenda.papel === "comprador" ? (
                              <ShoppingBag size={14} />
                            ) : (
                              <Store size={14} />
                            )}
                            {encomenda.papel === "comprador"
                              ? "Compra"
                              : "Venda"}
                          </span>
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs font-medium text-slate-400">
                          Total da encomenda
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#166534]">
                          {formatarPreco(encomenda.total)}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_280px]">
                      <div className="min-w-0">
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Artigos da encomenda
                        </p>

                        <div className="space-y-3">
                          {(encomenda.itens ?? []).map((item) => (
                            <div
                              key={item.id}
                              className="flex items-start justify-between gap-4"
                            >
                              <div className="min-w-0">
                                <p className="break-words text-sm font-bold text-slate-800">
                                  {item.nome_produto}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {item.quantidade} {item.unidade} ×{" "}
                                  {formatarPreco(item.preco_unitario)}
                                </p>
                              </div>
                              <p className="shrink-0 text-sm font-bold text-slate-700">
                                {formatarPreco(item.subtotal)}
                              </p>
                            </div>
                          ))}
                        </div>

                        {encomenda.papel === "vendedor" && (

                          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">

                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">

                              Comprador

                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800">

                              {encomenda.nome_comprador || "Nome não disponível"}

                            </p>

                          </div>

                        )}

                        <div className="mt-5 border-t border-slate-100 pt-4">
                          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                            <MapPin size={14} />
                            Entrega
                          </p>
                          <p className="mt-2 text-sm font-semibold text-slate-700">
                            {encomenda.destinatario}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {encomenda.endereco_entrega},{" "}
                            {encomenda.municipio_entrega},{" "}
                            {encomenda.provincia_entrega}
                          </p>
                        </div>
                      </div>

                      <aside className="rounded-xl border border-slate-100 bg-[#f8faf8] p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Resumo
                        </p>

                        <div className="mt-4 space-y-3 text-sm">
                          <div className="flex justify-between gap-3 text-slate-500">
                            <span>Subtotal</span>
                            <span className="font-semibold text-slate-700">
                              {formatarPreco(encomenda.subtotal)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3 text-slate-500">
                            <span>Entrega</span>
                            <span className="font-semibold text-slate-700">
                              {formatarPreco(encomenda.custo_entrega)}
                            </span>
                          </div>
                          <div className="border-t border-slate-200 pt-3">
                            <div className="flex justify-between gap-3">
                              <span className="font-bold text-slate-700">
                                Total
                              </span>
                              <span className="font-extrabold text-[#166534]">
                                {formatarPreco(encomenda.total)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-3">
                          <p className="text-xs font-bold text-slate-600">
                            Estado do pagamento
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {encomenda.estado_pagamento.replaceAll("_", " ")}
                          </p>
                          {pagamentoPendente && (
                            <p className="mt-2 text-xs leading-5 text-amber-700">
                              Pagamento de demonstração pendente. Ainda não
                              foi recebido qualquer pagamento real.
                            </p>
                          )}
                          {encomenda.estado_pagamento === "pago" && (
                            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={14} />
                              Pagamento confirmado
                            </p>
                          )}
                        </div>

                        <p className="mt-4 text-xs leading-5 text-slate-500">
                          {estado.descricao}
                        </p>
                      </aside>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                        {encomenda.estado === "entregue" ? (
                          <CheckCircle2 size={15} className="text-emerald-600" />
                        ) : encomenda.estado === "enviado" ? (
                          <Truck size={15} className="text-blue-600" />
                        ) : encomenda.estado === "cancelado" ? (
                          <XCircle size={15} className="text-red-600" />
                        ) : (
                          <Clock3 size={15} className="text-amber-600" />
                        )}
                        {estado.titulo}
                      </span>
                      <Link
                        href="/mercado"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 transition hover:text-emerald-600"
                      >
                        Voltar ao Mercado
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}