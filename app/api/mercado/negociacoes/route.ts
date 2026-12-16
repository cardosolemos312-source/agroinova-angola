
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

async function obterUtilizador() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return null;

  return data.user;
}

// Consultar negociações do comprador ou vendedor.
export async function GET() {
  try {
    const user = await obterUtilizador();

    if (!user) {
      return erro("Inicia sessão para consultar as negociações.", 401);
    }

    const admin = obterSupabaseAdmin();

    const { data: vendedores, error: erroVendedores } = await admin
      .from("mercado_vendedores")
      .select("id")
      .eq("user_id", user.id);

    if (erroVendedores) {
      console.error("[MERCADO NEGOCIAÇÕES] Vendedores:", erroVendedores);
      return erro("Não foi possível consultar as negociações.", 500);
    }

    const idsVendedores = (vendedores ?? []).map((v) => v.id);

    let consulta = admin
      .from("mercado_negociacoes")
      .select(`
        *,
        produto:mercado_produtos(id, nome, unidade),
        vendedor:mercado_vendedores(id, nome)
      `)
      .eq("comprador_id", user.id);

    if (idsVendedores.length > 0) {
      const { data: vendas, error: erroVendas } = await admin
        .from("mercado_negociacoes")
        .select(`
          *,
          produto:mercado_produtos(id, nome, unidade),
          vendedor:mercado_vendedores(id, nome)
        `)
        .in("vendedor_id", idsVendedores);

      if (erroVendas) {
        console.error("[MERCADO NEGOCIAÇÕES] Vendas:", erroVendas);
        return erro("Não foi possível consultar as negociações.", 500);
      }

      const { data: compras, error: erroCompras } = await consulta;

      if (erroCompras) {
        console.error("[MERCADO NEGOCIAÇÕES] Compras:", erroCompras);
        return erro("Não foi possível consultar as negociações.", 500);
      }

      const todas = new Map();

      for (const item of [...(compras ?? []), ...(vendas ?? [])]) {
        todas.set(item.id, item);
      }

      return NextResponse.json({
        negociacoes: Array.from(todas.values())
          .map((item) => ({
            ...item,
            papel:
              item.comprador_id === user.id ? "comprador" : "vendedor",
          }))
          .sort(
            (a, b) =>
              new Date(b.criada_em).getTime() -
              new Date(a.criada_em).getTime()
          ),
      });
    }

    const { data, error } = await consulta;

    if (error) {
      console.error("[MERCADO NEGOCIAÇÕES] Consulta:", error);
      return erro("Não foi possível consultar as negociações.", 500);
    }

    return NextResponse.json({
      negociacoes: (data ?? []).map((item) => ({
        ...item,
        papel: "comprador",
      })),
    });
  } catch (error) {
    console.error("[MERCADO NEGOCIAÇÕES] GET:", error);
    return erro("Ocorreu um erro ao consultar as negociações.", 500);
  }
}

