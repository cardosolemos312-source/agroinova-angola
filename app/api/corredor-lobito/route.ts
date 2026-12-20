import { NextResponse } from "next/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = obterSupabaseAdmin() as any;

    const [
      { data: infraestruturas, error: erroInfraestruturas },
      { data: agroindustrias, error: erroAgroindustrias },
      { data: oportunidades, error: erroOportunidades },
      { data: producao, error: erroProducao },
      { data: transportes, error: erroTransportes },
    ] = await Promise.all([
      supabase
        .from("corredor_logistica_infraestruturas")
        .select("*")
        .eq("estado_validacao", "publicado")
        .order("provincia", { ascending: true })
        .order("nome", { ascending: true }),

      supabase
        .from("corredor_agroindustrias")
        .select("*")
        .eq("estado_validacao", "publicado")
        .order("provincia", { ascending: true })
        .order("nome", { ascending: true }),

      supabase
        .from("corredor_oportunidades")
        .select("*")
        .eq("estado_validacao", "publicado")
        .order("provincia", { ascending: true })
        .order("titulo", { ascending: true }),

      supabase
        .from("corredor_producao_agropecuaria")
        .select("*")
        .eq("estado_validacao", "publicado")
        .order("ano", { ascending: false })
        .order("provincia", { ascending: true })
        .order("cultura", { ascending: true }),

      supabase
        .from("corredor_fluxos_transporte")
        .select("*")
        .eq("estado_validacao", "publicado")
        .order("ano", { ascending: false })
        .order("mercadoria", { ascending: true }),
    ]);

    if (
      erroInfraestruturas ||
      erroAgroindustrias ||
      erroOportunidades ||
      erroProducao ||
      erroTransportes
    ) {
      console.error("Erro ao consultar o Observatório:", {
        infraestruturas: erroInfraestruturas?.message,
        agroindustrias: erroAgroindustrias?.message,
        oportunidades: erroOportunidades?.message,
        producao: erroProducao?.message,
        transportes: erroTransportes?.message,
      });

      return NextResponse.json(
        {
          sucesso: false,
          erro: "Não foi possível carregar os dados do Observatório.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        sucesso: true,
        atualizado_em: new Date().toISOString(),
        resumo: {
          infraestruturas: infraestruturas?.length ?? 0,
          agroindustrias: agroindustrias?.length ?? 0,
          oportunidades: oportunidades?.length ?? 0,
          producao: producao?.length ?? 0,
          transportes: transportes?.length ?? 0,
        },
        infraestruturas: infraestruturas ?? [],
        agroindustrias: agroindustrias ?? [],
        oportunidades: oportunidades ?? [],
        producao: producao ?? [],
        transportes: transportes ?? [],
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Erro na API do Observatório do Corredor do Lobito:", error);

    return NextResponse.json(
      {
        sucesso: false,
        erro: "Ocorreu um erro ao consultar os dados do Observatório.",
      },
      { status: 500 }
    );
  }
}