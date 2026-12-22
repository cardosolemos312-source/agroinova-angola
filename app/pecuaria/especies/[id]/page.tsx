
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";
import PartilharConteudo from "@/components/social/PartilharConteudo";
import InteracoesSociais from "@/components/social/InteracoesSociais";
import ConteudoRecolhivel from "@/components/ui/ConteudoRecolhivel";

type Props = {
  params: Promise<{ id: string }>;
};

type Campo = {
  titulo: string;
  valor: string | null;
};

type RegistoConteudo = {
  id: string;
  categoria: string;
  titulo: string;
  conteudo: string;
};

type RegistoImagem = {
  id: string;
  titulo: string;
  descricao: string | null;
  categoria: string | null;
  url_imagem: string;
  texto_alternativo: string | null;
  autor_imagem: string | null;
  instituicao: string | null;
  ano_publicacao: number | null;
  licenca: string | null;
  ordem: number | null;
  imagem_principal: boolean;
};

type RegistoRaca = {
  id: string;
  nome: string;
  nome_cientifico: string | null;
  origem: string | null;
  distribuicao_geografica: string | null;
  aptidao_produtiva: string | null;
  caracteristicas_morfologicas: string | null;
  caracteristicas_produtivas: string | null;
  adaptacao_climatica: string | null;
  alimentacao: string | null;
  reproducao: string | null;
  descricao: string | null;
  observacoes: string | null;
};

function Texto({ valor }: { valor: string | null | undefined }) {
  if (!valor?.trim()) return null;

  return (
    <p className="whitespace-pre-line text-sm leading-7 text-slate-700">
      {valor}
    </p>
  );
}

function GrupoCampos({
  titulo,
  campos,
}: {
  titulo: string;
  campos: Campo[];
}) {
  const preenchidos = campos.filter(
    (campo) => campo.valor?.trim()
  );

  if (!preenchidos.length) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 border-b border-green-100 pb-3 text-lg font-bold text-green-900">
        {titulo}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {preenchidos.map((campo) => (
          <div key={campo.titulo}>
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
              {campo.titulo}
            </h3>
            <Texto valor={campo.valor} />
          </div>
        ))}
      </div>
    </section>
  );
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = obterSupabaseAdmin();

  const { data: especie } = await supabase
    .from("pesquisa_especies_pecuarias")
    .select("nome_cientifico, nome_principal, descricao, familia_zoologica, categoria")
    .eq("id", id)
    .eq("estado", "publicado")
    .maybeSingle();

  if (!especie) {
    return {
      title: "Catálogo de espécies pecuárias | AGROINOVA ANGOLA",
      description:
        "Informação científica e técnica sobre espécies pecuárias.",
    };
  }

  const [{ data: nomes }, { data: imagens }] = await Promise.all([
    supabase
      .from("pesquisa_especies_pecuarias_nomes")
      .select("nome, principal")
      .eq("especie_id", id)
      .order("principal", { ascending: false }),

    supabase
      .from("pesquisa_especies_pecuarias_imagens")
      .select("url_imagem, imagem_principal")
      .eq("especie_id", id)
      .eq("estado", "publicado")
      .order("imagem_principal", { ascending: false })
      .order("ordem", { ascending: true }),
  ]);

  const nome =
    nomes?.find((item) => item.principal)?.nome ||
    especie.nome_principal ||
    especie.nome_cientifico;

  const titulo = `${nome} | Pecuária AGROINOVA ANGOLA`;

  const descricao = [
    especie.nome_cientifico,
    especie.familia_zoologica
      ? `Família: ${especie.familia_zoologica}`
      : null,
    especie.categoria,
    especie.descricao,
  ]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 500);

  const imagem = imagens?.find((item) => item.imagem_principal)?.url_imagem
    || imagens?.[0]?.url_imagem;

  return {
    alternates: {
      canonical: `/pecuaria/especies/${id}`,
    },
    title: titulo,
    description: descricao,
    openGraph: {
      type: "article",
      locale: "pt_AO",
      siteName: "AGROINOVA ANGOLA",
      title: titulo,
      description: descricao,
      images: imagem ? [{ url: imagem, alt: nome }] : [],
    },
    twitter: {
      card: imagem ? "summary_large_image" : "summary",
      title: titulo,
      description: descricao,
      images: imagem ? [imagem] : [],
    },
  };
}

