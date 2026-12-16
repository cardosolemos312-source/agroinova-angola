import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";
import PartilharRegisto from "@/components/partilha/PartilharRegisto";

type Registo = Record<string, unknown>;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://agroinova-angola.vercel.app";

function obterTexto(registo: Registo, ...campos: string[]): string {
  for (const campo of campos) {
    const valor = registo[campo];
    if (typeof valor === "string" && valor.trim()) {
      return valor.trim();
    }
  }
  return "";
}

async function buscarTecnico(id: string) {
  const supabase = obterSupabaseAdmin();

  const { data, error } = await supabase
    .from("agroinova_tecnicos")
    .select("*")
    .eq("id", id)
    .eq("estado", "publicado")
    .maybeSingle();

  if (error) {
    console.error("[TECNICO PUBLICO] Erro ao consultar perfil:", error.message);
    return null;
  }

  return data as Registo | null;
}

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const tecnico = await buscarTecnico(id);

  if (!tecnico) {
    return { title: "Perfil não encontrado | AGROINOVA ANGOLA" };
  }

  const nome = obterTexto(tecnico, "nome") || "Especialista";
  const descricao =
    obterTexto(tecnico, "biografia", "descricao") ||
    "Perfil profissional na área agropecuária.";
  const imagem = obterTexto(
    tecnico,
    "fotografia_url",
    "imagem_url",
    "foto_url"
  );
  const url = `${SITE_URL}/tecnicos/${encodeURIComponent(id)}`;
  const titulo = `${nome} | AGROINOVA ANGOLA`;

  return {
    title: titulo,
    description: descricao.slice(0, 160),
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      description: descricao.slice(0, 160),
      url,
      siteName: "AGROINOVA ANGOLA",
      type: "profile",
      ...(imagem ? { images: [{ url: imagem }] } : {}),
    },
    twitter: {
      card: imagem ? "summary_large_image" : "summary",
      title: titulo,
      description: descricao.slice(0, 160),
      ...(imagem ? { images: [imagem] } : {}),
    },
  };
}

export default async function TecnicoPage({ params }: Props) {
  const { id } = await params;
  const tecnico = await buscarTecnico(id);

  if (!tecnico) notFound();

  const nome = obterTexto(tecnico, "nome") || "Especialista";
  const cargo = obterTexto(
    tecnico,
    "titulo_profissional",
    "cargo",
    "formacao_academica"
  );
  const area = obterTexto(tecnico, "especialidade", "area");
  const instituicao = obterTexto(tecnico, "instituicao");
  const provincia = obterTexto(tecnico, "provincia");
  const descricao =
    obterTexto(tecnico, "biografia", "descricao") ||
    "Perfil profissional na área agropecuária.";
  const imagem = obterTexto(
    tecnico,
    "fotografia_url",
    "imagem_url",
    "foto_url"
  );
  const livroTitulo = obterTexto(tecnico, "livro_titulo");
  const livroDescricao = obterTexto(tecnico, "livro_descricao");
  const livroCapa = obterTexto(tecnico, "livro_capa_url");
  const livroPdf = obterTexto(tecnico, "livro_pdf_url");
  const url = `${SITE_URL}/tecnicos/${encodeURIComponent(id)}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <a
        href="/investigacao"
        className="text-sm font-semibold text-green-800 hover:underline"
      >
        ← Voltar à rede de especialistas
      </a>

      <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid gap-8 p-6 md:grid-cols-[240px_1fr] md:p-8">
          {imagem ? (
            <img
              src={imagem}
              alt={nome}
              className="h-64 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl bg-green-50 text-5xl font-bold text-green-800">
              {nome.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
              Rede de especialistas
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {nome}
            </h1>

            {cargo && <p className="mt-2 text-lg text-slate-700">{cargo}</p>}
            {area && <p className="mt-3 text-sm text-slate-600">Área: {area}</p>}
            {instituicao && (
              <p className="mt-2 text-sm text-slate-600">
                Instituição: {instituicao}
              </p>
            )}
            {provincia && (
              <p className="mt-2 text-sm text-slate-600">
                Província: {provincia}
              </p>
            )}

            <div className="mt-6 border-t border-slate-200 pt-5">
              <h2 className="text-lg font-bold text-slate-900">
                Perfil profissional
              </h2>
              <p className="mt-3 whitespace-pre-line leading-7 text-slate-700">
                {descricao}
              </p>
            </div>
          </div>
        </div>

        {livroTitulo && (
          <div className="border-t border-slate-200 p-6 md:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Publicação associada
            </h2>
            <div className="mt-4 flex flex-col gap-5 sm:flex-row">
              {livroCapa && (
                <img
                  src={livroCapa}
                  alt={livroTitulo}
                  className="h-48 w-36 rounded-lg object-cover"
                />
              )}
              <div>
                <h3 className="font-semibold text-slate-900">{livroTitulo}</h3>
                {livroDescricao && (
                  <p className="mt-2 whitespace-pre-line text-slate-700">
                    {livroDescricao}
                  </p>
                )}
                {livroPdf && (
                  <a
                    href={livroPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block font-semibold text-green-800 hover:underline"
                  >
                    Consultar publicação
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </article>

      <PartilharRegisto
        titulo={nome}
        descricao={descricao.slice(0, 160)}
        url={url}
      />
    </main>
  );
}