"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ItemCarrinho = {
  id: string;
  nome: string;
  preco: number | null;
  unidade: string;
  quantidade: number;
  negociavel?: boolean;
  negociacao_id?: string;
};

type DadosEntrega = {
  destinatario: string;
  telefone_entrega: string;
  provincia_entrega: string;
  municipio_entrega: string;
  endereco_entrega: string;
  instrucoes_entrega: string;
};

const CHAVE_CARRINHO = "agroinova-mercado-carrinho";

const dadosIniciais: DadosEntrega = {
  destinatario: "",
  telefone_entrega: "",
  provincia_entrega: "",
  municipio_entrega: "",
  endereco_entrega: "",
  instrucoes_entrega: "",
};

function formatarPreco(valor: number) {
  return new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency: "AOA",
    maximumFractionDigits: 2,
  }).format(valor);
}

const CONFIGURACAO_CHECKOUT = {
  descontoPercentual: 0,
  descontoFixo: 0,
  comissaoAgroinovaPercentual: 5,
  taxasPagamento: {
    "multicaixa-express": 0,
    visa: 0,
    mastercard: 0,
    "unitel-money": 0,
    "referencia-multicaixa": 0,
  } as Record<string, number>,
};
export default function CheckoutPage() {
  const router = useRouter();

  useEffect(() => {
    let activo = true;

    async function verificarSessao() {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (activo && (error || !user)) {
        router.replace("/mercado/entrar?redirect=%2Fmercado%2Fcheckout");
      }
    }

    void verificarSessao();

    return () => {
      activo = false;
    };
  }, [router]);

  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [dados, setDados] = useState<DadosEntrega>(dadosIniciais);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [aSubmeter, setASubmeter] = useState(false);
  const [metodoPagamento, setMetodoPagamento] = useState("");
  const [modalidadeExpress, setModalidadeExpress] = useState("");
  const [telefoneExpress, setTelefoneExpress] = useState("");
  const [telefoneUnitel, setTelefoneUnitel] = useState("");

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(CHAVE_CARRINHO);

      if (guardado) {
        const itens: unknown = JSON.parse(guardado);

        if (Array.isArray(itens)) {
          const validos = itens.filter((item): item is ItemCarrinho =>
            item !== null &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.nome === "string" &&
            (item.preco === null || (typeof item.preco === "number" && Number.isFinite(item.preco))) &&
            typeof item.unidade === "string" &&
            Number.isInteger(item.quantidade) &&
            item.quantidade > 0
          );

          setCarrinho(validos.map((item) => ({ ...item, negociavel: item.negociavel === true || item.preco === null })));
        }
      }
    } catch {
      localStorage.removeItem(CHAVE_CARRINHO);
      setErro("Não foi possível ler o carrinho guardado. Adiciona novamente os produtos.");
    } finally {
      setCarregado(true);
    }
  }, []);

  useEffect(() => {
    if (carregado) {
      localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    }
  }, [carrinho, carregado]);

  function actualizarCampo(campo: keyof DadosEntrega, valor: string) {
    setDados((actual) => ({ ...actual, [campo]: valor }));
  }

  function alterarQuantidade(id: string, nome: string, quantidade: number) {
    if (!Number.isInteger(quantidade) || quantidade < 1) return;

    setCarrinho((actual) =>
      actual.map((item) =>
        item.id === id && item.nome === nome ? { ...item, quantidade } : item
      )
    );
  }

  function removerProduto(id: string, nome: string) {
    setCarrinho((actual) => actual.filter((item) => item.id !== id || item.nome !== nome));
  }

  const subtotalIndicativo = carrinho.reduce(
    (total, item) => total + (item.preco ?? 0) * item.quantidade,
    0
  );

  const totalArtigos = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  const descontoCalculado = Math.min(
    subtotalIndicativo,
    subtotalIndicativo * (CONFIGURACAO_CHECKOUT.descontoPercentual / 100) +
      CONFIGURACAO_CHECKOUT.descontoFixo
  );

  const subtotalComDesconto = Math.max(
    0,
    subtotalIndicativo - descontoCalculado
  );

  const taxaPagamentoPercentual =
    CONFIGURACAO_CHECKOUT.taxasPagamento[metodoPagamento] ?? 0;

  const taxaPagamentoCalculada =
    subtotalComDesconto * (taxaPagamentoPercentual / 100);

  const totalFinalIndicativo =
    subtotalComDesconto + taxaPagamentoCalculada;

  const comissaoAgroinovaCalculada =
    Math.round(
      (subtotalComDesconto *
        (CONFIGURACAO_CHECKOUT.comissaoAgroinovaPercentual / 100) +
        Number.EPSILON) *
        100
    ) / 100;

  const liquidoVendedoresIndicativo =
    Math.round(
      (subtotalComDesconto - comissaoAgroinovaCalculada + Number.EPSILON) *
        100
    ) / 100;

  const temNegociaveis = carrinho.some(
    (item) => item.negociavel || item.preco === null
  );

  async function submeterCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setSucesso("");

    if (temNegociaveis) {
      const itensNegociaveis = carrinho.filter(
        (item) => item.negociavel || item.preco === null
      );

      setASubmeter(true);

      try {
        for (const item of itensNegociaveis) {
          const resposta = await fetch("/api/mercado/negociacoes", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              produto_id: item.id,
              quantidade: item.quantidade,
              mensagem_comprador: "Pedido de negociação iniciado pelo carrinho.",
            }),
          });

          const resultado = await resposta.json().catch(() => null);

          if (!resposta.ok) {
            throw new Error(
              resultado?.erro ?? "Não foi possível enviar um pedido de negociação."
            );
          }

          setCarrinho((actual) =>
            actual.filter(
              (actualItem) =>
                actualItem.id !== item.id || actualItem.nome !== item.nome
            )
          );
        }

        setSucesso(
          "Pedido(s) de negociação enviado(s) ao(s) vendedor(es). Os produtos com preço definido permanecem no carrinho."
        );
      } catch (erroNegociacao) {
        setErro(
          erroNegociacao instanceof Error
            ? erroNegociacao.message
            : "Ocorreu um erro ao enviar o pedido de negociação."
        );
      } finally {
        setASubmeter(false);
      }

      return;
    }

    if (!metodoPagamento) {
      setErro("Selecciona um método de pagamento para continuar.");
      return;
    }

    setErro(
      "O método seleccionado ainda não está conectado ao sistema de pagamentos da AGROINOVA ANGOLA. A finalização de compras estará disponível após a integração com a EMIS e os respectivos prestadores. O teu carrinho foi preservado."
    );
    return;

    if (carrinho.length === 0) {
      setErro("O carrinho está vazio.");
      return;
    }

    if (carrinho.length > 50) {
      setErro("O carrinho não pode ultrapassar 50 produtos diferentes.");
      return;
    }

    setASubmeter(true);

    try {
      const resposta = await fetch("/api/mercado/encomendas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itens: carrinho.map((item) => ({
            product_id: item.id,
            quantidade: item.quantidade,
            ...(item.negociacao_id ? { negociacao_id: item.negociacao_id } : {}),
          })),
          ...dados,
        }),
      });

      const resultado = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        if (resposta.status === 401) {
          setErro("Inicia sessão para concluir a encomenda.");
        } else {
          setErro(
            resultado?.erro ??
            "Não foi possível concluir a encomenda. Verifica os dados e tenta novamente."
          );
        }
        return;
      }

      localStorage.removeItem(CHAVE_CARRINHO);
      setCarrinho([]);
      setSucesso("Encomenda criada com sucesso. A consultar as tuas encomendas...");

      router.push("/mercado/encomendas");
    } catch {
      setErro("Não foi possível contactar o servidor. Verifica a ligação e tenta novamente.");
    } finally {
      setASubmeter(false);
    }
  }

  if (!carregado) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-sm text-slate-600">A carregar o carrinho...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <a
          href="/mercado"
          className="text-sm font-semibold text-green-800 hover:underline"
        >
          Voltar ao Mercado
        </a>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Finalizar encomenda
        </h1>
        <p className="mt-2 text-slate-600">
          Confirma os produtos e indica os dados necessários para a entrega.
        </p>
      </div>

      {erro && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {erro}
          {erro.includes("Inicia sessão") && (
            <a
              href="/mercado/entrar"
              className="ml-2 font-bold underline"
            >
              Iniciar sessão
            </a>
          )}
        </div>
      )}

      {sucesso && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {sucesso}
        </div>
      )}

      {carrinho.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            O teu carrinho está vazio
          </h2>
          <p className="mt-2 text-slate-600">
            Adiciona produtos ao carrinho antes de finalizar a encomenda.
          </p>
          <a
            href="/mercado"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-700 px-6 py-3 font-bold text-white hover:bg-green-800"
          >
            Explorar produtos
          </a>
        </section>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-8">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  Produtos seleccionados
                </h2>
                <span className="text-sm text-slate-500">
                  {totalArtigos} artigo(s)
                </span>
              </div>

              <div className="divide-y divide-slate-200">
                {carrinho.map((item) => (
                  <article
                    key={`${item.id}-${item.nome}`}
                    className="flex flex-col gap-4 py-5 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900">
                        {item.nome}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.preco === null ? "A negociar" : formatarPreco(item.preco)} / {item.unidade}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        Indicativo: {item.preco === null ? "A aguardar confirmação do vendedor" : formatarPreco(item.preco * item.quantidade)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="sr-only" htmlFor={`quantidade-${item.id}-${item.nome}`}>
                        Quantidade de {item.nome}
                      </label>
                      <input
                        id={`quantidade-${item.id}-${item.nome}`}
                        type="number"
                        min="1"
                        max="1000000"
                        step="1"
                        value={item.quantidade}
                        onChange={(event) =>
                          alterarQuantidade(item.id, item.nome, Number(event.target.value))
                        }
                        className="min-h-11 w-24 rounded-lg border border-slate-300 px-3 text-center text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => removerProduto(item.id, item.nome)}
                        className="min-h-11 rounded-lg border border-red-200 px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        Remover
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <form
              id="formulario-checkout"
              noValidate={temNegociaveis}
              onSubmit={submeterCheckout}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <h2 className="mb-5 text-xl font-bold text-slate-900">
                Dados de entrega
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="destinatario" className="mb-2 block text-sm font-semibold text-slate-700">
                    Nome do destinatário
                  </label>
                  <input
                    id="destinatario"
                    required
                    minLength={3}
                    maxLength={120}
                    value={dados.destinatario}
                    onChange={(event) => actualizarCampo("destinatario", event.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-slate-900 outline-none focus:border-green-700"
                    placeholder="Nome completo"
                  />
                </div>

                <div>
                  <label htmlFor="telefone" className="mb-2 block text-sm font-semibold text-slate-700">
                    Telefone
                  </label>
                  <input
                    id="telefone"
                    type="tel"
                    required
                    minLength={5}
                    maxLength={30}
                    value={dados.telefone_entrega}
                    onChange={(event) => actualizarCampo("telefone_entrega", event.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-slate-900 outline-none focus:border-green-700"
                    placeholder="Ex.: 923 000 000"
                  />
                </div>

                <div>
                  <label htmlFor="provincia" className="mb-2 block text-sm font-semibold text-slate-700">
                    Província
                  </label>
                  <input
                    id="provincia"
                    required
                    minLength={2}
                    maxLength={80}
                    value={dados.provincia_entrega}
                    onChange={(event) => actualizarCampo("provincia_entrega", event.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-slate-900 outline-none focus:border-green-700"
                    placeholder="Província de entrega"
                  />
                </div>

                <div>
                  <label htmlFor="municipio" className="mb-2 block text-sm font-semibold text-slate-700">
                    Município
                  </label>
                  <input
                    id="municipio"
                    required
                    minLength={2}
                    maxLength={100}
                    value={dados.municipio_entrega}
                    onChange={(event) => actualizarCampo("municipio_entrega", event.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-slate-900 outline-none focus:border-green-700"
                    placeholder="Município"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="endereco" className="mb-2 block text-sm font-semibold text-slate-700">
                    Endereço completo
                  </label>
                  <textarea
                    id="endereco"
                    required
                    minLength={5}
                    maxLength={300}
                    rows={3}
                    value={dados.endereco_entrega}
                    onChange={(event) => actualizarCampo("endereco_entrega", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-700"
                    placeholder="Rua, bairro, referência ou ponto de entrega"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="instrucoes" className="mb-2 block text-sm font-semibold text-slate-700">
                    Instruções adicionais (opcional)
                  </label>
                  <textarea
                    id="instrucoes"
                    maxLength={1000}
                    rows={3}
                    value={dados.instrucoes_entrega}
                    onChange={(event) => actualizarCampo("instrucoes_entrega", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-700"
                    placeholder="Informações úteis para a entrega"
                  />
                </div>
              </div>
              <section className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Método de pagamento
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Selecciona o método que pretendes utilizar para pagar a tua encomenda.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    aria-pressed={metodoPagamento === "multicaixa-express"}
                    onClick={() => { setMetodoPagamento("multicaixa-express"); setModalidadeExpress("telemovel"); setErro(""); }}
                    className={`flex min-h-36 flex-col items-center justify-center rounded-xl border p-3 text-center transition ${metodoPagamento === "multicaixa-express" ? "border-green-700 bg-green-50 ring-2 ring-green-700" : "border-slate-200 bg-white hover:border-green-600"}`}
                  >
                    <img src="/logos/multicaixa-express.jpg" alt="MULTICAIXA Express" className="mb-3 h-10 max-w-full object-contain" />
                    <span className="text-sm font-semibold text-slate-900">MULTICAIXA Express</span>
                    <span className="mt-2 text-xs font-semibold text-amber-700">Integração pendente</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={metodoPagamento === "visa"}
                    onClick={() => { setMetodoPagamento("visa"); setModalidadeExpress(""); setErro(""); }}
                    className={`flex min-h-36 flex-col items-center justify-center rounded-xl border p-3 text-center transition ${metodoPagamento === "visa" ? "border-green-700 bg-green-50 ring-2 ring-green-700" : "border-slate-200 bg-white hover:border-green-600"}`}
                  >
                    <span className="mb-3 text-3xl font-bold italic tracking-tight text-blue-800">VISA</span>
                    <span className="text-sm font-semibold text-slate-900">Cartão Visa</span>
                    <span className="mt-2 text-xs font-semibold text-amber-700">Integração pendente</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={metodoPagamento === "mastercard"}
                    onClick={() => { setMetodoPagamento("mastercard"); setModalidadeExpress(""); setErro(""); }}
                    className={`flex min-h-36 flex-col items-center justify-center rounded-xl border p-3 text-center transition ${metodoPagamento === "mastercard" ? "border-green-700 bg-green-50 ring-2 ring-green-700" : "border-slate-200 bg-white hover:border-green-600"}`}
                  >
                    <img src="/logos/mastercard.png" alt="Mastercard" className="mb-3 h-10 max-w-full object-contain" />
                    <span className="text-sm font-semibold text-slate-900">Cartão Mastercard</span>
                    <span className="mt-2 text-xs font-semibold text-amber-700">Integração pendente</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={metodoPagamento === "unitel-money"}
                    onClick={() => { setMetodoPagamento("unitel-money"); setModalidadeExpress(""); setErro(""); }}
                    className={`flex min-h-36 flex-col items-center justify-center rounded-xl border p-3 text-center transition ${metodoPagamento === "unitel-money" ? "border-green-700 bg-green-50 ring-2 ring-green-700" : "border-slate-200 bg-white hover:border-green-600"}`}
                  >
                    <img src="/logos/unitel-money.svg" alt="UNITEL Money" className="mb-3 h-12 max-w-full object-contain" />
                    <span className="text-sm font-semibold text-slate-900">UNITEL Money</span>
                    <span className="mt-2 text-xs font-semibold text-amber-700">Integração pendente</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={metodoPagamento === "referencia-multicaixa"}
                    onClick={() => { setMetodoPagamento("referencia-multicaixa"); setModalidadeExpress(""); setErro(""); }}
                    className={`flex min-h-36 flex-col items-center justify-center rounded-xl border p-3 text-center transition ${metodoPagamento === "referencia-multicaixa" ? "border-green-700 bg-green-50 ring-2 ring-green-700" : "border-slate-200 bg-white hover:border-green-600"}`}
                  >
                    <span className="mb-3 text-3xl font-bold text-slate-700">ATM</span>
                    <span className="text-sm font-semibold text-slate-900">Referência Multicaixa</span>
                    <span className="mt-2 text-xs font-semibold text-amber-700">Integração pendente</span>
                  </button>
                </div>

                {metodoPagamento === "multicaixa-express" && (
                  <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                    <h3 className="font-bold text-slate-900">
                      Como pretendes pagar com MULTICAIXA Express?
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Selecciona uma modalidade de pagamento.
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <button type="button" aria-pressed={modalidadeExpress === "telemovel"} onClick={() => { setModalidadeExpress("telemovel"); setErro(""); }} className={`rounded-xl border bg-white p-3 text-sm font-semibold ${modalidadeExpress === "telemovel" ? "border-green-700 ring-2 ring-green-700" : "border-slate-300"}`}>
                        Número de telemóvel
                      </button>
                      <button type="button" aria-pressed={modalidadeExpress === "qr"} onClick={() => { setModalidadeExpress("qr"); setErro(""); }} className={`rounded-xl border bg-white p-3 text-sm font-semibold ${modalidadeExpress === "qr" ? "border-green-700 ring-2 ring-green-700" : "border-slate-300"}`}>
                        QR Code
                      </button>
                      <button type="button" aria-pressed={modalidadeExpress === "iban"} onClick={() => { setModalidadeExpress("iban"); setErro(""); }} className={`rounded-xl border bg-white p-3 text-sm font-semibold ${modalidadeExpress === "iban" ? "border-green-700 ring-2 ring-green-700" : "border-slate-300"}`}>
                        Transferência por IBAN
                      </button>
                    </div>

                    {modalidadeExpress === "telemovel" && (
                      <div className="mt-4">
                        <label htmlFor="telefone-express" className="mb-2 block text-sm font-semibold text-slate-800">
                          Número associado ao MULTICAIXA Express
                        </label>
                        <input id="telefone-express" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={telefoneExpress} onChange={(event) => setTelefoneExpress(event.target.value)} placeholder="+244 9XX XXX XXX" className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-900 outline-none focus:border-green-700" />
                        <p className="mt-2 text-xs text-slate-600">
                          Não introduzas PIN nem códigos de autorização.
                        </p>
                      </div>
                    )}

                    {modalidadeExpress === "qr" && (
                      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                        O QR Code será gerado pelo sistema de pagamentos quando a integração oficial estiver activa. Ainda não é possível gerar um código válido.
                      </p>
                    )}

                    {modalidadeExpress === "iban" && (
                      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                        Os dados bancários serão apresentados após a configuração e validação do IBAN institucional da AGROINOVA ANGOLA.
                      </p>
                    )}

                    <p className="mt-3 text-xs text-slate-500">
                      Esta selecção não efectua qualquer pagamento.
                    </p>
                  </div>
                )}
                {metodoPagamento === "unitel-money" && (
                  <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                    <h3 className="font-bold text-slate-900">
                      Pagamento por UNITEL Money
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Indica o número de telemóvel associado à tua carteira UNITEL Money.
                    </p>
                    <label htmlFor="telefone-unitel" className="mb-2 mt-4 block text-sm font-semibold text-slate-800">
                      Número UNITEL Money
                    </label>
                    <input
                      id="telefone-unitel"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={20}
                      value={telefoneUnitel}
                      onChange={(event) => setTelefoneUnitel(event.target.value)}
                      placeholder="+244 9XX XXX XXX"
                      className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-900 outline-none focus:border-green-700"
                    />
                    <p className="mt-3 text-xs text-amber-800">
                      A solicitação de pagamento só estará disponível após a integração oficial com a UNITEL Money. Nunca introduzas o teu PIN.
                    </p>
                  </div>
                )}

                {metodoPagamento === "referencia-multicaixa" && (
                  <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                    <h3 className="font-bold text-slate-900">
                      Pagamento por Referência Multicaixa
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      Após a integração com o prestador de pagamentos, a AGROINOVA ANGOLA solicitará automaticamente a emissão dos dados de pagamento.
                    </p>
                    <div className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                      <div>
                        <span className="block text-xs text-slate-500">Entidade</span>
                        <span className="text-sm font-semibold text-slate-800">A emitir pelo sistema de pagamentos</span>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-500">Referência</span>
                        <span className="text-sm font-semibold text-slate-800">A emitir pelo sistema de pagamentos</span>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-500">Valor</span>
                        <span className="text-sm font-semibold text-slate-800">Calculado na criação do pagamento</span>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-amber-800">
                      Ainda não é possível emitir uma referência válida. Não efectues transferências para referências fornecidas fora do sistema.
                    </p>
                  </div>
                )}
                <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                  Podes seleccionar o método de pagamento e preencher os dados de entrega. A finalização da compra ficará disponível quando a integração com a EMIS e os respectivos prestadores estiver concluída.
                </p>
              </section>
            </form>
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
            <h2 className="text-xl font-bold text-slate-900">
              Resumo da encomenda
            </h2>

            <div className="mt-5 flex justify-between gap-4 text-sm text-slate-600">
              <span>Produtos</span>
              <span>{carrinho.length}</span>
            </div>

            <div className="mt-3 flex justify-between gap-4 text-sm text-slate-600">
              <span>Quantidade total</span>
              <span>{totalArtigos}</span>
            </div>

            <div className="my-5 border-t border-slate-200" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 text-slate-600">
                <span>Subtotal dos produtos</span>
                <span className="font-medium text-slate-900">
                  {formatarPreco(subtotalIndicativo)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-slate-600">
                <span>Desconto</span>
                <span className="font-medium text-green-700">
                  - {formatarPreco(descontoCalculado)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-slate-600">
                <span>
                  Taxa do método
                  {metodoPagamento ? ` (${taxaPagamentoPercentual}%)` : ""}
                </span>
                <span className="font-medium text-slate-900">
                  {formatarPreco(taxaPagamentoCalculada)}
                </span>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-semibold text-slate-900">
                    Total a pagar
                  </span>
                  <span className="text-right text-xl font-bold text-green-800">
                    {formatarPreco(totalFinalIndicativo)}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="font-semibold text-slate-800">
                  Distribuição comercial indicativa
                </p>
                <div className="mt-2 flex justify-between gap-3 text-slate-600">
                  <span>Comissão AGROINOVA ({CONFIGURACAO_CHECKOUT.comissaoAgroinovaPercentual}%)</span>
                  <span>{formatarPreco(comissaoAgroinovaCalculada)}</span>
                </div>
                <div className="mt-2 flex justify-between gap-3 text-slate-600">
                  <span>Líquido estimado dos vendedores</span>
                  <span>{formatarPreco(liquidoVendedoresIndicativo)}</span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              O valor apresentado é indicativo. Os preços e o stock serão
              novamente verificados pelo servidor ao criar a encomenda.
              Os custos de entrega, se aplicáveis, serão confirmados no
              processamento da encomenda.
            </p>

            <button
              type="submit"
              form="formulario-checkout"
              disabled={aSubmeter || carrinho.length === 0}
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-green-700 px-5 py-3 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {aSubmeter ? "A processar..." : temNegociaveis ? "Enviar pedido de negociação" : "Continuar para pagamento"}
            </button>

            <a
              href="/mercado"
              className="mt-3 flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continuar a comprar
            </a>
          </aside>
        </div>
      )}
    </main>
  );
}
