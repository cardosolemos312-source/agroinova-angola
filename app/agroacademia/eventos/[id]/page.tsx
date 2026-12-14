import type { Metadata } from "next";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";
import EventoDetalheClient from "./EventoDetalheClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://agroinova-angola.vercel.app");

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const identificador = Number(id);

  const fallback: Metadata = {
    title: "Evento | AGROINOVA ANGOLA",
    description: "Evento da AgroAcademia da AGROINOVA ANGOLA.",
  };

  if (!Number.isInteger(identificador) || identificador <= 0) {
    return fallback;
  }

  try {
    const supabase = obterSupabaseAdmin();

    const { data: evento, error } = await supabase
      .from("agroinova_agroacademia_eventos")
      .select("id, titulo, resumo, imagem")
      .eq("id", identificador)
      .eq("estado", "publicado")
      .maybeSingle();

    if (error || !evento) return fallback;

    const titulo = `${evento.titulo} | AGROINOVA ANGOLA`;
    const descricao = evento.resumo
      || "Conheça este evento da AgroAcademia.";

    const url = `${baseUrl}/agroacademia/eventos/${identificador}`;

    let imagem: string | undefined;

    if (evento.imagem) {
      try {
        imagem = new URL(evento.imagem, baseUrl).toString();
      } catch {
        imagem = undefined;
      }
    }

    return {
      metadataBase: new URL(baseUrl),
      title: titulo,
      description: descricao,
      openGraph: {
        type: "article",
        locale: "pt_AO",
        url,
        siteName: "AGROINOVA ANGOLA",
        title: evento.titulo,
        description: descricao,
        ...(imagem ? {
          images: [{ url: imagem, alt: evento.titulo }],
        } : {}),
      },
      twitter: {
        card: imagem ? "summary_large_image" : "summary",
        title: evento.titulo,
        description: descricao,
        ...(imagem ? { images: [imagem] } : {}),
      },
    };
  } catch (erro) {
    console.error("Erro nos metadados do evento:", erro);
    return fallback;
  }
}

export default function PaginaIndividualEvento() {
  return <EventoDetalheClient />;
}