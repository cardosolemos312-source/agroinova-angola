import Link from "next/link";
import { notFound } from "next/navigation";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

import CursosInstituicao, { type Curso } from "@/components/agroacademia/CursosInstituicao";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PerfilInstituicao({ params }: Props) {
  const { id } = await params;

  if (!/^\d+$/.test(id) || id === "0") notFound();

  const supabase = obterSupabaseAdmin();

  const { data: instituicao, error } = await supabase
    .from("agroinova_agroacademia_instituicoes")
    .select("id, nome, sigla, provincia, municipio, tipo, foco, descricao, endereco, email, telefone, whatsapp, url, imagem")
    .eq("id", Number(id))
    .eq("estado", "publicado")
    .maybeSingle();

  if (error || !instituicao) notFound();

  const { data: cursosInstituicao, error: cursosError } = await supabase
    .from("agroinova_agroacademia_cursos")
    .select("id, instituicao_id, nome, grau, faculdade, area_cientifica, duracao, regime, modalidade, descricao, plano_curricular, requisitos_acesso, documentos_necessarios, vagas, periodo_candidatura, propinas, url_candidatura, contacto_candidatura, estado")
    .eq("instituicao_id", Number(id))
    .eq("estado", "publicado")
    .order("nome", { ascending: true });

  if (cursosError) {
    console.error("Erro ao carregar cursos da instituição:", cursosError.message);
  }

  const cursos = cursosInstituicao ?? [];

  const enderecoMapa = [
    instituicao.endereco,
    instituicao.municipio,
    instituicao.provincia,
    "Angola",
  ].filter(Boolean).join(", ");

  return (
    <main className="min-h-screen bg-[#f6f8f5] text-[#17221b]">
      <header className="relative isolate overflow-hidden bg-[#103d25] text-white">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#103d25] via-[#14532d] to-[#237344]" />
        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-48 left-1/3 -z-10 h-96 w-96 rounded-full border border-white/10" />

        <div className="mx-auto max-w-6xl px-5 pb-12 pt-7 sm:pb-16">
          <Link
            href="/agroacademia"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/20"
          >
            ← Voltar à AgroAcademia
          </Link>

          <div className="mt-10 grid items-center gap-9 md:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b9e5c2]">
                AGROINOVA ANGOLA · DIRECTÓRIO INSTITUCIONAL
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {instituicao.sigla && (
                  <span className="rounded-md bg-[#d9f99d] px-3 py-1.5 text-sm font-extrabold text-[#174b2a]">
                    {instituicao.sigla}
                  </span>
                )}
                {instituicao.tipo && (
                  <span className="rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
                    {instituicao.tipo}
                  </span>
                )}
              </div>

              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
                {instituicao.nome}
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
                {instituicao.foco || "Instituição integrante do directório de conhecimento e formação da AgroAcademia."}
              </p>

              <div className="mt-7 flex flex-wrap gap-3 text-sm">
                {instituicao.provincia && (
                  <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-2">
                    Província: {instituicao.provincia}
                  </span>
                )}
                {instituicao.municipio && (
                  <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-2">
                    Município: {instituicao.municipio}
                  </span>
                )}
              </div>
            </div>

            <div className="relative">
              {instituicao.imagem ? (
                <div className="mx-auto max-w-xs overflow-hidden rounded-xl border border-white/20 bg-white/10 p-2 shadow-lg">
                  <img
                    src={instituicao.imagem}
                    alt={`Imagem institucional de ${instituicao.nome}`}
                    className="h-36 w-full rounded-xl object-contain sm:h-44"
                  />
                </div>
              ) : (
                <div className="flex h-56 items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-8 text-center sm:h-72">
                  <div>
                    <p className="text-4xl font-black text-[#d9f99d]">
                      {instituicao.sigla || "AG"}
                    </p>
                    <p className="mt-3 text-sm text-white/75">
                      Perfil institucional
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-7 px-5 py-10 lg:grid-cols-[1.55fr_0.85fr] lg:py-14">
        <article className="overflow-hidden rounded-2xl border border-[#dfe9df] bg-white shadow-sm">
          <div className="border-b border-[#e8eee7] bg-gradient-to-r from-[#f0f8f0] to-white px-6 py-5 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#438052]">
              Conheça a instituição
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#174b2a]">
              Apresentação institucional
            </h2>
          </div>

          <div className="p-6 sm:p-8">
            <p className="whitespace-pre-line text-[15px] leading-8 text-slate-700">
              {instituicao.descricao || "A apresentação institucional encontra-se em actualização."}
            </p>

            {instituicao.foco && (
              <section className="mt-8 rounded-xl border border-[#dcebdd] bg-[#f5faf5] p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-1 rounded-full bg-[#278044]" />
                  <h3 className="text-lg font-extrabold text-[#174b2a]">
                    Áreas de actuação
                  </h3>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {instituicao.foco}
                </p>
              </section>
            )}
          </div>
        </article>

        <div className="space-y-5">
        <aside className="h-fit overflow-hidden rounded-2xl border border-[#dfe9df] bg-white shadow-sm">
          <div className="bg-[#174b2a] px-6 py-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#b9e5c2]">
              Informação e comunicação
            </p>
            <h2 className="mt-2 text-xl font-extrabold">
              Contactos institucionais
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Consulte os canais de contacto e a localização.
            </p>
          </div>

          <div className="space-y-5 p-6">
            {(instituicao.provincia || instituicao.municipio || instituicao.endereco) && (
              <div className="rounded-xl bg-[#f3f8f3] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#438052]">
                  Localização
                </p>
                {instituicao.endereco && (
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-800">
                    {instituicao.endereco}
                  </p>
                )}
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {[instituicao.municipio, instituicao.provincia].filter(Boolean).join(" · ")}
                </p>
              </div>
            )}

            {instituicao.email && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">E-mail institucional</p>
                <a
                  href={`mailto:${instituicao.email}`}
                  className="mt-1 block break-all text-sm font-semibold text-[#176534] hover:underline"
                >
                  {instituicao.email}
                </a>
              </div>
            )}

            {instituicao.telefone && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Telefone</p>
                <a
                  href={`tel:${instituicao.telefone}`}
                  className="mt-1 block text-sm font-semibold text-[#176534] hover:underline"
                >
                  {instituicao.telefone}
                </a>
              </div>
            )}

            {instituicao.whatsapp && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">WhatsApp</p>
                <a
                  href={`https://wa.me/${String(instituicao.whatsapp).replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex text-sm font-semibold text-[#176534] hover:underline"
                >
                  {instituicao.whatsapp} ↗
                </a>
              </div>
            )}

            {instituicao.url && (
              <a
                href={instituicao.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#176534] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#14532d]"
              >
                Visitar website institucional ↗
              </a>
            )}

            {!instituicao.email && !instituicao.telefone && !instituicao.whatsapp && !instituicao.url && (
              <p className="text-sm leading-6 text-slate-500">
                Os contactos institucionais ainda não foram disponibilizados.
              </p>
            )}
          </div>
</aside>

        {enderecoMapa && (
          <section className="overflow-hidden rounded-2xl border border-[#dfe9df] bg-white shadow-sm">
            <div className="border-b border-[#e8eee7] bg-gradient-to-r from-[#f0f8f0] to-white px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e5f3e7] text-[#176534]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#438052]">
                    Como chegar
                  </p>
                  <h2 className="text-lg font-extrabold text-[#174b2a]">
                    Localização institucional
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="overflow-hidden rounded-xl border border-[#e2eae1] bg-[#f3f8f3]">
                <iframe
                  title={`Mapa de localização de ${instituicao.nome}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(enderecoMapa)}&output=embed`}
                  className="h-56 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#438052]">
                  Endereço institucional
                </p>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-800">
                  {instituicao.endereco || [instituicao.municipio, instituicao.provincia].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {[instituicao.municipio, instituicao.provincia, "Angola"].filter(Boolean).join(" · ")}
                </p>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoMapa)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176534] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#14532d]"
              >
                Ver localização e obter direcções ↗
              </a>
            </div>
          </section>
        )}
        </div>
      </section>
      <CursosInstituicao cursos={cursos as unknown as Curso[]} />
      <footer className="border-t border-[#e0e8de] bg-white px-5 py-6 text-center text-xs text-slate-500">
        AGROINOVA ANGOLA · Conhecimento, Tecnologia e Inovação ao Serviço do Campo Angolano.
        <p className="mt-2">A publicação deste perfil não representa, por si só, uma parceria ou afiliação institucional.</p>
      </footer>
    </main>
  );
}