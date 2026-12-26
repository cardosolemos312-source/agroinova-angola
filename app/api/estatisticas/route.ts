import { NextResponse } from "next/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const supabase = obterSupabaseAdmin();

    const [vendedores, produtos, visitantes] = await Promise.all([
      supabase.from("mercado_vendedores").select("id", { count: "exact", head: true }),
      supabase.from("mercado_produtos").select("id", { count: "exact", head: true }).eq("estado", "aprovado").gt("quantidade", 0),
      supabase.from("agroia_public_visitors").select("visitor_id", { count: "exact", head: true }),
    ]);

    if (vendedores.error) throw vendedores.error;
    if (produtos.error) throw produtos.error;
    if (visitantes.error) throw visitantes.error;

    async function contarPerfisUnicos(tipo: "empresa" | "fazenda"): Promise<number> {
      const utilizadores = new Set<string>();
      let inicio = 0;
      const limite = 1000;

      while (true) {
        const { data, error } = await supabase
          .from("mercado_vendedores")
          .select("user_id")
          .eq("tipo", tipo)
          .eq("estado", "ativo")
          .range(inicio, inicio + limite - 1);

        if (error) throw error;

        for (const perfil of data ?? []) {
          if (perfil.user_id) utilizadores.add(perfil.user_id);
        }

        if (!data || data.length < limite) break;
        inicio += limite;
      }

      return utilizadores.size;
    }

    const [empresas, fazendas] = await Promise.all([
      contarPerfisUnicos("empresa"),
      contarPerfisUnicos("fazenda"),
    ]);

    return NextResponse.json({
      atualizadoEm: new Date().toISOString(),
      empresas,
      fazendas,
      vendedores: vendedores.count ?? 0,
      produtos: produtos.count ?? 0,
      visitantes: visitantes.count ?? 0,
    }, {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (erro) {
    console.error("Erro nas estatísticas públicas:", erro);
    return NextResponse.json(
      { erro: "Não foi possível carregar as estatísticas." },
      { status: 500 }
    );
  }
}