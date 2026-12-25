import { NextRequest, NextResponse } from "next/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const COOKIE_VISITANTE = "agroinova_visitor_id";

const UUID_VALIDO =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const cookieExistente = request.cookies.get(COOKIE_VISITANTE)?.value;

    const visitanteValido =
      cookieExistente && UUID_VALIDO.test(cookieExistente);

    const visitorId = visitanteValido
      ? cookieExistente
      : crypto.randomUUID();

    const supabase = obterSupabaseAdmin();

    const { error } = await supabase
      .from("agroia_public_visitors")
      .upsert(
        {
          visitor_id: visitorId,
          last_seen: new Date().toISOString(),
        },
        {
          onConflict: "visitor_id",
        }
      );

    if (error) throw error;

    const resposta = NextResponse.json(
      { sucesso: true },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );

    if (!visitanteValido) {
      resposta.cookies.set(COOKIE_VISITANTE, visitorId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return resposta;
  } catch (erro) {
    console.error("Erro ao registar visitante:", erro);

    return NextResponse.json(
      { erro: "Não foi possível registar a visita." },
      { status: 500 }
    );
  }
}