// Comprador solicita uma negociação.
export async function POST(request: Request) {
  try {
    const user = await obterUtilizador();

    if (!user) {
      return erro("Inicia sessão para solicitar uma negociação.", 401);
    }

    let body: {
      produto_id?: string;
      quantidade?: number;
      mensagem_comprador?: string;
    };

    try {
      body = await request.json();
    } catch {
      return erro("Os dados enviados são inválidos.", 400);
    }

    const produtoId = body.produto_id?.trim();
    const quantidade = Number(body.quantidade);
    const mensagem = body.mensagem_comprador?.trim() || null;

    if (!produtoId || !Number.isFinite(quantidade) || quantidade <= 0) {
      return erro("Indica um produto e uma quantidade válida.", 400);
    }

    if (mensagem && mensagem.length > 1000) {
      return erro("A mensagem não pode ultrapassar 1000 caracteres.", 400);
    }

    const admin = obterSupabaseAdmin();

    const { data: produto, error: erroProduto } = await admin
      .from("mercado_produtos")
      .select("id, vendedor_id, nome, preco_negociavel, quantidade, estado")
      .eq("id", produtoId)
      .maybeSingle();

    if (erroProduto) {
      console.error("[MERCADO NEGOCIAÇÕES] Produto:", erroProduto);
      return erro("Não foi possível verificar o produto.", 500);
    }

    if (
      !produto ||
      produto.estado !== "aprovado" ||
      produto.preco_negociavel !== true
    ) {
      return erro("Este produto não está disponível para negociação.", 400);
    }

    if (quantidade > Number(produto.quantidade)) {
      return erro("A quantidade solicitada ultrapassa o stock disponível.", 409);
    }

    const { data: vendedor, error: erroVendedor } = await admin
      .from("mercado_vendedores")
      .select("id, user_id, estado")
      .eq("id", produto.vendedor_id)
      .maybeSingle();

    if (erroVendedor) {
      console.error("[MERCADO NEGOCIAÇÕES] Vendedor:", erroVendedor);
      return erro("Não foi possível verificar o vendedor.", 500);
    }

    if (!vendedor || vendedor.estado !== "ativo") {
      return erro("O vendedor não está activo.", 400);
    }

    if (vendedor.user_id === user.id) {
      return erro("Não podes negociar os teus próprios produtos.", 403);
    }

    const { data, error } = await admin
      .from("mercado_negociacoes")
      .insert({
        produto_id: produto.id,
        vendedor_id: vendedor.id,
        comprador_id: user.id,
        quantidade,
        mensagem_comprador: mensagem,
        estado: "solicitada",
      })
      .select("*")
      .single();

    if (error) {
      console.error("[MERCADO NEGOCIAÇÕES] Criação:", error);
      return erro("Não foi possível criar o pedido de negociação.", 500);
    }

    return NextResponse.json(
      {
        mensagem: "Pedido de negociação enviado ao vendedor.",
        negociacao: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[MERCADO NEGOCIAÇÕES] POST:", error);
    return erro("Ocorreu um erro ao solicitar a negociação.", 500);
  }
}

// Vendedor propõe um preço. Comprador aceita ou rejeita.
export async function PATCH(request: Request) {
  try {
    const user = await obterUtilizador();

    if (!user) {
      return erro("Inicia sessão para responder à negociação.", 401);
    }

    let body: {
      id?: string;
      acao?: string;
      preco_proposto?: number;
      mensagem_vendedor?: string;
    };

    try {
      body = await request.json();
    } catch {
      return erro("Os dados enviados são inválidos.", 400);
    }

    const id = body.id?.trim();
    const acao = body.acao;
    const mensagem = body.mensagem_vendedor?.trim() || null;

    if (!id) {
      return erro("Identifica a negociação.", 400);
    }

    if (
      !["propor", "aceitar", "rejeitar"].includes(acao ?? "")
    ) {
      return erro("Acção de negociação inválida.", 400);
    }

    if (mensagem && mensagem.length > 1000) {
      return erro("A mensagem não pode ultrapassar 1000 caracteres.", 400);
    }

    const admin = obterSupabaseAdmin();

    const { data: negociacao, error: erroNegociacao } = await admin
      .from("mercado_negociacoes")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (erroNegociacao) {
      console.error("[MERCADO NEGOCIAÇÕES] Consulta:", erroNegociacao);
      return erro("Não foi possível consultar a negociação.", 500);
    }

    if (!negociacao) {
      return erro("Negociação não encontrada.", 404);
    }

    let actualizacao: Record<string, unknown>;
    let estadoAnterior: string;

    if (acao === "propor") {
      const { data: vendedor, error } = await admin
        .from("mercado_vendedores")
        .select("id")
        .eq("id", negociacao.vendedor_id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        return erro("Não foi possível validar o vendedor.", 500);
      }

      if (!vendedor) {
        return erro("Não tens autorização para esta negociação.", 403);
      }

      if (negociacao.estado !== "solicitada") {
        return erro("Esta negociação já recebeu uma resposta.", 409);
      }

      const preco = Number(body.preco_proposto);

      if (
        body.preco_proposto === undefined ||
        !Number.isFinite(preco) ||
        preco < 0
      ) {
        return erro("Indica um preço proposto válido.", 400);
      }

      actualizacao = {
        preco_proposto: preco,
        mensagem_vendedor: mensagem,
        estado: "proposta_enviada",
        proposta_em: new Date().toISOString(),
        actualizada_em: new Date().toISOString(),
      };

      estadoAnterior = "solicitada";
    } else {
      if (negociacao.comprador_id !== user.id) {
        return erro("Só o comprador pode responder à proposta.", 403);
      }

      if (negociacao.estado !== "proposta_enviada") {
        return erro("Não existe uma proposta pendente de resposta.", 409);
      }

      actualizacao = {
        estado: acao === "aceitar" ? "aceite" : "rejeitada",
        respondida_em: new Date().toISOString(),
        actualizada_em: new Date().toISOString(),
      };

      estadoAnterior = "proposta_enviada";
    }

    const { data, error } = await admin
      .from("mercado_negociacoes")
      .update(actualizacao)
      .eq("id", id)
      .eq("estado", estadoAnterior)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("[MERCADO NEGOCIAÇÕES] Actualização:", error);
      return erro("Não foi possível actualizar a negociação.", 500);
    }

    if (!data) {
      return erro("A negociação já foi alterada. Actualiza a página.", 409);
    }

    return NextResponse.json({
      mensagem:
        acao === "propor"
          ? "Proposta enviada ao comprador."
          : acao === "aceitar"
            ? "Proposta aceite."
            : "Proposta rejeitada.",
      negociacao: data,
    });
  } catch (error) {
    console.error("[MERCADO NEGOCIAÇÕES] PATCH:", error);
    return erro("Ocorreu um erro ao actualizar a negociação.", 500);
  }
}
