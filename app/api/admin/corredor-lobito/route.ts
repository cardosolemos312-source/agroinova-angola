import { NextResponse } from "next/server";
import { administradorAutenticado } from "@/lib/admin-auth";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TipoRegisto =
  | "producao"
  | "transporte"
  | "infraestruturas"
  | "agroindustrias"
  | "oportunidades";

const TABELAS: Record<TipoRegisto, string> = {
  producao: "corredor_producao_agropecuaria",
  transporte: "corredor_fluxos_transporte",
  infraestruturas: "corredor_logistica_infraestruturas",
  agroindustrias: "corredor_agroindustrias",
  oportunidades: "corredor_oportunidades",
};

const CAMPOS: Record<TipoRegisto, string[]> = {
  producao: [
    "provincia", "municipio", "comuna", "localidade",
    "cultura", "variedade", "grupo_cultura", "campanha",
    "ano", "area_semeada", "area_colhida", "unidade_area",
    "quantidade_produzida", "unidade_producao", "produtividade",
    "valor_producao", "moeda", "origem_dado", "fonte",
    "fonte_url", "data_referencia", "data_verificacao",
    "estado_validacao", "levantamento_pendente", "observacoes",
  ],
  transporte: [
    "mercadoria", "categoria_mercadoria", "produto_agropecuario",
    "origem", "provincia_origem", "municipio_origem",
    "destino", "provincia_destino", "municipio_destino",
    "modalidade", "operador", "tipo_fluxo", "quantidade",
    "unidade", "ano", "mes", "periodo_inicio", "periodo_fim",
    "valor_mercadoria", "moeda", "origem_dado", "fonte",
    "fonte_url", "data_referencia", "data_verificacao",
    "estado_validacao", "levantamento_pendente", "observacoes",
  ],
  infraestruturas: [
    "nome", "categoria", "descricao",
    "provincia", "municipio", "comuna", "localidade",
    "latitude", "longitude", "capacidade", "unidade_capacidade",
    "operador", "estado_operacional", "origem_dado",
    "fonte", "fonte_url", "data_referencia", "data_verificacao",
    "estado_validacao", "levantamento_pendente", "observacoes",
  ],
  agroindustrias: [
    "nome", "tipo_transformacao", "descricao",
    "produtos_processados", "materias_primas",
    "provincia", "municipio", "comuna", "localidade",
    "latitude", "longitude", "capacidade_instalada",
    "capacidade_utilizada", "unidade_capacidade", "operador",
    "estado_operacional", "origem_dado", "fonte", "fonte_url",
    "data_referencia", "data_verificacao", "estado_validacao",
    "levantamento_pendente", "observacoes",
  ],
  oportunidades: [
    "titulo", "categoria", "descricao",
    "provincia", "municipio", "comuna", "localidade",
    "latitude", "longitude", "promotor",
    "investimento_estimado", "moeda", "necessidades",
    "produtos_ou_servicos", "estado_projecto", "origem_dado",
    "fonte", "fonte_url", "data_referencia", "data_verificacao",
    "estado_validacao", "levantamento_pendente", "observacoes",
  ],
};

const ESTADOS_VALIDACAO_LEGADO = ["pendente", "em_revisao", "publicado", "rejeitado"];
const ESTADOS_VALIDACAO_CORREDOR = ["rascunho", "em_revisao", "validado", "publicado"];

const CAMPOS_NUMERICOS = [
  "ano", "mes", "area_semeada", "area_colhida",
  "quantidade_produzida", "produtividade", "valor_producao",
  "quantidade", "valor_mercadoria", "latitude", "longitude",
  "capacidade", "capacidade_instalada", "capacidade_utilizada",
  "investimento_estimado",
];

function respostaErro(mensagem: string, status = 400) {
  return NextResponse.json(
    { sucesso: false, erro: mensagem },
    { status }
  );
}

