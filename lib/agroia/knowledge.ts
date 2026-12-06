import "server-only";

import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export type CulturaAgroIA = {
  id: string;
  nome_cientifico: string;
  nome_comum: string;
};

export type EvidenciaAgroIA = {
  cultura_id: string;
  nome_cientifico: string;
  categoria: string | null;
  titulo: string;
  conteudo: string;
  fonte_id: string | null;
  ano_publicacao: number | null;
  origem?: string;
};

function normalizarTexto(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt")
    .trim()
    .replace(/\s+/g, " ");
}

export async function resolverCulturaAgroIA(
  nome: string,
): Promise<CulturaAgroIA | null> {
  const consulta = normalizarTexto(nome);

  if (consulta.length < 2) return null;

  const supabase = obterSupabaseAdmin();

  const { data: nomes, error } = await supabase
    .from("pesquisa_culturas_nomes")
    .select("cultura_id,nome,principal,regiao")
    .eq("nome_normalizado", consulta)
    .eq("idioma", "pt")
    .order("principal", { ascending: false })
    .limit(10);

  if (error) throw error;

  if (!nomes?.length) return null;

  const ids = [...new Set(nomes.map((item) => item.cultura_id))];

  const { data: culturas, error: erroCulturas } = await supabase
    .from("pesquisa_culturas")
    .select("id,nome_cientifico")
    .eq("estado", "publicado")
    .in("id", ids);

  if (erroCulturas) throw erroCulturas;

  const cultura = culturas?.find((item) =>
    nomes.some((nomeRegistado) =>
      nomeRegistado.cultura_id === item.id &&
      nomeRegistado.principal &&
      nomeRegistado.regiao === "Angola"
    )
  ) ?? culturas?.[0];

  if (!cultura) return null;

  const nomeComum = nomes.find(
    (item) => item.cultura_id === cultura.id
  )?.nome ?? nome;

  return {
    id: cultura.id,
    nome_cientifico: cultura.nome_cientifico,
    nome_comum: nomeComum,
  };
}