export default async function EspeciePecuariaPage({ params }: Props) {
  const { id } = await params;
  const supabase = obterSupabaseAdmin();

  const { data: registo, error } = await supabase
    .from("pesquisa_especies_pecuarias")
    .select("*")
    .eq("id", id)
    .eq("estado", "publicado")
    .maybeSingle();

  if (error) {
    console.error("Erro ao carregar espécie pecuária:", error);
    throw new Error(
      "Não foi possível carregar os dados desta espécie pecuária."
    );
  }

  if (!registo) notFound();

  const especie = registo as {
    id: string;
    nome_cientifico: string;
    nome_principal: string | null;
    classe_zoologica: string | null;
    ordem_zoologica: string | null;
    familia_zoologica: string | null;
    genero: string | null;
    especie: string | null;
    subespecie: string | null;
    categoria: string;
    grupo_pecuario: string | null;
    descricao: string | null;
    origem: string | null;
    distribuicao_geografica: string | null;
    ciclo_vida: string | null;
    clima: string | null;
    habitat: string | null;
    aptidao_produtiva: string | null;
    sistema_criacao: string | null;
    alimentacao: string | null;
    reproducao: string | null;
    sanidade: string | null;
    produtos_derivados: string | null;
    importancia_economica: string | null;
    observacoes: string | null;
  };

  const [
    { data: nomes },
    { data: racas },
    { data: referencias },
    { data: imagens },
    { data: conteudos },
  ] = await Promise.all([
    supabase
      .from("pesquisa_especies_pecuarias_nomes")
      .select("id, nome, idioma, regiao, tipo, principal")
      .eq("especie_id", id)
      .order("principal", { ascending: false })
      .order("nome"),

    supabase
      .from("pesquisa_racas_pecuarias")
      .select("*")
      .eq("especie_id", id)
      .eq("estado", "publicado")
      .order("nome"),

    supabase
      .from("pesquisa_especies_pecuarias_referencias")
      .select("fonte_id, citacao")
      .eq("especie_id", id),

    supabase
      .from("pesquisa_especies_pecuarias_imagens")
      .select("*")
      .eq("especie_id", id)
      .eq("estado", "publicado")
      .order("imagem_principal", { ascending: false })
      .order("ordem", { ascending: true }),

    supabase
      .from("pesquisa_especies_pecuarias_conteudos")
      .select("id, categoria, titulo, conteudo")
      .eq("especie_id", id)
      .eq("estado", "publicado")
      .order("categoria")
      .order("titulo"),
  ]);

  const imagensPublicadas = (imagens || []) as RegistoImagem[];

  const imagemPrincipal =
    imagensPublicadas.find((imagem) => imagem.imagem_principal) ||
    imagensPublicadas[0] ||
    null;

  const imagensGaleria = imagemPrincipal
    ? imagensPublicadas.filter(
        (imagem) => imagem.id !== imagemPrincipal.id
      )
    : imagensPublicadas;

  const nomesRegistados = nomes || [];
  const racasPublicadas = (racas || []) as RegistoRaca[];
  const capitulos = (conteudos || []) as RegistoConteudo[];

  const fonteIds = [
    ...new Set(
      (referencias || [])
        .map((referencia) => referencia.fonte_id)
        .filter(Boolean)
    ),
  ];

  const { data: fontes } = fonteIds.length
    ? await supabase
        .from("pesquisa_especies_pecuarias_fontes")
        .select(
          "id, titulo, instituicao, autor, ano, tipo, url, referencia_bibliografica"
        )
        .in("id", fonteIds)
    : { data: [] };

  const nomePrincipal =
    nomesRegistados.find((nome) => nome.principal)?.nome ||
    especie.nome_principal ||
    especie.nome_cientifico;

  const grupos: { titulo: string; campos: Campo[] }[] = [
    {
      titulo: "Identificação zoológica",
      campos: [
        { titulo: "Nome científico", valor: especie.nome_cientifico },
        { titulo: "Classe zoológica", valor: especie.classe_zoologica },
        { titulo: "Ordem zoológica", valor: especie.ordem_zoologica },
        { titulo: "Família zoológica", valor: especie.familia_zoologica },
        { titulo: "Género", valor: especie.genero },
        { titulo: "Espécie", valor: especie.especie },
        { titulo: "Subespécie", valor: especie.subespecie },
        { titulo: "Categoria", valor: especie.categoria },
        { titulo: "Grupo pecuário", valor: especie.grupo_pecuario },
      ],
    },
    {
      titulo: "Origem e distribuição geográfica",
      campos: [
        { titulo: "Origem", valor: especie.origem },
        {
          titulo: "Distribuição geográfica",
          valor: especie.distribuicao_geografica,
        },
        { titulo: "Habitat", valor: especie.habitat },
        { titulo: "Ciclo de vida", valor: especie.ciclo_vida },
        { titulo: "Condições climáticas", valor: especie.clima },
      ],
    },
    {
      titulo: "Produção e aptidões",
      campos: [
        { titulo: "Aptidão produtiva", valor: especie.aptidao_produtiva },
        { titulo: "Sistema de criação", valor: especie.sistema_criacao },
        { titulo: "Produtos derivados", valor: especie.produtos_derivados },
        {
          titulo: "Importância económica",
          valor: especie.importancia_economica,
        },
      ],
    },
    {
      titulo: "Alimentação e reprodução",
      campos: [
        { titulo: "Alimentação", valor: especie.alimentacao },
        { titulo: "Reprodução", valor: especie.reproducao },
      ],
    },
    {
      titulo: "Sanidade e observações",
      campos: [
        { titulo: "Sanidade", valor: especie.sanidade },
        { titulo: "Observações", valor: especie.observacoes },
      ],
    },
  ];

  const categorias = [
    ...new Set(capitulos.map((capitulo) => capitulo.categoria || "Geral")),
  ];

  const tituloPartilha = `${nomePrincipal} (${especie.nome_cientifico})`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-green-800 text-white">
        {imagemPrincipal && (
          <img
            src={imagemPrincipal.url_imagem}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-green-950/95 via-green-950/80 to-green-900/60" />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <Link
            href="/pecuaria"
            className="inline-flex rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            ← Voltar à Pecuária
          </Link>

          <div className="mt-8 max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-300">
              AGROINOVA ANGOLA · Investigação e conhecimento pecuário
            </p>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
              {nomePrincipal}
            </h1>

            <p className="mt-3 text-lg italic text-green-100">
              {especie.nome_cientifico}
            </p>

            {especie.descricao && (
              <p className="mt-6 max-w-3xl whitespace-pre-line text-sm leading-7 text-green-50 sm:text-base">
                {especie.descricao}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {especie.categoria && (
                <span className="rounded-full border border-green-300/30 bg-green-800/60 px-4 py-2 text-xs font-semibold text-green-100">
                  {especie.categoria}
                </span>
              )}
              {especie.grupo_pecuario && (
                <span className="rounded-full border border-green-300/30 bg-green-800/60 px-4 py-2 text-xs font-semibold text-green-100">
                  {especie.grupo_pecuario}
                </span>
              )}
              <span className="rounded-full border border-green-300/30 bg-green-800/60 px-4 py-2 text-xs font-semibold text-green-100">
                Conteúdo científico
              </span>
            </div>

            <PartilharConteudo
              titulo={tituloPartilha}
              texto={`Consulte informação científica e técnica sobre ${nomePrincipal} na AGROINOVA ANGOLA.`}
              url={`/pecuaria/especies/${id}`}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 sm:px-8">
        <ConteudoRecolhivel>
        {imagemPrincipal && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid gap-0 md:grid-cols-2">
              <div className="relative min-h-72 bg-slate-100 md:min-h-[420px]">
                <img
                  src={imagemPrincipal.url_imagem}
                  alt={
                    imagemPrincipal.texto_alternativo ||
                    imagemPrincipal.titulo ||
                    nomePrincipal
                  }
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-center p-6 md:p-9">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                  Imagem principal
                </p>

                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  {imagemPrincipal.titulo}
                </h2>

                {imagemPrincipal.descricao && (
                  <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
                    {imagemPrincipal.descricao}
                  </p>
                )}

                <div className="mt-5 space-y-1 text-sm text-slate-500">
                  {imagemPrincipal.autor_imagem && (
                    <p>Autor: {imagemPrincipal.autor_imagem}</p>
                  )}

                  {imagemPrincipal.instituicao && (
                    <p>Instituição: {imagemPrincipal.instituicao}</p>
                  )}

                  {imagemPrincipal.ano_publicacao && (
                    <p>Ano: {imagemPrincipal.ano_publicacao}</p>
                  )}

                  {imagemPrincipal.licenca && (
                    <p>Licença: {imagemPrincipal.licenca}</p>
                  )}

                  {imagemPrincipal.categoria && (
                    <p>Categoria: {imagemPrincipal.categoria}</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-widest text-green-700">
              Perfil científico
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Caracterização da espécie
            </h2>
          </div>


            <div className="space-y-5">
              {grupos.map((grupo) => (
                <GrupoCampos
                  key={grupo.titulo}
                  titulo={grupo.titulo}
                  campos={grupo.campos}
                />
              ))}
            </div>

        </section>

        {nomesRegistados.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-green-900">
              Nomes comuns e designações regionais
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {nomesRegistados.map((nome) => (
                <span
                  key={nome.id}
                  className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900"
                >
                  {nome.nome}
                  {nome.regiao ? ` · ${nome.regiao}` : ""}
                </span>
              ))}
            </div>
          </section>
        )}

        {racasPublicadas.length > 0 && (
          <section>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Diversidade genética
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Raças e variedades pecuárias
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {racasPublicadas.map((raca) => (
                <article
                  key={raca.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-green-900">
                    {raca.nome}
                  </h3>

                  {raca.nome_cientifico && (
                    <p className="mt-1 text-sm italic text-slate-500">
                      {raca.nome_cientifico}
                    </p>
                  )}

                  <div className="mt-4 space-y-4">
                    {[
                      ["Descrição", raca.descricao],
                      ["Origem", raca.origem],
                      [
                        "Distribuição geográfica",
                        raca.distribuicao_geografica,
                      ],
                      ["Aptidão produtiva", raca.aptidao_produtiva],
                      [
                        "Características morfológicas",
                        raca.caracteristicas_morfologicas,
                      ],
                      [
                        "Características produtivas",
                        raca.caracteristicas_produtivas,
                      ],
                      ["Adaptação climática", raca.adaptacao_climatica],
                      ["Alimentação", raca.alimentacao],
                      ["Reprodução", raca.reproducao],
                      ["Observações", raca.observacoes],
                    ].map(([titulo, valor]) =>
                      valor ? (
                        <div key={titulo}>
                          <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                            {titulo}
                          </h4>
                          <Texto valor={valor} />
                        </div>
                      ) : null
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {capitulos.length > 0 && (
          <section>
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Base científica própria da AGROINOVA
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Conteúdos científicos e técnicos
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {capitulos.length} conteúdos publicados sobre esta espécie.
              </p>
            </div>

            <div className="space-y-8">
              {categorias.map((categoria) => {
                const itens = capitulos.filter(
                  (capitulo) =>
                    (capitulo.categoria || "Geral") === categoria
                );

                return (
                  <div key={categoria}>
                    <h3 className="mb-4 border-b border-green-200 pb-3 text-lg font-bold text-green-900">
                      {categoria}
                    </h3>

                    <div className="space-y-4">
                      {itens.map((capitulo) => (
                        <article
                          key={capitulo.id}
                          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                          <h4 className="mb-3 text-base font-bold text-slate-900">
                            {capitulo.titulo}
                          </h4>
                          <Texto valor={capitulo.conteudo} />
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {imagensGaleria.length > 0 && (
          <section>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Registo visual
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Galeria de imagens
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {imagensGaleria.map((imagem) => (
                <figure
                  key={imagem.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <img
                    src={imagem.url_imagem}
                    alt={
                      imagem.texto_alternativo ||
                      imagem.titulo ||
                      nomePrincipal
                    }
                    loading="lazy"
                    className="h-60 w-full object-cover"
                  />
                  <figcaption className="p-4">
                    <p className="font-semibold text-slate-800">
                      {imagem.titulo}
                    </p>
                    {imagem.descricao && (
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {imagem.descricao}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-slate-500">
                      {[
                        imagem.autor_imagem,
                        imagem.instituicao,
                        imagem.ano_publicacao,
                        imagem.licenca,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {fontes && fontes.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Fundamentação documental
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Referências bibliográficas e institucionais
              </h2>
            </div>

            <ol className="space-y-4">
              {fontes.map((fonte) => (
                <li
                  key={fonte.id}
                  className="border-b border-slate-100 pb-4 last:border-0"
                >
                  <p className="font-semibold text-slate-800">
                    {fonte.titulo}
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    {[
                      fonte.instituicao,
                      fonte.autor,
                      fonte.ano,
                      fonte.tipo,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>

                  {fonte.referencia_bibliografica && (
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {fonte.referencia_bibliografica}
                    </p>
                  )}

                  {fonte.url && (
                    <a
                      href={fonte.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm font-semibold text-green-700 underline underline-offset-4 hover:text-green-900"
                    >
                      Consultar fonte
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {(!capitulos.length ||
          !racasPublicadas.length ||
          !imagensPublicadas.length ||
          !fontes?.length) && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="font-bold text-amber-900">
              Informação científica em desenvolvimento
            </h2>
            <p className="mt-2 text-sm leading-6 text-amber-800">
              Alguns elementos complementares desta espécie ainda não estão
              registados ou publicados na base de dados. Esta página apresenta
              os dados disponíveis e publicados, sem substituir informação
              científica em falta por conteúdo não verificado.
            </p>
          </section>
        )}

                </ConteudoRecolhivel>

        <div className="mx-auto max-w-6xl px-5 pb-10 md:px-8">
  <InteracoesSociais conteudoTipo="pecuaria" conteudoId={especie.id} />
</div>
<footer className="border-t border-slate-200 py-6 text-center">
          <p className="text-sm font-semibold text-green-900">
            AGROINOVA ANGOLA
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Conhecimento, Tecnologia e Inovação ao Serviço do Campo Angolano.
          </p>
          <Link
            href="/pecuaria"
            className="mt-4 inline-block text-sm font-semibold text-green-700 hover:text-green-900"
          >
            Voltar ao catálogo de Pecuária
          </Link>
        </footer>
      </div>
    </main>
  );
}