function objetoValido(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function validarTipo(valor: unknown): valor is TipoRegisto {
  return typeof valor === "string" &&
    Object.prototype.hasOwnProperty.call(TABELAS, valor);
}

function limparDados(
  tipo: TipoRegisto,
  entrada: Record<string, unknown>
) {
  const resultado: Record<string, unknown> = {};

  for (const campo of CAMPOS[tipo]) {
    if (Object.prototype.hasOwnProperty.call(entrada, campo)) {
      resultado[campo] = entrada[campo];
    }
  }

  return resultado;
}

function validarDados(
  tipo: TipoRegisto,
  dados: Record<string, unknown>,
  parcial = false
) {
  const obrigatorios: Record<TipoRegisto, string[]> = {
    producao: ["provincia", "cultura", "ano", "quantidade_produzida"],
    transporte: [
      "mercadoria", "origem", "destino",
      "modalidade", "quantidade", "ano",
    ],
    infraestruturas: ["nome", "categoria"],
    agroindustrias: ["nome", "tipo_transformacao"],
    oportunidades: ["titulo", "categoria", "descricao"],
  };

  if (!parcial) {
    for (const campo of obrigatorios[tipo]) {
      const valor = dados[campo];

      if (
        valor === undefined ||
        valor === null ||
        String(valor).trim() === ""
      ) {
        return `O campo ${campo} é obrigatório.`;
      }
    }
  }

  for (const campo of CAMPOS_NUMERICOS) {
    const valor = dados[campo];

    if (valor !== undefined && valor !== null && valor !== "") {
      if (
        typeof valor === "boolean" ||
        !Number.isFinite(Number(valor))
      ) {
        return `O campo ${campo} deve ser numérico.`;
      }
    }
  }

  if (dados.ano !== undefined && dados.ano !== null && dados.ano !== "") {
    const ano = Number(dados.ano);
    if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) {
      return "O ano deve estar entre 2000 e 2100.";
    }
  }

  if (dados.mes !== undefined && dados.mes !== null && dados.mes !== "") {
    const mes = Number(dados.mes);
    if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
      return "O mês deve estar entre 1 e 12.";
    }
  }

  for (const campo of [
    "quantidade", "quantidade_produzida",
    "area_semeada", "area_colhida",
    "capacidade", "capacidade_instalada",
    "capacidade_utilizada", "investimento_estimado",
  ]) {
    const valor = dados[campo];

    if (
      valor !== undefined &&
      valor !== null &&
      valor !== "" &&
      Number(valor) < 0
    ) {
      return `O campo ${campo} não pode ser negativo.`;
    }
  }

  if (dados.latitude !== undefined && dados.latitude !== null && dados.latitude !== "") {
    const latitude = Number(dados.latitude);
    if (latitude < -90 || latitude > 90) {
      return "A latitude deve estar entre -90 e 90.";
    }
  }

  if (dados.longitude !== undefined && dados.longitude !== null && dados.longitude !== "") {
    const longitude = Number(dados.longitude);
    if (longitude < -180 || longitude > 180) {
      return "A longitude deve estar entre -180 e 180.";
    }
  }

  for (const campo of ["produtos_processados", "materias_primas"]) {
    const valor = dados[campo];

    if (valor !== undefined && !Array.isArray(valor)) {
      return `O campo ${campo} deve ser uma lista de valores.`;
    }

    if (
      Array.isArray(valor) &&
      !valor.every((item) => typeof item === "string")
    ) {
      return `O campo ${campo} só pode conter texto.`;
    }
  }

  const estadosPermitidos = ["infraestruturas", "agroindustrias", "oportunidades"].includes(tipo)
    ? ESTADOS_VALIDACAO_CORREDOR
    : ESTADOS_VALIDACAO_LEGADO;

  if (
    dados.estado_validacao !== undefined &&
    !estadosPermitidos.includes(String(dados.estado_validacao))
  ) {
    return "Estado de validação inválido para este módulo.";
  }

  if (
    dados.levantamento_pendente !== undefined &&
    typeof dados.levantamento_pendente !== "boolean"
  ) {
    return "O campo levantamento_pendente deve ser verdadeiro ou falso.";
  }

  if (
    dados.produto_agropecuario !== undefined &&
    typeof dados.produto_agropecuario !== "boolean"
  ) {
    return "O campo produto_agropecuario deve ser verdadeiro ou falso.";
  }

  return null;
}

