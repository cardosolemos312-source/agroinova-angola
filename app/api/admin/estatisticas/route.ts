import { NextResponse } from "next/server";
import { administradorAutenticado } from "@/lib/admin-auth";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    if (!(await administradorAutenticado())) {
      return NextResponse.json(
        { sucesso: false, erro: "Sessão de administrador inválida." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const supabase = obterSupabaseAdmin();
    const agora = new Date();
    const limiteOnline = new Date(agora.getTime() - 2 * 60 * 1000);
    const limiteRegistos = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [logins, online] = await Promise.all([
      supabase.from("agroia_login_events")
        .select("id", { count: "exact", head: true }),
      supabase.from("agroia_user_presence")
        .select("user_id", { count: "exact", head: true })
        .gte("last_seen", limiteOnline.toISOString()),
    ]);

    if (logins.error) throw logins.error;
    if (online.error) throw online.error;

    let totalUtilizadores = 0;
    let novosRegistos = 0;
    let pagina = 1;
    const limitePagina = 1000;

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page: pagina,
        perPage: limitePagina,
      });

      if (error) throw error;

      totalUtilizadores += data.users.length;

      for (const utilizador of data.users) {
        if (new Date(utilizador.created_at).getTime() >= limiteRegistos.getTime()) {
          novosRegistos++;
        }
      }

      if (data.users.length < limitePagina) break;
      pagina++;
    }

    const utilizadoresUnicos = new Set<string>();
    let inicio = 0;

    while (true) {
      const { data, error } = await supabase
        .from("agroia_login_events")
        .select("user_id")
        .range(inicio, inicio + 999);

      if (error) throw error;

      for (const registo of data ?? []) {
        if (registo.user_id) utilizadoresUnicos.add(registo.user_id);
      }

      if (!data || data.length < 1000) break;
      inicio += 1000;
    }

    return NextResponse.json({
      sucesso: true,
      atualizadoEm: agora.toISOString(),
      utilizadores: totalUtilizadores,
      logins: logins.count ?? 0,
      utilizadoresUnicos: utilizadoresUnicos.size,
      online: online.count ?? 0,
      novosRegistos,
    }, {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (erro) {
    console.error("Erro nas estatísticas administrativas:", erro);
    return NextResponse.json(
      { sucesso: false, erro: "Não foi possível carregar as estatísticas administrativas." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}