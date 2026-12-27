
import { NextResponse } from "next/server";
import { administradorAutenticado } from "@/lib/admin-auth";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Entidade = "evento" | "instituicao" | "inscricao" | "curso";
type Dados = Record<string, unknown>;

const TABELAS: Record<Entidade, string> = {
  evento: "agroinova_agroacademia_eventos",
  instituicao: "agroinova_agroacademia_instituicoes",
  inscricao: "agroinova_agroacademia_inscricoes",
  curso: "agroinova_agroacademia_cursos",
};

const CAMPOS: Record<Entidade, string[]> = {
  evento: [
    "titulo",
    "tipo",
    "area",
    "modalidade",
    "duracao",
    "nivel",
    "resumo",
    "conteudo",
    "imagem",
    "estado",
    "destaque",
    "data_evento",
    "local_evento",
    "entidade_organizadora",
  ],
  instituicao: [
    "nome",
    "sigla",
    "provincia",
    "municipio",
    "tipo",
    "foco",
    "descricao",
    "endereco",
    "email",
    "telefone",
    "whatsapp",
    "url",
    "imagem",
    "estado",
  ],
  inscricao: ["estado"],
  curso: [
    "instituicao_id",
    "nome",
    "grau",
    "faculdade",
    "area_cientifica",
    "duracao",
    "regime",
    "modalidade",
    "descricao",
    "plano_curricular",
    "requisitos_acesso",
    "documentos_necessarios",
    "vagas",
    "periodo_candidatura",
    "propinas",
    "url_candidatura",
    "contacto_candidatura",
    "estado",
  ],
};