export async function resolverCulturaNaDescricaoAgroIA(
  descricao: string,
): Promise<CulturaAgroIA | null> {
  const texto = ` ${normalizarTexto(descricao).replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  const supabase = obterSupabaseAdmin();

  const { data: nomes, error } = await supabase
    .from("pesquisa_culturas_nomes")
    .select("cultura_id,nome,principal,regiao")
    .eq("idioma", "pt")
    .range(0, 9999);

  if (error) throw error;

  const correspondencias = (nomes ?? [])
    .filter((item) => {
      const nome = normalizarTexto(item.nome)
        .replace(/[^\p{L}\p{N}]+/gu, " ");
      return nome.length >= 2 && texto.includes(` ${nome} `);
    })
    .sort((a, b) => {
      if (a.principal !== b.principal) {
        return Number(b.principal) - Number(a.principal);
      }
      if (a.regiao === "Angola" && b.regiao !== "Angola") return -1;
      if (b.regiao === "Angola" && a.regiao !== "Angola") return 1;
      return b.nome.length - a.nome.length;
    });

  if (!correspondencias.length) return null;

  const ids = [...new Set(correspondencias.map((item) => item.cultura_id))];

  const { data: culturas, error: erroCulturas } = await supabase
    .from("pesquisa_culturas")
    .select("id,nome_cientifico")
    .eq("estado", "publicado")
    .in("id", ids);

  if (erroCulturas) throw erroCulturas;

  const cultura = culturas?.find((item) =>
    correspondencias.some((nome) => nome.cultura_id === item.id)
  );

  if (!cultura) return null;

  const nomeComum = correspondencias.find(
    (item) => item.cultura_id === cultura.id
  )?.nome ?? cultura.nome_cientifico;

  return {
    id: cultura.id,
    nome_cientifico: cultura.nome_cientifico,
    nome_comum: nomeComum,
  };
}
export async function listarConhecimentoCulturaAgroIA(
  culturaId: string,
  limite = 200,
): Promise<EvidenciaAgroIA[]> {
  if (!culturaId) return [];

  const supabase = obterSupabaseAdmin();
  const resultados: EvidenciaAgroIA[] = [];
  const quantidade = Math.max(1, Math.min(limite, 500));

  for (let inicio = 0; inicio < quantidade; inicio += 100) {
    const fim = Math.min(inicio + 99, quantidade - 1);

    const { data, error } = await supabase
      .from("pesquisa_culturas_conteudos")
      .select("cultura_id,categoria,titulo,conteudo,fonte_id,ano_publicacao")
      .eq("estado", "publicado")
      .eq("cultura_id", culturaId)
      .range(inicio, fim);

    if (error) throw error;

    resultados.push(
      ...(data ?? []).map((item) => ({
        ...item,
        nome_cientifico: "",
      }))
    );

    if (!data || data.length < fim - inicio + 1) break;
  }

  return resultados;
}
export async function pesquisarConhecimentoAgroIA(
  termo: string,
  culturaId: string,
  limite = 8,
): Promise<EvidenciaAgroIA[]> {
  const consulta = termo.trim().replace(/\s+/g, " ").slice(0, 160);

  if (consulta.length < 2 || !culturaId) return [];

  const supabase = obterSupabaseAdmin();
  const padrao = `%${consulta}%`;
  const quantidade = Math.max(1, Math.min(limite, 20));

  const [titulos, conteudos] = await Promise.all([
    supabase
      .from("pesquisa_culturas_conteudos")
      .select(
        "cultura_id,categoria,titulo,conteudo,fonte_id,ano_publicacao",
      )
      .eq("estado", "publicado")
      .eq("cultura_id", culturaId)
      .ilike("titulo", padrao)
      .limit(quantidade),

    supabase
      .from("pesquisa_culturas_conteudos")
      .select(
        "cultura_id,categoria,titulo,conteudo,fonte_id,ano_publicacao",
      )
      .eq("estado", "publicado")
      .eq("cultura_id", culturaId)
      .ilike("conteudo", padrao)
      .limit(quantidade),
  ]);

  if (titulos.error) throw titulos.error;
  if (conteudos.error) throw conteudos.error;

  const resultados = [
    ...(titulos.data ?? []),
    ...(conteudos.data ?? []),
  ];

  const unicos = new Map<string, EvidenciaAgroIA>();

  for (const item of resultados) {
    const chave = `${item.cultura_id}:${item.titulo}`;

    if (!unicos.has(chave)) {
      unicos.set(chave, {
        cultura_id: item.cultura_id,
        nome_cientifico: "",
        categoria: item.categoria,
        titulo: item.titulo,
        conteudo: item.conteudo,
        fonte_id: item.fonte_id,
        ano_publicacao: item.ano_publicacao,
      });
    }
  }

  return [...unicos.values()].slice(0, quantidade);
}

export async function listarCulturasAgroIA(): Promise<CulturaAgroIA[]> {
  const supabase = obterSupabaseAdmin();

  const culturas: Array<{ id: string; nome_cientifico: string }> = [];
  const nomes: Array<{
    cultura_id: string;
    nome: string;
    principal: boolean;
    regiao: string | null;
  }> = [];

  for (let inicio = 0; ; inicio += 1000) {
    const { data, error } = await supabase
      .from("pesquisa_culturas")
      .select("id,nome_cientifico")
      .eq("estado", "publicado")
      .order("nome_cientifico")
      .range(inicio, inicio + 999);

    if (error) throw error;
    culturas.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }

  for (let inicio = 0; ; inicio += 1000) {
    const { data, error } = await supabase
      .from("pesquisa_culturas_nomes")
      .select("cultura_id,nome,principal,regiao")
      .eq("idioma", "pt")
      .range(inicio, inicio + 999);

    if (error) throw error;
    nomes.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }

  return culturas.map((cultura) => {
    const nomesDaCultura = nomes.filter(
      (item) => item.cultura_id === cultura.id
    );

    const nomePreferido =
      nomesDaCultura.find(
        (item) => item.principal && item.regiao === "Angola"
      ) ??
      nomesDaCultura.find((item) => item.principal) ??
      nomesDaCultura[0];

    return {
      id: cultura.id,
      nome_cientifico: cultura.nome_cientifico,
      nome_comum: nomePreferido?.nome ?? cultura.nome_cientifico,
    };
  });
}

function textoRegisto(registo: Record<string, unknown>): string {
  const campos = Object.entries(registo)
    .filter(([chave, valor]) =>
      /nome|titulo|descricao|resumo|conteudo|valor|unidade|periodo|data|provincia|municipio|cultura|campanha|categoria|escala|natureza|fonte/i.test(chave)
      && valor !== null
      && typeof valor !== "object"
    )
    .map(([chave, valor]) => `${chave}: ${String(valor)}`)
    .join("\n");

  return campos.slice(0, 3500);
}

function pontuarRegisto(texto: string, termos: string[]): number {
  const base = normalizarTexto(texto);
  return termos.reduce((total, termo) =>
    total + (base.includes(termo) ? (termo.length >= 6 ? 3 : 1) : 0), 0
  );
}

export async function pesquisarConhecimentoTransversalAgroIA(
  pergunta: string,
): Promise<EvidenciaAgroIA[]> {
  const supabase = obterSupabaseAdmin();

  const termos = [...new Set(
    normalizarTexto(pergunta)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((termo) => termo.length >= 4)
  )].slice(0, 7);

  if (!termos.length) return [];

  const evidencias: EvidenciaAgroIA[] = [];
  
  // Catálogo institucional dos módulos públicos da AGROINOVA ANGOLA.
  const perguntaModulos = normalizarTexto(pergunta);

  const modulosAgroINOVA = [
    "Agricultura — /agricultura",
    "AgroAcademia — /agroacademia",
    "AGROIA — /agroia",
    "Biblioteca — /biblioteca",
    "Clima — /clima",
    "Dados — /dados",
    "Directório — /directorio",
    "Florestas — /florestas",
    "Floricultura — /floricultura",
    "Investigação — /investigacao",
    "Mapa — /mapa",
    "Mercado — /mercado",
    "Notícias — /noticias",
    "Pecuária — /pecuaria",
    "Pesca — /pesca",
    "Províncias — /provincias",
    "Solos — /solos",
    "Tecnologias — /tecnologias",
  ];

  const nomesModulos = [
    "agricultura", "agroacademia", "agroia", "biblioteca",
    "clima", "dados", "directorio", "florestas", "floricultura",
    "investigacao", "mapa", "mercado", "noticias", "pecuaria",
    "pesca", "provincias", "solos", "tecnologias",
  ];

  const perguntaSobreModulos =
    /modulos?|areas da plataforma|seccoes|funcionalidades|servicos da plataforma|o que tem a plataforma/.test(perguntaModulos) ||
    nomesModulos.some((nome) => perguntaModulos.includes(nome));

  if (perguntaSobreModulos) {
    evidencias.push({
      cultura_id: "",
      nome_cientifico: "",
      categoria: "Estrutura institucional",
      titulo: "Módulos públicos da AGROINOVA ANGOLA",
      conteudo: [
        "A AGROINOVA ANGOLA possui os seguintes módulos públicos:",
        ...modulosAgroINOVA,
        "Os nomes correspondem às áreas identificadas na aplicação. As funcionalidades detalhadas devem ser confirmadas no conteúdo de cada módulo.",
      ].join("\n"),
      fonte_id: null,
      ano_publicacao: 2026,
      origem: "Estrutura do código da plataforma AGROINOVA ANGOLA",
    });
  }


  // Notícias: apenas publicações aprovadas.
  const filtroNoticias = termos
    .map((termo) =>
      `titulo.ilike.%${termo}%,resumo.ilike.%${termo}%,conteudo.ilike.%${termo}%`
    )
    .join(",");

  const { data: noticias, error: erroNoticias } = await supabase
    .from("agroinova_noticias")
    .select("id,titulo,resumo,conteudo,categoria,fonte,fonte_url,autor,publicada_em")
    .eq("estado", "publicada")
    .or(filtroNoticias)
    .order("publicada_em", { ascending: false })
    .limit(12);

  if (erroNoticias) throw erroNoticias;

  for (const noticia of noticias ?? []) {
    evidencias.push({
      cultura_id: "",
      nome_cientifico: "",
      categoria: noticia.categoria ?? "Notícias",
      titulo: noticia.titulo,
      conteudo: [
        noticia.resumo,
        noticia.conteudo,
        noticia.fonte ? `Fonte: ${noticia.fonte}` : "",
        noticia.autor ? `Autor: ${noticia.autor}` : "",
        noticia.publicada_em ? `Publicada em: ${noticia.publicada_em}` : "",
        noticia.fonte_url ? `Endereço da fonte: ${noticia.fonte_url}` : "",
      ].filter(Boolean).join("\n\n").slice(0, 5000),
      fonte_id: null,
      ano_publicacao: noticia.publicada_em
        ? new Date(noticia.publicada_em).getFullYear()
        : null,
      origem: "Notícias publicadas da AGROINOVA",
    });
  }

  // Indicadores e observações: somente registos publicados.
  const [resultadoIndicadores, resultadoObservacoes] = await Promise.all([
    supabase
      .from("agro_indicadores")
      .select("*")
      .eq("estado", "publicado")
      .limit(150),

    supabase
      .from("agro_observacoes")
      .select("*")
      .eq("estado", "publicado")
      .order("periodo_fim", { ascending: false, nullsFirst: false })
      .limit(300),
  ]);

  if (resultadoIndicadores.error) throw resultadoIndicadores.error;
  if (resultadoObservacoes.error) throw resultadoObservacoes.error;

  const indicadores = resultadoIndicadores.data ?? [];
  const nomesIndicadores = new Map<string, string>();

  for (const indicador of indicadores) {
    nomesIndicadores.set(
      String(indicador.id),
      String(indicador.nome ?? indicador.titulo ?? "Indicador agropecuário")
    );
  }

  const registos = [
    ...indicadores.map((item) => ({
      tipo: "Indicador publicado",
      dados: item as Record<string, unknown>,
    })),
    ...(resultadoObservacoes.data ?? []).map((item) => ({
      tipo: "Observação estatística publicada",
      dados: item as Record<string, unknown>,
    })),
  ];

  for (const registo of registos) {
    const dados = registo.dados;
    const indicadorId = String(dados.indicador_id ?? "");
    const nomeIndicador = nomesIndicadores.get(indicadorId) ?? "";

    const conteudo = [
      nomeIndicador,
      textoRegisto(dados),
    ].filter(Boolean).join("\n");

    const pontos = pontuarRegisto(conteudo, termos);
    if (pontos < 1) continue;

    evidencias.push({
      cultura_id: "",
      nome_cientifico: "",
      categoria: registo.tipo,
      titulo: nomeIndicador || registo.tipo,
      conteudo,
      fonte_id: null,
      ano_publicacao: null,
      origem: "Base de dados agropecuários da AGROINOVA",
    });
  }

  // Créditos institucionais existentes no rodapé da plataforma.
  const perguntaNormalizada = normalizarTexto(pergunta);
  if (
    /quem (desenvolveu|programou|criou|fez)|desenvolvedor|programador|autor da plataforma|criador da plataforma/.test(perguntaNormalizada)
  ) {
    evidencias.push({
      cultura_id: "",
      nome_cientifico: "",
      categoria: "Identidade institucional",
      titulo: "Créditos institucionais da AGROINOVA ANGOLA",
      conteudo: "O rodapé institucional da plataforma identifica Cardoso Lemos como CEO e Desenvolvedor. Também identifica Daniel Chicuamanga como Desenvolvedor / Cyber Segurança. Estes são os créditos apresentados no rodapé; não permitem afirmar que uma única pessoa executou todo o desenvolvimento.",
      fonte_id: null,
      ano_publicacao: null,
      origem: "Rodapé institucional da plataforma",
    });
  }

  return evidencias
    .sort((a, b) =>
      pontuarRegisto(b.titulo + " " + b.conteudo, termos) -
      pontuarRegisto(a.titulo + " " + a.conteudo, termos)
    )
    .slice(0, 18);
}