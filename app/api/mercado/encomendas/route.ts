import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ItemCheckout = {
  product_id: string;
  quantidade: number;
  negociacao_id?: string;
};

type DadosCheckout = {
  itens: ItemCheckout[];
  destinatario: string;
  telefone_entrega: string;
  provincia_entrega: string;
  municipio_entrega: string;
  endereco_entrega: string;
  instrucoes_entrega: string | null;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function validarCheckout(corpo: unknown):
  | { valido: true; dados: DadosCheckout }
  | { valido: false; mensagem: string } {
  if (
    typeof corpo !== "object" ||
    corpo === null ||
    Array.isArray(corpo)
  ) {
    return {
      valido: false,
      mensagem: "Os dados enviados são inválidos.",
    };
  }

  const entrada = corpo as Record<string, unknown>;

  if (
    !Array.isArray(entrada.itens) ||
    entrada.itens.length === 0 ||
    entrada.itens.length > 50
  ) {
    return {
      valido: false,
      mensagem: "O carrinho deve conter entre 1 e 50 produtos.",
    };
  }

  const itens: ItemCheckout[] = [];

  for (const item of entrada.itens) {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item)
    ) {
      return {
        valido: false,
        mensagem: "Um dos artigos do carrinho é inválido.",
      };
    }

    const registo = item as Record<string, unknown>;
    const productId = texto(registo.product_id);
    const quantidade = registo.quantidade;
    const negociacaoId = texto(registo.negociacao_id);

    if (negociacaoId && !UUID_REGEX.test(negociacaoId)) {
      return {
        valido: false,
        mensagem: "Uma das negociações possui um identificador inválido.",
      };
    }

    if (!UUID_REGEX.test(productId)) {
      return {
        valido: false,
        mensagem: "Um dos produtos possui um identificador inválido.",
      };
    }

    if (
      typeof quantidade !== "number" ||
      !Number.isFinite(quantidade) ||
      quantidade <= 0 ||
      quantidade > 1_000_000
    ) {
      return {
        valido: false,
        mensagem: "Indica quantidades válidas para todos os produtos.",
      };
    }

    itens.push({
      product_id: productId,
      quantidade,
      ...(negociacaoId ? { negociacao_id: negociacaoId } : {}),
    });
  }

  const ids = itens.map((item) => item.product_id);

  if (new Set(ids).size !== ids.length) {
    return {
      valido: false,
      mensagem: "O carrinho contém produtos repetidos.",
    };
  }

  const destinatario = texto(entrada.destinatario);
  const telefone = texto(entrada.telefone_entrega);
  const provincia = texto(entrada.provincia_entrega);
  const municipio = texto(entrada.municipio_entrega);
  const endereco = texto(entrada.endereco_entrega);
  const instrucoes = texto(entrada.instrucoes_entrega);

  if (
    destinatario.length < 3 ||
    destinatario.length > 120 ||
    telefone.length < 5 ||
    telefone.length > 30 ||
    provincia.length < 2 ||
    provincia.length > 80 ||
    municipio.length < 2 ||
    municipio.length > 100 ||
    endereco.length < 5 ||
    endereco.length > 300 ||
    instrucoes.length > 1000
  ) {
    return {
      valido: false,
      mensagem:
        "Verifica os dados de entrega. Existem campos vazios ou com tamanho inválido.",
    };
  }

  return {
    valido: true,
    dados: {
      itens,
      destinatario,
      telefone_entrega: telefone,
      provincia_entrega: provincia,
      municipio_entrega: municipio,
      endereco_entrega: endereco,
      instrucoes_entrega: instrucoes || null,
    },
  };
}

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: erroAutenticacao,
    } = await supabase.auth.getUser();

    if (erroAutenticacao || !user) {
      return erro("Inicia sessão para consultar as encomendas.", 401);
    }

    const consultaCompras = supabase
      .from("mercado_encomendas")
      .select("*, itens:mercado_encomenda_itens(*)")
      .eq("comprador_id", user.id)
      .order("criado_em", { ascending: false });

    const { data: perfilVendedor, error: erroPerfil } = await supabase
      .from("mercado_vendedores")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (erroPerfil) {
      console.error(
        "Erro ao consultar o perfil de vendedor:",
        erroPerfil.message,
      );
      return erro("Não foi possível consultar as encomendas.", 500);
    }

    const consultaVendas = perfilVendedor
      ? supabase
          .from("mercado_encomendas")
          .select("*, itens:mercado_encomenda_itens(*)")
          .eq("vendedor_id", perfilVendedor.id)
          .order("criado_em", { ascending: false })
      : null;

    const [resultadoCompras, resultadoVendas] = await Promise.all([
      consultaCompras,
      consultaVendas,
    ]);

    if (resultadoCompras.error || resultadoVendas?.error) {
      console.error(
        "Erro ao consultar encomendas:",
        resultadoCompras.error?.message ??
          resultadoVendas?.error?.message,
      );
      return erro("Não foi possível carregar as encomendas.", 500);
    }

    const encomendasPorId = new Map<string, Record<string, unknown>>();

    for (const encomenda of resultadoCompras.data ?? []) {
      encomendasPorId.set(encomenda.id, {
        ...encomenda,
        papel: "comprador",
      });
    }

    for (const encomenda of resultadoVendas?.data ?? []) {
      encomendasPorId.set(encomenda.id, {
        ...encomenda,
        papel:
          encomenda.comprador_id === user.id
            ? "comprador"
            : "vendedor",
      });
    }

    const encomendas = [...encomendasPorId.values()].sort(
      (a, b) =>
        new Date(String(b.criado_em)).getTime() -
        new Date(String(a.criado_em)).getTime(),
    );
    const admin = obterSupabaseAdmin();

    const encomendasComNomes = await Promise.all(
      encomendas.map(async (encomenda) => {
        if (encomenda.papel !== "vendedor") return encomenda;

        const compradorId = String(encomenda.comprador_id ?? "");
        if (!compradorId) {
          return { ...encomenda, nome_comprador: null };
        }

        const { data: resultadoUtilizador, error: erroUtilizador } =
          await admin.auth.admin.getUserById(compradorId);

        if (erroUtilizador) {
          console.error("Erro ao consultar comprador:", erroUtilizador.message);
        }

        const nome = resultadoUtilizador.user?.user_metadata?.nome;

        return {
          ...encomenda,
          nome_comprador:
            typeof nome === "string" && nome.trim()
              ? nome.trim()
              : null,
        };
      }),
    );

    return NextResponse.json(
      { encomendas: encomendasComNomes },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    console.error("Erro inesperado ao consultar encomendas:", error);
    return erro("Ocorreu um erro ao carregar as encomendas.", 500);
  }
}
export async function PATCH(request: Request) {
  try {
    let corpo: unknown;

    try {
      corpo = await request.json();
    } catch {
      return erro("O conteúdo enviado não é um JSON válido.", 400);
    }

    if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) {
      return erro("Dados da encomenda inválidos.", 400);
    }

    const entrada = corpo as Record<string, unknown>;
    const encomendaId = texto(entrada.encomenda_id);
    const novoEstado = texto(entrada.estado);

    if (!UUID_REGEX.test(encomendaId)) {
      return erro("Identificador da encomenda inválido.", 400);
    }

    const transicoes: Record<string, string> = {
      pago: "em_preparacao",
      em_preparacao: "enviado",
      enviado: "entregue",
    };

    if (!Object.values(transicoes).includes(novoEstado)) {
      return erro("Transição de estado não permitida.", 400);
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: erroAutenticacao,
    } = await supabase.auth.getUser();

    if (erroAutenticacao || !user) {
      return erro("Inicia sessão para gerir as encomendas.", 401);
    }

    const { data: perfilVendedor, error: erroPerfil } = await supabase
      .from("mercado_vendedores")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (erroPerfil) {
      console.error("Erro ao validar vendedor:", erroPerfil.message);
      return erro("Não foi possível validar o perfil de vendedor.", 500);
    }

    if (!perfilVendedor) {
      return erro("Não tens um perfil de vendedor activo.", 403);
    }

    const admin = obterSupabaseAdmin();

    const { data: encomenda, error: erroConsulta } = await admin
      .from("mercado_encomendas")
      .select("id, vendedor_id, estado, estado_pagamento, stock_reposto")
      .eq("id", encomendaId)
      .maybeSingle();

    if (erroConsulta) {
      console.error("Erro ao consultar encomenda:", erroConsulta.message);
      return erro("Não foi possível consultar a encomenda.", 500);
    }

    if (!encomenda || encomenda.vendedor_id !== perfilVendedor.id) {
      return erro("Não tens autorização para gerir esta encomenda.", 403);
    }

    if (encomenda.estado_pagamento !== "pago") {
      return erro("Só podes gerir encomendas com pagamento confirmado.", 409);
    }

    if (encomenda.stock_reposto) {
      return erro("Esta encomenda já não tem uma reserva de stock válida.", 409);
    }

    const estadoEsperado = transicoes[encomenda.estado];

    if (!estadoEsperado || estadoEsperado !== novoEstado) {
      return erro("Esta alteração não corresponde à próxima etapa da encomenda.", 409);
    }

    const { data: actualizada, error: erroActualizacao } = await admin
      .from("mercado_encomendas")
      .update({
        estado: novoEstado,
        atualizado_em: new Date().toISOString(),
      })
      .eq("id", encomendaId)
      .eq("vendedor_id", perfilVendedor.id)
      .eq("estado", encomenda.estado)
      .eq("estado_pagamento", "pago")
      .eq("stock_reposto", false)
      .select("id, estado")
      .maybeSingle();

    if (erroActualizacao) {
      console.error("Erro ao actualizar encomenda:", erroActualizacao.message);
      return erro("Não foi possível actualizar o estado da encomenda.", 500);
    }

    if (!actualizada) {
      return erro("A encomenda foi alterada entretanto. Actualiza a página.", 409);
    }

    return NextResponse.json({
      mensagem: "Estado da encomenda actualizado com sucesso.",
      encomenda: actualizada,
    });
  } catch (error) {
    console.error("Erro inesperado ao gerir encomenda:", error);
    return erro("Ocorreu um erro ao actualizar a encomenda.", 500);
  }
}
export async function POST(request: Request) {
  try {
    let corpo: unknown;

    try {
      corpo = await request.json();
    } catch {
      return erro("O conteúdo enviado não é um JSON válido.", 400);
    }

    const validacao = validarCheckout(corpo);

    if (!validacao.valido) {
      return erro(validacao.mensagem, 400);
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: erroAutenticacao,
    } = await supabase.auth.getUser();

    if (erroAutenticacao || !user) {
      return erro("Inicia sessão para efectuar uma encomenda.", 401);
    }

    const admin = obterSupabaseAdmin();

    const clienteRpc = admin as unknown as {
      rpc: (
        nome: string,
        parametros: {
          p_comprador_id: string;
          p_itens: ItemCheckout[];
          p_destinatario: string;
          p_telefone_entrega: string;
          p_provincia_entrega: string;
          p_municipio_entrega: string;
          p_endereco_entrega: string;
          p_instrucoes_entrega: string | null;
        },
      ) => PromiseLike<{
        data: unknown;
        error: { message: string } | null;
      }>;
    };

    const { data, error } = await clienteRpc.rpc(
      "criar_checkout_mercado",
      {
        p_comprador_id: user.id,
        p_itens: validacao.dados.itens,
        p_destinatario: validacao.dados.destinatario,
        p_telefone_entrega: validacao.dados.telefone_entrega,
        p_provincia_entrega: validacao.dados.provincia_entrega,
        p_municipio_entrega: validacao.dados.municipio_entrega,
        p_endereco_entrega: validacao.dados.endereco_entrega,
        p_instrucoes_entrega: validacao.dados.instrucoes_entrega,
      },
    );

    if (error) {
      console.error(
        "Erro ao criar encomenda no Mercado:",
        error.message,
      );

      const mensagem = error.message.toLowerCase();

      if (
        mensagem.includes("indisponíveis") ||
        mensagem.includes("stock suficiente") ||
        mensagem.includes("sem preço fixo")
      ) {
        return erro(
          "Um ou mais produtos já não estão disponíveis ou não têm stock suficiente. Actualiza o carrinho.",
          409,
        );
      }

      if (
        mensagem.includes("carrinho") ||
        mensagem.includes("quantidades") ||
        mensagem.includes("identificadores") ||
        mensagem.includes("dados obrigatórios")
      ) {
        return erro(
          "Não foi possível validar os produtos ou os dados de entrega.",
          400,
        );
      }

      return erro(
        "Não foi possível concluir a encomenda. Tenta novamente.",
        500,
      );
    }

    return NextResponse.json(
      {
        mensagem: "Encomenda criada com sucesso.",
        resultado: data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erro inesperado no checkout do Mercado:", error);

    return erro(
      "Ocorreu um erro inesperado ao criar a encomenda.",
      500,
    );
  }
}