export async function GET(request: Request) {
  if (!(await administradorAutenticado())) {
    return respostaErro("Não autorizado.", 401);
  }

  try {
    const { searchParams } = new URL(request.url);
    const tipoParametro = searchParams.get("tipo");
    const supabase = obterSupabaseAdmin() as any;

    if (tipoParametro && !validarTipo(tipoParametro)) {
      return respostaErro("Tipo de registo inválido.");
    }

    if (tipoParametro && validarTipo(tipoParametro)) {
      const tipo = tipoParametro;

      const { data, error } = await supabase
        .from(TABELAS[tipo])
        .select("*")
        .order("criado_em", { ascending: false });

      if (error) throw error;

      return NextResponse.json({
        sucesso: true,
        tipo,
        registos: data ?? [],
      });
    }

    const tipos = Object.keys(TABELAS) as TipoRegisto[];

    const resultados = await Promise.all(
      tipos.map(async (tipo) => {
        const { data, error } = await supabase
          .from(TABELAS[tipo])
          .select("*")
          .order("criado_em", { ascending: false });

        if (error) throw error;

        return [tipo, data ?? []] as const;
      })
    );

    return NextResponse.json({
      sucesso: true,
      ...Object.fromEntries(resultados),
    });
  } catch (error) {
    console.error("[ADMIN CORREDOR GET]", error);
    return respostaErro(
      "Não foi possível carregar os registos do Corredor.",
      500
    );
  }
}

export async function POST(request: Request) {
  if (!(await administradorAutenticado())) {
    return respostaErro("Não autorizado.", 401);
  }

  try {
    const corpo = await request.json();

    if (
      !objetoValido(corpo) ||
      !validarTipo(corpo.tipo) ||
      !objetoValido(corpo.dados)
    ) {
      return respostaErro(
        "Pedido inválido. Indique o tipo e os dados do registo."
      );
    }

    const tipo = corpo.tipo;
    const dados = limparDados(tipo, corpo.dados);
    const erroValidacao = validarDados(tipo, dados);

    if (erroValidacao) return respostaErro(erroValidacao);

    dados.estado_validacao =
      dados.estado_validacao ??
      (tipo === "producao" || tipo === "transporte"
        ? "pendente"
        : "em_revisao");

    dados.levantamento_pendente =
      dados.levantamento_pendente ?? false;

    dados.origem_dado =
      dados.origem_dado ??
      (["infraestruturas", "agroindustrias", "oportunidades"].includes(tipo)
        ? "por_confirmar"
        : "registo_administrativo");

    const supabase = obterSupabaseAdmin() as any;

    const { data, error } = await supabase
      .from(TABELAS[tipo])
      .insert(dados)
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json(
      { sucesso: true, registo: data },
      { status: 201 }
    );
  } catch (error) {
    console.error("[ADMIN CORREDOR POST]", error);
    return respostaErro(
      "Não foi possível criar o registo.",
      500
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await administradorAutenticado())) {
    return respostaErro("Não autorizado.", 401);
  }

  try {
    const corpo = await request.json();

    if (
      !objetoValido(corpo) ||
      !validarTipo(corpo.tipo) ||
      typeof corpo.id !== "string" ||
      !corpo.id.trim() ||
      !objetoValido(corpo.dados)
    ) {
      return respostaErro("Pedido de actualização inválido.");
    }

    const tipo = corpo.tipo;
    const dados = limparDados(tipo, corpo.dados);

    if (Object.keys(dados).length === 0) {
      return respostaErro(
        "Não foram enviados campos para actualizar."
      );
    }

    const erroValidacao = validarDados(tipo, dados, true);
    if (erroValidacao) return respostaErro(erroValidacao);

    const supabase = obterSupabaseAdmin() as any;

    const { data, error } = await supabase
      .from(TABELAS[tipo])
      .update({
        ...dados,
        actualizado_em: new Date().toISOString(),
      })
      .eq("id", corpo.id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!data) return respostaErro("Registo não encontrado.", 404);

    return NextResponse.json({ sucesso: true, registo: data });
  } catch (error) {
    console.error("[ADMIN CORREDOR PATCH]", error);
    return respostaErro(
      "Não foi possível actualizar o registo.",
      500
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await administradorAutenticado())) {
    return respostaErro("Não autorizado.", 401);
  }

  try {
    const corpo = await request.json();

    if (
      !objetoValido(corpo) ||
      !validarTipo(corpo.tipo) ||
      typeof corpo.id !== "string" ||
      !corpo.id.trim()
    ) {
      return respostaErro("Pedido de eliminação inválido.");
    }

    const tipo = corpo.tipo;
    const supabase = obterSupabaseAdmin() as any;

    const { data, error } = await supabase
      .from(TABELAS[tipo])
      .delete()
      .eq("id", corpo.id)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    if (!data) return respostaErro("Registo não encontrado.", 404);

    return NextResponse.json({ sucesso: true, id: data.id });
  } catch (error) {
    console.error("[ADMIN CORREDOR DELETE]", error);
    return respostaErro(
      "Não foi possível eliminar o registo.",
      500
    );
  }
}