import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import InteracoesSociais from "@/components/social/InteracoesSociais";

export const dynamic = "force-dynamic";

type Noticia = {
  id: string;
  category: string;
  title: string;
  summary: string;
  content: string;
  date: string;
  timestamp: number;
  source: string;
  location: string;
  image: string;
  url: string;
};

async function obterOrigem(): Promise<string> {
  const cabecalhos = await headers();
  const host =
    cabecalhos.get("x-forwarded-host") ??
    cabecalhos.get("host") ??
    "localhost:3000";
  const protocolo =
    cabecalhos.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");

  return `${protocolo}://${host}`;
}

async function obterNoticia(id: string): Promise<Noticia | null> {
  try {
    const origem = await obterOrigem();
    const resposta = await fetch(`${origem}/api/noticias`, {
      cache: "no-store",
    });

    if (!resposta.ok) return null;

    const dados = await resposta.json();
    const noticias: Noticia[] = Array.isArray(dados.noticias)
      ? dados.noticias
      : [];

    return noticias.find((noticia) => noticia.id === id) ?? null;
  } catch (erro) {
    console.error("[Notícia individual] Erro ao carregar notícia:", erro);
    return null;
  }
}

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const noticia = await obterNoticia(id);

  if (!noticia) {
    return {
      title: "Notícia não encontrada | AGROINOVA ANGOLA",
      robots: { index: false, follow: false },
    };
  }

  const origem = await obterOrigem();
  const url = `${origem}/noticias/${encodeURIComponent(noticia.id)}`;
  const descricao =
    noticia.summary || "Leia esta publicação na AGROINOVA ANGOLA.";
  const imagem = noticia.image || undefined;

  return {
    title: `${noticia.title} | AGROINOVA ANGOLA`,
    description: descricao.slice(0, 300),
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "pt_AO",
      siteName: "AGROINOVA ANGOLA",
      title: noticia.title,
      description: descricao,
      url,
      images: imagem ? [{ url: imagem, alt: noticia.title }] : [],
    },
    twitter: {
      card: imagem ? "summary_large_image" : "summary",
      title: noticia.title,
      description: descricao,
      images: imagem ? [imagem] : [],
    },
  };
}

export default async function NoticiaIndividual({ params }: Props) {
  const { id } = await params;
  const noticia = await obterNoticia(id);

  if (!noticia) notFound();

  const idProprio = noticia.id.startsWith("agroinova-")
    ? noticia.id.slice("agroinova-".length)
    : "";

  const uuidValido =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      idProprio,
    );

  const paragrafos = (noticia.content || "")
    .split(/\n+/)
    .map((paragrafo) => paragrafo.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-5 sm:p-8">
          <Link
            href="/noticias"
            className="text-sm font-medium text-green-800 hover:underline"
          >
            ← Voltar às notícias
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>{noticia.category}</span>
            {noticia.date && <span>· {noticia.date}</span>}
            <span>· {noticia.source}</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold leading-tight text-slate-900 sm:text-4xl">
            {noticia.title}
          </h1>

          {noticia.summary && (
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              {noticia.summary}
            </p>
          )}
        </div>

        {noticia.image && (
          <img
            src={noticia.image}
            alt={noticia.title}
            className="max-h-[520px] w-full object-cover"
          />
        )}

        <div className="p-5 sm:p-8">
          {paragrafos.length > 0 ? (
            <div className="space-y-4 text-base leading-8 text-slate-700">
              {paragrafos.map((paragrafo, indice) => (
                <p key={indice}>{paragrafo}</p>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">
              {noticia.source === "AGROINOVA ANGOLA"
                ? "Consulte esta publicação na plataforma AGROINOVA ANGOLA."
                : "A notícia completa está disponível na publicação original."}
            </p>
          )}

          {noticia.url && (
            <a
              href={noticia.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex font-semibold text-green-800 hover:underline"
            >
              Consultar publicação original
            </a>
          )}

          <div className="mt-8 border-t border-slate-200 pt-6">
            <p className="mb-4 text-sm font-semibold text-slate-700">
              Partilha e interacção
            </p>

            {uuidValido ? (
              <InteracoesSociais
                conteudoTipo="noticia"
                conteudoId={idProprio}
              />
            ) : (
              <p className="text-sm text-slate-500">
                Esta notícia foi recolhida de uma fonte externa. Consulte a
                publicação original para mais informações.
              </p>
            )}
          </div>
        </div>
      </article>

      <p className="mx-auto mt-5 max-w-4xl text-center text-sm text-slate-500">
        AGROINOVA ANGOLA — Conhecimento, Tecnologia e Inovação ao Serviço do
        Campo Angolano.
      </p>
    </main>
  );
}