function respostaErro(mensagem: string, status: number) {
  return NextResponse.json(
    { sucesso: false, erro: mensagem },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

function semCache() {
  return { "Cache-Control": "no-store" };
}

function filtrarDados(entidade: Entidade, dados: Dados): Dados {
  const resultado: Dados = {};

  for (const campo of CAMPOS[entidade]) {
    if (Object.prototype.hasOwnProperty.call(dados, campo)) {
      resultado[campo] = dados[campo];
    }
  }

  return resultado;
}

function validarEstado(valor: unknown): boolean {
  return (
    typeof valor === "string" &&
    valor.trim().length > 0 &&
    valor.trim().length <= 40
  );
}

function validarDados(
  entidade: Entidade,
  dados: Dados
): string | null {
  if (entidade === "evento") {
    if (
      typeof dados.titulo !== "string" ||
      !dados.titulo.trim() ||
      dados.titulo.length > 250
    ) {
      return "Indica um titulo valido para o evento.";
    }

    if (
      typeof dados.tipo !== "string" ||
      !dados.tipo.trim() ||
      dados.tipo.length > 100
    ) {
      return "Indica o tipo do evento.";
    }

    if (
      dados.estado !== undefined &&
      !validarEstado(dados.estado)
    ) {
      return "O estado do evento e invalido.";
    }

    if (
      dados.destaque !== undefined &&
      typeof dados.destaque !== "boolean"
    ) {
      return "O campo destaque deve ser verdadeiro ou falso.";
    }

    if (
      dados.conteudo !== undefined &&
      !Array.isArray(dados.conteudo)
    ) {
      return "O conteudo do evento deve ser uma lista.";
    }

    if (
      dados.data_evento !== undefined &&
      dados.data_evento !== null &&
      (typeof dados.data_evento !== "string" ||
        !Number.isFinite(Date.parse(dados.data_evento)))
    ) {
      return "A data do evento e invalida.";
    }
  }

  if (entidade === "instituicao") {
    if (
      typeof dados.nome !== "string" ||
      !dados.nome.trim() ||
      dados.nome.length > 250
    ) {
      return "Indica um nome valido para a instituicao.";
    }

    if (
      dados.estado !== undefined &&
      !validarEstado(dados.estado)
    ) {
      return "O estado da instituicao e invalido.";
    }
  }

  if (entidade === "curso") {
    const instituicaoId = Number(dados.instituicao_id);

    if (!Number.isSafeInteger(instituicaoId) || instituicaoId <= 0) {
      return "Selecciona uma instituição válida para o curso.";
    }

    if (
      typeof dados.nome !== "string" ||
      !dados.nome.trim() ||
      dados.nome.length > 250
    ) {
      return "Indica um nome válido para o curso.";
    }

    if (
      typeof dados.grau !== "string" ||
      !dados.grau.trim() ||
      dados.grau.length > 100
    ) {
      return "Indica o grau académico do curso.";
    }

    if (
      dados.plano_curricular !== undefined &&
      !Array.isArray(dados.plano_curricular)
    ) {
      return "O plano curricular deve ser uma lista.";
    }

    if (
      dados.vagas !== undefined &&
      dados.vagas !== null &&
      (!Number.isInteger(Number(dados.vagas)) || Number(dados.vagas) < 0)
    ) {
      return "O número de vagas deve ser um inteiro igual ou superior a zero.";
    }

    if (
      dados.estado !== undefined &&
      !["rascunho", "publicado", "arquivado"].includes(String(dados.estado))
    ) {
      return "O estado do curso é inválido.";
    }
  }

  if (
    entidade === "inscricao" &&
    !validarEstado(dados.estado)
  ) {
    return "Indica um estado valido para a inscricao.";
  }

  return null;
}

function obterEntidade(valor: unknown): Entidade | null {
  if (
    valor === "evento" ||
    valor === "instituicao" ||
    valor === "inscricao" ||
    valor === "curso"
  ) {
    return valor;
  }

  return null;
}

function obterId(valor: unknown): string | null {
  if (
    (typeof valor === "string" || typeof valor === "number") &&
    /^\d+$/.test(String(valor)) &&
    String(valor) !== "0"
  ) {
    return String(valor);
  }

  return null;
}

/**
 * GET
 * Devolve eventos ativos, eventos arquivados,
 * instituições e inscrições.
 */
export async function GET() {
  try {
    if (!(await administradorAutenticado())) {
      return respostaErro("Acesso nao autorizado.", 401);
    }

    const supabase = obterSupabaseAdmin();

    const [eventos, instituicoes, inscricoes, cursos] = await Promise.all([
      supabase
        .from(TABELAS.evento)
        .select("*")
        .order("criado_em", { ascending: false }),

      supabase
        .from(TABELAS.instituicao)
        .select("*")
        .order("criado_em", { ascending: false }),

      supabase
        .from(TABELAS.inscricao)
        .select("*")
        .order("criado_em", { ascending: false }),

      supabase
        .from(TABELAS.curso)
        .select("*")
        .order("criado_em", { ascending: false }),
    ]);

    const erro =
      eventos.error || instituicoes.error || inscricoes.error || cursos.error;

    if (erro) {
      console.error(
        "Erro ao consultar a AgroAcademia:",
        erro.message
      );

      return respostaErro(
        "Nao foi possivel consultar os registos do Supabase.",
        500
      );
    }

    const todosEventos = eventos.data ?? [];

    const eventosAtivos = todosEventos.filter(
      (evento) =>
        String(evento.estado ?? "").toLowerCase() !== "arquivado"
    );

    const eventosArquivados = todosEventos.filter(
      (evento) =>
        String(evento.estado ?? "").toLowerCase() === "arquivado"
    );

    return NextResponse.json(
      {
        sucesso: true,
        eventos: eventosAtivos,
        eventosArquivados,
        instituicoes: instituicoes.data ?? [],
        inscricoes: inscricoes.data ?? [],
        cursos: cursos.data ?? [],
      },
      { headers: semCache() }
    );
  } catch (erro) {
    console.error(
      "Erro na API administrativa da AgroAcademia:",
      erro
    );

    return respostaErro("Ocorreu um erro interno.", 500);
  }
}

/**
 * POST
 * Cria eventos ou instituições.
 */
export async function POST(request: Request) {
  try {
    if (!(await administradorAutenticado())) {
      return respostaErro("Acesso nao autorizado.", 401);
    }

    let corpo: unknown;

    try {
      corpo = await request.json();
    } catch {
      return respostaErro(
        "O corpo do pedido nao contem JSON valido.",
        400
      );
    }

    if (
      !corpo ||
      typeof corpo !== "object" ||
      Array.isArray(corpo)
    ) {
      return respostaErro("Os dados enviados sao invalidos.", 400);
    }

    const pedido = corpo as Record<string, unknown>;
    const entidade = obterEntidade(pedido.entidade);

    if (
      entidade !== "evento" &&
      entidade !== "instituicao" &&
      entidade !== "curso"
    ) {
      return respostaErro(
        "Só é permitido criar eventos, instituições ou cursos.",
        400
      );
    }

    if (
      !pedido.dados ||
      typeof pedido.dados !== "object" ||
      Array.isArray(pedido.dados)
    ) {
      return respostaErro(
        "Os dados do registo sao invalidos.",
        400
      );
    }

    const dados = filtrarDados(entidade, pedido.dados as Dados);
    const erroValidacao = validarDados(entidade, dados);

    if (erroValidacao) {
      return respostaErro(erroValidacao, 400);
    }

    const supabase = obterSupabaseAdmin();

    const { data, error } = await supabase
      .from(TABELAS[entidade])
      .insert(dados)
      .select("*")
      .single();

    if (error) {
      console.error("Erro ao criar registo:", error.message);

      return respostaErro(
        `Nao foi possivel criar o registo: ${error.message}`,
        500
      );
    }

    return NextResponse.json(
      { sucesso: true, registo: data },
      { status: 201, headers: semCache() }
    );
  } catch (erro) {
    console.error(
      "Erro ao criar registo da AgroAcademia:",
      erro
    );

    return respostaErro("Ocorreu um erro interno.", 500);
  }
}

/**
 * PATCH
 * Atualiza eventos, instituições ou inscrições.
 */
export async function PATCH(request: Request) {
  try {
    if (!(await administradorAutenticado())) {
      return respostaErro("Acesso nao autorizado.", 401);
    }

    let corpo: unknown;

    try {
      corpo = await request.json();
    } catch {
      return respostaErro(
        "O corpo do pedido nao contem JSON valido.",
        400
      );
    }

    if (
      !corpo ||
      typeof corpo !== "object" ||
      Array.isArray(corpo)
    ) {
      return respostaErro("Os dados enviados sao invalidos.", 400);
    }

    const pedido = corpo as Record<string, unknown>;
    const entidade = obterEntidade(pedido.entidade);
    const id = obterId(pedido.id);

    if (!entidade || !id) {
      return respostaErro(
        "A entidade ou o identificador sao invalidos.",
        400
      );
    }

    if (
      !pedido.dados ||
      typeof pedido.dados !== "object" ||
      Array.isArray(pedido.dados)
    ) {
      return respostaErro(
        "Os dados do registo sao invalidos.",
        400
      );
    }

    const dados = filtrarDados(entidade, pedido.dados as Dados);

    if (Object.keys(dados).length === 0) {
      return respostaErro(
        "Nao existem campos validos para actualizar.",
        400
      );
    }

    const erroValidacao = validarDados(entidade, dados);

    if (erroValidacao) {
      return respostaErro(erroValidacao, 400);
    }

    const supabase = obterSupabaseAdmin();

    const { data, error } = await supabase
      .from(TABELAS[entidade])
      .update(dados)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error(
        "Erro ao actualizar registo:",
        error.message
      );

      return respostaErro(
        "Nao foi possivel actualizar o registo.",
        500
      );
    }

    if (!data) {
      return respostaErro("O registo nao foi encontrado.", 404);
    }

    return NextResponse.json(
      { sucesso: true, registo: data },
      { headers: semCache() }
    );
  } catch (erro) {
    console.error(
      "Erro ao actualizar registo da AgroAcademia:",
      erro
    );

    return respostaErro("Ocorreu um erro interno.", 500);
  }
}

/**
 * DELETE
 * Elimina inscrições individualmente.
 * Eventos com inscrições associadas são arquivados para preservar
 * o histórico e evitar a eliminação acidental dos inscritos.
 */
export async function DELETE(request: Request) {
  try {
    if (!(await administradorAutenticado())) {
      return respostaErro("Acesso nao autorizado.", 401);
    }

    let corpo: unknown;

    try {
      corpo = await request.json();
    } catch {
      return respostaErro(
        "O corpo do pedido nao contem JSON valido.",
        400
      );
    }

    if (
      !corpo ||
      typeof corpo !== "object" ||
      Array.isArray(corpo)
    ) {
      return respostaErro("Os dados enviados sao invalidos.", 400);
    }

    const pedido = corpo as Record<string, unknown>;
    const entidade = obterEntidade(pedido.entidade);
    const id = obterId(pedido.id);

    if (
      !entidade ||
      !id
    ) {
      return respostaErro(
        "A entidade ou o identificador sao invalidos.",
        400
      );
    }

    if (
      entidade !== "evento" &&
      entidade !== "instituicao" &&
      entidade !== "inscricao"
    ) {
      return respostaErro("Entidade nao permitida.", 400);
    }

    const supabase = obterSupabaseAdmin();

    if (entidade === "evento") {
      const { data: evento, error: erroEvento } = await supabase
        .from(TABELAS.evento)
        .select("id, estado, titulo")
        .eq("id", id)
        .maybeSingle();

      if (erroEvento) {
        console.error(
          "Erro ao consultar evento:",
          erroEvento.message
        );

        return respostaErro(
          "Nao foi possivel consultar o evento.",
          500
        );
      }

      if (!evento) {
        return respostaErro("O evento nao foi encontrado.", 404);
      }

      const { data: inscricoes, error: erroInscricoes } =
        await supabase
          .from(TABELAS.inscricao)
          .select("id")
          .eq("evento_id", id)
          .limit(1);

      if (erroInscricoes) {
        console.error(
          "Erro ao verificar inscricoes:",
          erroInscricoes.message
        );

        return respostaErro(
          "Nao foi possivel verificar as inscricoes do evento.",
          500
        );
      }

      if (inscricoes && inscricoes.length > 0) {
        const { data, error } = await supabase
          .from(TABELAS.evento)
          .update({
            estado: "arquivado",
            destaque: false,
          })
          .eq("id", id)
          .select("id")
          .maybeSingle();

        if (error) {
          console.error(
            "Erro ao arquivar evento:",
            error.message
          );

          return respostaErro(
            "Existem inscricoes associadas e nao foi possivel arquivar o evento.",
            500
          );
        }

        if (!data) {
          return respostaErro(
            "O evento nao foi encontrado.",
            404
          );
        }

        return NextResponse.json(
          {
            sucesso: true,
            arquivado: true,
            mensagem:
              "Evento arquivado. As inscricoes foram preservadas.",
          },
          { headers: semCache() }
        );
      }
    }

    if (entidade === "instituicao") {
      const { data: cursosAssociados, error: erroCursos } = await supabase
        .from(TABELAS.curso)
        .select("id")
        .eq("instituicao_id", id)
        .limit(1);

      if (erroCursos) {
        console.error("Erro ao verificar cursos da instituição:", erroCursos.message);
        return respostaErro("Não foi possível verificar os cursos associados à instituição.", 500);
      }

      if (cursosAssociados && cursosAssociados.length > 0) {
        return respostaErro(
          "Esta instituição possui cursos associados. Arquive a instituição em vez de a eliminar.",
          409
        );
      }
    }

    const { data, error } = await supabase
      .from(TABELAS[entidade])
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error(
        `Erro ao eliminar ${entidade}:`,
        error.message
      );

      return respostaErro(
        `Nao foi possivel eliminar o registo. ${error.message}`,
        500
      );
    }

    if (!data) {
      return respostaErro(
        "O registo nao foi encontrado ou nao foi eliminado.",
        404
      );
    }

    return NextResponse.json(
      {
        sucesso: true,
        eliminado: true,
        mensagem:
          entidade === "inscricao"
            ? "Inscrito eliminado com sucesso."
            : "Registo eliminado definitivamente.",
      },
      { headers: semCache() }
    );
  } catch (erro) {
    console.error(
      "Erro ao eliminar registo da AgroAcademia:",
      erro
    );

    return respostaErro("Ocorreu um erro interno.", 500);
  }
}
