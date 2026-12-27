import { NextResponse } from "next/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = obterSupabaseAdmin();

    const [
      eventosResultado,
      instituicoesResultado,
      cursosResultado,
    ] = await Promise.all([
      supabase
        .from("agroinova_agroacademia_eventos")
        .select(
          "id, titulo, tipo, area, modalidade, duracao, nivel, resumo, conteudo, imagem, estado, destaque, data_evento, local_evento, entidade_organizadora"
        )
        .eq("estado", "publicado")
        .order("destaque", { ascending: false })
        .order("data_evento", {
          ascending: true,
          nullsFirst: false,
        }),

      supabase
        .from("agroinova_agroacademia_instituicoes")
        .select(
          "id, nome, sigla, provincia, municipio, tipo, foco, descricao, endereco, email, telefone, whatsapp, url, imagem, estado"
        )
        .eq("estado", "publicado")
        .order("nome", { ascending: true }),

      supabase
        .from("agroinova_agroacademia_cursos")
        .select(
          "id, instituicao_id, nome, grau, faculdade, area_cientifica, duracao, regime, modalidade, descricao, plano_curricular, requisitos_acesso, documentos_necessarios, vagas, periodo_candidatura, propinas, url_candidatura, contacto_candidatura, estado"
        )
        .eq("estado", "publicado")
        .order("nome", { ascending: true }),
    ]);

    if (
      eventosResultado.error ||
      instituicoesResultado.error
    ) {
      console.error("Erro ao consultar a AgroAcademia:", {
        eventos: eventosResultado.error?.message,
        instituicoes: instituicoesResultado.error?.message,
      });

      return NextResponse.json(
        { erro: "Não foi possível carregar os dados da AgroAcademia." },
        { status: 500 }
      );
    }

    const instituicoes = instituicoesResultado.data ?? [];
    const idsInstituicoesPublicadas = new Set(
      instituicoes.map((instituicao) => String(instituicao.id))
    );

    const cursos = (cursosResultado.data ?? []).filter((curso) =>
      idsInstituicoesPublicadas.has(String(curso.instituicao_id))
    );

    return NextResponse.json(
      {
        eventos: eventosResultado.data ?? [],
        instituicoes,
        cursos,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (erro) {
    console.error("Erro na API pública da AgroAcademia:", erro);

    return NextResponse.json(
      { erro: "Ocorreu um erro ao carregar a AgroAcademia." },
      { status: 500 }
    );
  }
}