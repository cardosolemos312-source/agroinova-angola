import { NextResponse } from "next/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const supabase = obterSupabaseAdmin();

    const agora = new Date();
    const limiteOnline = new Date(agora.getTime() - 2 * 60 * 1000);
    const limiteRegistos = new Date(
      agora.getTime() - 30 * 24 * 60 * 60 * 1000
    );

    const [
      logins,
      online,
      vendedores,
      produtos,
      visitantes,
    ] = await Promise.all([
      supabase
        .from("agroia_login_events")
        .select("id", { count: "exact", head: true }),

      supabase
        .from("agroia_user_presence")
        .select("user_id", { count: "exact", head: true })
        .gte("last_seen", limiteOnline.toISOString()),

      supabase
        .from("mercado_vendedores")
        .select("id", { count: "exact", head: true }),

      supabase
        .from("mercado_produtos")
        .select("id", { count: "exact", head: true })
        .eq("estado", "aprovado")
        .gt("quantidade", 0),

      supabase
        .from("agroia_public_visitors")
        .select("visitor_id", { count: "exact", head: true }),
    ]);

    if (logins.error) throw logins.error;
    if (online.error) throw online.error;
    if (vendedores.error) throw vendedores.error;
    if (produtos.error) throw produtos.error;
    if (visitantes.error) throw visitantes.error;

    let totalUtilizadores = 0;
    let novosRegistos = 0;
    let pagina = 1;
    const limitePagina = 1000;

    const utilizadoresUnicos = new Set<string>();

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page: pagina,
        perPage: limitePagina,
      });

      if (error) throw error;

      totalUtilizadores += data.users.length;

      for (const utilizador of data.users) {
        if (
          new Date(utilizador.created_at).getTime() >=
          limiteRegistos.getTime()
        ) {
          novosRegistos++;
        }
      }

      if (data.users.length < limitePagina) break;

      pagina++;
    }

    let inicio = 0;

    while (true) {
      const { data, error } = await supabase
        .from("agroia_login_events")
        .select("user_id")
        .range(inicio, inicio + 999);

      if (error) throw error;

      for (const registo of data ?? []) {
        utilizadoresUnicos.add(registo.user_id);
      }

      if (!data || data.length < 1000) break;

      inicio += 1000;
    }

    return NextResponse.json(
      {
        atualizadoEm: agora.toISOString(),
        utilizadores: totalUtilizadores,
        logins: logins.count ?? 0,
        utilizadoresUnicos: utilizadoresUnicos.size,
        online: online.count ?? 0,
        novosRegistos,
        empresas: null,
        fazendas: null,
        vendedores: vendedores.count ?? 0,
        produtos: produtos.count ?? 0,
        visitantes: visitantes.count ?? 0,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (erro) {
    console.error("Erro nas estatísticas públicas:", erro);

    return NextResponse.json(
      { erro: "Não foi possível carregar as estatísticas." },
      { status: 500 }
    );
  }
}
