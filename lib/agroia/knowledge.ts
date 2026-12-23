import "server-only";

import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export type CulturaAgroIA = {
  id: string;
  nome_cientifico: string;
  nome_comum: string;
  genero?: string | null;
  especie?: string | null;
};

export type FonteBibliograficaAgroIA = {
  id: string;
  titulo: string;
  instituicao: string | null;
  autor: string | null;
  ano: number | null;
  tipo: string | null;
  url: string | null;
  referencia_bibliografica: string | null;
};
export type ReferenciaCulturaAgroIA = {
  cultura_id: string;
  citacao: string;
  fonte_id: string;
  fonte: FonteBibliograficaAgroIA | null;
};
export type EvidenciaAgroIA = {
  cultura_id: string;
  nome_cientifico: string;
  categoria: string | null;
  titulo: string;
  conteudo: string;
  fonte_id: string | null;
  ano_publicacao: number | null;
  fonte?: FonteBibliograficaAgroIA | null;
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


export async function listarReferenciasCulturaAgroIA(
  culturaId: string,
): Promise<ReferenciaCulturaAgroIA[]> {
  if (!culturaId) return [];

  const supabase = obterSupabaseAdmin();

  const { data: referencias, error: erroReferencias } = await supabase
    .from("pesquisa_culturas_referencias")
    .select("cultura_id,citacao,fonte_id")
    .eq("cultura_id", culturaId);

  if (erroReferencias) throw erroReferencias;
  if (!referencias?.length) return [];

  const idsFontes = Array.from(
    new Set(
      referencias
        .map((item) => item.fonte_id)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    )
  );

  if (!idsFontes.length) return [];

  const { data: fontes, error: erroFontes } = await supabase
    .from("pesquisa_culturas_fontes")
    .select("id,titulo,instituicao,autor,ano,tipo,url,referencia_bibliografica")
    .in("id", idsFontes);

  if (erroFontes) throw erroFontes;

  const fontesPorId = new Map<string, FonteBibliograficaAgroIA>();

  for (const fonte of fontes ?? []) {
    fontesPorId.set(fonte.id, fonte);
  }

  return referencias.flatMap((item) => {
    if (!item.fonte_id) return [];

    return [{
      cultura_id: item.cultura_id,
      citacao: item.citacao,
      fonte_id: item.fonte_id,
      fonte: fontesPorId.get(item.fonte_id) ?? null,
    }];
  });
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
  limite?: number,
): Promise<EvidenciaAgroIA[]> {
  if (!culturaId) return [];

  const supabase = obterSupabaseAdmin();
  const resultados: EvidenciaAgroIA[] = [];
  const tamanhoPagina = 100;

  const quantidade = limite === undefined
    ? null
    : Math.max(1, Math.min(limite, 500));

  for (
    let inicio = 0;
    quantidade === null || inicio < quantidade;
    inicio += tamanhoPagina
  ) {
    const fim = quantidade === null
      ? inicio + tamanhoPagina - 1
      : Math.min(inicio + tamanhoPagina - 1, quantidade - 1);

    const { data, error } = await supabase
      .from("pesquisa_culturas_conteudos")
      .select("cultura_id,categoria,titulo,conteudo,fonte_id,ano_publicacao,fonte:pesquisa_culturas_fontes!pesquisa_culturas_conteudos_fonte_id_fkey(id,titulo,instituicao,autor,ano,tipo,url,referencia_bibliografica)")
      .eq("estado", "publicado")
      .eq("cultura_id", culturaId)
      .order("titulo", { ascending: true })
      .range(inicio, fim);

    if (error) throw error;

    const pagina = data ?? [];

    resultados.push(
      ...pagina.map((item) => ({
        ...item,
        fonte: item.fonte?.[0] ?? null,
        nome_cientifico: "",
      }))
    );

    if (pagina.length < fim - inicio + 1) break;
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
        "cultura_id,categoria,titulo,conteudo,fonte_id,ano_publicacao,fonte:pesquisa_culturas_fontes!pesquisa_culturas_conteudos_fonte_id_fkey(id,titulo,instituicao,autor,ano,tipo,url,referencia_bibliografica)",
      )
      .eq("estado", "publicado")
      .eq("cultura_id", culturaId)
      .ilike("titulo", padrao)
      .limit(quantidade),

    supabase
      .from("pesquisa_culturas_conteudos")
      .select(
        "cultura_id,categoria,titulo,conteudo,fonte_id,ano_publicacao,fonte:pesquisa_culturas_fontes!pesquisa_culturas_conteudos_fonte_id_fkey(id,titulo,instituicao,autor,ano,tipo,url,referencia_bibliografica)",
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
        fonte: item.fonte?.[0] ?? null,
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
  
  // CatÃ¡logo institucional dos mÃ³dulos pÃºblicos da AGROINOVA ANGOLA.
  const perguntaModulos = normalizarTexto(pergunta);

  const modulosAgroINOVA = [
    "Agricultura â€” /agricultura",
    "AgroAcademia â€” /agroacademia",
    "AGROIA â€” /agroia",
    "Biblioteca â€” /biblioteca",
    "Clima â€” /clima",
    "Dados â€” /dados",
    "DirectÃ³rio â€” /directorio",
    "Florestas â€” /florestas",
    "Floricultura â€” /floricultura",
    "InvestigaÃ§Ã£o â€” /investigacao",
    "Mapa â€” /mapa",
    "Mercado â€” /mercado",
    "NotÃ­cias â€” /noticias",
    "PecuÃ¡ria â€” /pecuaria",
    "Pesca â€” /pesca",
    "ProvÃ­ncias â€” /provincias",
    "Solos â€” /solos",
    "Tecnologias â€” /tecnologias",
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
      titulo: "MÃ³dulos pÃºblicos da AGROINOVA ANGOLA",
      conteudo: [
        "A AGROINOVA ANGOLA possui os seguintes mÃ³dulos pÃºblicos:",
        ...modulosAgroINOVA,
        "Os nomes correspondem Ã s Ã¡reas identificadas na aplicaÃ§Ã£o. As funcionalidades detalhadas devem ser confirmadas no conteÃºdo de cada mÃ³dulo.",
      ].join("\n"),
      fonte_id: null,
      ano_publicacao: 2026,
      origem: "Estrutura do cÃ³digo da plataforma AGROINOVA ANGOLA",
    });
  }


  // NotÃ­cias: apenas publicaÃ§Ãµes aprovadas.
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
      categoria: noticia.categoria ?? "NotÃ­cias",
      titulo: noticia.titulo,
      conteudo: [
        noticia.resumo,
        noticia.conteudo,
        noticia.fonte ? `Fonte: ${noticia.fonte}` : "",
        noticia.autor ? `Autor: ${noticia.autor}` : "",
        noticia.publicada_em ? `Publicada em: ${noticia.publicada_em}` : "",
        noticia.fonte_url ? `EndereÃ§o da fonte: ${noticia.fonte_url}` : "",
      ].filter(Boolean).join("\n\n").slice(0, 5000),
      fonte_id: null,
      ano_publicacao: noticia.publicada_em
        ? new Date(noticia.publicada_em).getFullYear()
        : null,
      origem: "NotÃ­cias publicadas da AGROINOVA",
    });
  }

  // Indicadores e observaÃ§Ãµes: somente registos publicados.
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
      String(indicador.nome ?? indicador.titulo ?? "Indicador agropecuÃ¡rio")
    );
  }

  const registos = [
    ...indicadores.map((item) => ({
      tipo: "Indicador publicado",
      dados: item as Record<string, unknown>,
    })),
    ...(resultadoObservacoes.data ?? []).map((item) => ({
      tipo: "ObservaÃ§Ã£o estatÃ­stica publicada",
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
      origem: "Base de dados agropecuÃ¡rios da AGROINOVA",
    });
  }

  // CrÃ©ditos institucionais existentes no rodapÃ© da plataforma.
  const perguntaNormalizada = normalizarTexto(pergunta);
  if (
    /quem (desenvolveu|programou|criou|fez)|desenvolvedor|programador|autor da plataforma|criador da plataforma/.test(perguntaNormalizada)
  ) {
    evidencias.push({
      cultura_id: "",
      nome_cientifico: "",
      categoria: "Identidade institucional",
      titulo: "CrÃ©ditos institucionais da AGROINOVA ANGOLA",
      conteudo: "O rodapÃ© institucional da plataforma identifica Cardoso Lemos como CEO e Desenvolvedor. TambÃ©m identifica Daniel Chicuamanga como Desenvolvedor / Cyber SeguranÃ§a. Estes sÃ£o os crÃ©ditos apresentados no rodapÃ©; nÃ£o permitem afirmar que uma Ãºnica pessoa executou todo o desenvolvimento.",
      fonte_id: null,
      ano_publicacao: null,
      origem: "RodapÃ© institucional da plataforma",
    });
  }

  return evidencias
    .sort((a, b) =>
      pontuarRegisto(b.titulo + " " + b.conteudo, termos) -
      pontuarRegisto(a.titulo + " " + a.conteudo, termos)
    )
    .slice(0, 18);
}

// ============================================================
// RESOLUÃ‡ÃƒO GLOBAL DE MÃšLTIPLAS CULTURAS E REFERÃŠNCIAS
// ============================================================

export async function resolverCulturasAgroIA(
  nome: string
): Promise<CulturaAgroIA[]> {
  const supabase = obterSupabaseAdmin();
  const consulta = normalizarTexto(nome);

  if (!consulta || consulta.length < 2) return [];

  const { data: nomes, error: erroNomes } = await supabase
    .from("pesquisa_culturas_nomes")
    .select("cultura_id,nome,principal,regiao,idioma,nome_normalizado")
    .eq("nome_normalizado", consulta)
    .eq("idioma", "pt")
    .order("principal", { ascending: false });

  if (erroNomes || !nomes?.length) {
    return resolverCulturasNaDescricaoAgroIA(nome);
  }

  const ids = [...new Set(nomes.map((item) => item.cultura_id))];

  const { data: culturas, error: erroCulturas } = await supabase
    .from("pesquisa_culturas")
    .select("id,nome_cientifico")
    .eq("estado", "publicado")
    .in("id", ids);

  if (erroCulturas || !culturas?.length) return [];

  const resultado: CulturaAgroIA[] = [];

  for (const cultura of culturas) {
    const correspondencias = nomes
      .filter((item) => item.cultura_id === cultura.id)
      .sort((a, b) => {
        const principal = Number(Boolean(b.principal)) - Number(Boolean(a.principal));
        if (principal !== 0) return principal;

        const angola = Number(
          String(b.regiao ?? "").toLocaleLowerCase("pt").includes("angola")
        ) - Number(
          String(a.regiao ?? "").toLocaleLowerCase("pt").includes("angola")
        );

        return angola;
      });

    resultado.push({
      id: cultura.id,
      nome_cientifico: cultura.nome_cientifico,
      nome_comum: correspondencias[0]?.nome ?? cultura.nome_cientifico,
    });
  }

  return resultado;
}

export async function resolverCulturasNaDescricaoAgroIA(
  descricao: string
): Promise<CulturaAgroIA[]> {
  const supabase = obterSupabaseAdmin();

  const normalizarTaxonomico = (valor: string): string =>
    normalizarTexto(valor)
      .replace(/\u00d7/g, " ")
      .replace(/(^|\s)x(?=\s)/g, " ")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

  const texto = normalizarTaxonomico(descricao);

  if (!texto || texto.length < 3) return [];

  const corresponde = (nomeOriginal: string): boolean => {
    const nome = normalizarTaxonomico(nomeOriginal);

    if (nome.length < 3) return false;

    const nomeSeguro = nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const expressao = new RegExp(
      "(^|[^\\p{L}\\p{N}])" +
        nomeSeguro +
        "($|[^\\p{L}\\p{N}])",
      "u"
    );

    return expressao.test(texto);
  };

  // ----------------------------------------------------------
  // A. Procurar nomes comuns registados
  // ----------------------------------------------------------

  const todosNomes: Array<{
    cultura_id: string;
    nome: string;
    principal: boolean | null;
    regiao: string | null;
    idioma: string | null;
    nome_normalizado: string | null;
  }> = [];

  for (let inicio = 0; inicio < 100000; inicio += 1000) {
    const { data, error } = await supabase
      .from("pesquisa_culturas_nomes")
      .select("cultura_id,nome,principal,regiao,idioma,nome_normalizado")
      .eq("idioma", "pt")
      .range(inicio, inicio + 999);

    if (error) {
      throw new Error(
        "Erro ao consultar nomes das culturas: " + error.message
      );
    }

    if (!data?.length) break;

    todosNomes.push(...data);

    if (data.length < 1000) break;
  }

  const correspondenciasNomes = todosNomes
    .filter((item) => corresponde(item.nome_normalizado || item.nome))
    .sort((a, b) => {
      const tamanho =
        normalizarTaxonomico(b.nome).length -
        normalizarTaxonomico(a.nome).length;

      if (tamanho !== 0) return tamanho;

      return (
        Number(Boolean(b.principal)) -
        Number(Boolean(a.principal))
      );
    });

  // ----------------------------------------------------------
  // B. Consultar directamente o catalogo cientifico
  // ----------------------------------------------------------

  const todasCulturas: Array<{
    id: string;
    nome_cientifico: string;
    genero: string | null;
    especie: string | null;
  }> = [];

  for (let inicio = 0; inicio < 100000; inicio += 1000) {
    const { data, error } = await supabase
      .from("pesquisa_culturas")
      .select("id,nome_cientifico,genero,especie")
      .eq("estado", "publicado")
      .range(inicio, inicio + 999);

    if (error) {
      throw new Error(
        "Erro ao consultar catálogo científico: " + error.message
      );
    }

    if (!data?.length) break;

    todasCulturas.push(...data);

    if (data.length < 1000) break;
  }

  // ----------------------------------------------------------
  // C. Combinar correspondencias comuns e cientificas
  // ----------------------------------------------------------

  const nomesPorCultura = new Map<
    string,
    {
      nome: string;
      tamanho: number;
      principal: boolean;
    }
  >();

  for (const item of correspondenciasNomes) {
    const nome = item.nome;
    const tamanho = normalizarTaxonomico(
      item.nome_normalizado || nome
    ).length;

    const atual = nomesPorCultura.get(item.cultura_id);

    if (
      !atual ||
      tamanho > atual.tamanho ||
      (tamanho === atual.tamanho &&
        Boolean(item.principal) &&
        !atual.principal)
    ) {
      nomesPorCultura.set(item.cultura_id, {
        nome,
        tamanho,
        principal: Boolean(item.principal),
      });
    }
  }

  const correspondenciasCientificas = new Set<string>();

  for (const cultura of todasCulturas) {
    const nomeCientifico = cultura.nome_cientifico || "";

    const nomeGeneroEspecie = [
      cultura.genero,
      cultura.especie,
    ]
      .filter(Boolean)
      .join(" ");

    if (
      (nomeCientifico && corresponde(nomeCientifico)) ||
      (nomeGeneroEspecie && corresponde(nomeGeneroEspecie))
    ) {
      correspondenciasCientificas.add(cultura.id);
    }
  }

  // ----------------------------------------------------------
  // D. Construir resultado sem duplicar culturas
  // ----------------------------------------------------------

  const idsCorrespondentes = new Set<string>([
    ...nomesPorCultura.keys(),
    ...correspondenciasCientificas,
  ]);

  if (idsCorrespondentes.size === 0) return [];

  const resultados = todasCulturas
    .filter((cultura) => idsCorrespondentes.has(cultura.id))
    .map((cultura) => ({
      id: cultura.id,
      nome_cientifico: cultura.nome_cientifico,
      nome_comum:
        nomesPorCultura.get(cultura.id)?.nome ??
        cultura.nome_cientifico,
      genero: cultura.genero ?? null,
      especie: cultura.especie ?? null,
    }))
    .sort((a, b) => {
      const nomeA = nomesPorCultura.get(a.id);
      const nomeB = nomesPorCultura.get(b.id);

      if (nomeA && !nomeB) return -1;
      if (!nomeA && nomeB) return 1;

      return (
        (nomeB?.tamanho ?? 0) -
        (nomeA?.tamanho ?? 0)
      );
    });

  return resultados;
}

export async function expandirCulturasPorGeneroAgroIA(
  culturasIniciais: CulturaAgroIA[],
  descricao: string = ""
): Promise<CulturaAgroIA[]> {
  const supabase = obterSupabaseAdmin();

  const idsIniciais = [
    ...new Set(culturasIniciais.map((item) => item.id).filter(Boolean)),
  ];

  const catalogo: Array<{
    id: string;
    nome_cientifico: string;
    genero: string | null;
    especie: string | null;
  }> = [];

  for (let inicio = 0; ; inicio += 1000) {
    const { data, error } = await supabase
      .from("pesquisa_culturas")
      .select("id,nome_cientifico,genero,especie")
      .eq("estado", "publicado")
      .order("nome_cientifico")
      .range(inicio, inicio + 999);

    if (error) throw error;

    catalogo.push(...(data ?? []));

    if (!data || data.length < 1000) break;
  }

  const texto = normalizarTexto(descricao);

  const generosMencionados = new Set<string>();

  for (const cultura of catalogo) {
    const genero = cultura.genero?.trim();

    if (!genero) continue;

    const generoNormalizado = normalizarTexto(genero);
    const generoSeguro = generoNormalizado.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const expressao = new RegExp(
      "(^|[^\\p{L}\\p{N}])" +
        generoSeguro +
        "($|[^\\p{L}\\p{N}])",
      "u"
    );

    if (texto && expressao.test(texto)) {
      generosMencionados.add(genero);
    }
  }

  const sementes: typeof catalogo = [];

  if (idsIniciais.length > 0) {
    const { data, error } = await supabase
      .from("pesquisa_culturas")
      .select("id,nome_cientifico,genero,especie")
      .eq("estado", "publicado")
      .in("id", idsIniciais);

    if (error) throw error;

    sementes.push(...(data ?? []));
  }

  const generos = new Set<string>([
    ...generosMencionados,
    ...sementes
      .map((item) => item.genero?.trim())
      .filter((genero): genero is string => Boolean(genero)),
  ]);

  const mapaCulturas = new Map<
    string,
    (typeof catalogo)[number]
  >();

  for (const item of sementes) {
    mapaCulturas.set(item.id, item);
  }

  for (const item of catalogo) {
    if (item.genero && generos.has(item.genero.trim())) {
      mapaCulturas.set(item.id, item);
    }
  }

  const todasCulturas = [...mapaCulturas.values()];

  if (!todasCulturas.length) return [];

  const ids = todasCulturas.map((item) => item.id);

  const { data: nomes, error: erroNomes } = await supabase
    .from("pesquisa_culturas_nomes")
    .select("cultura_id,nome,principal,regiao")
    .eq("idioma", "pt")
    .in("cultura_id", ids);

  if (erroNomes) throw erroNomes;

  const resultado: CulturaAgroIA[] = todasCulturas.map((cultura) => {
    const correspondencias = (nomes ?? [])
      .filter((item) => item.cultura_id === cultura.id)
      .sort((a, b) => {
        const principal =
          Number(Boolean(b.principal)) - Number(Boolean(a.principal));

        if (principal !== 0) return principal;

        return Number(
          String(b.regiao ?? "").toLocaleLowerCase("pt").includes("angola")
        ) - Number(
          String(a.regiao ?? "").toLocaleLowerCase("pt").includes("angola")
        );
      });

    return {
      id: cultura.id,
      nome_cientifico: cultura.nome_cientifico,
      nome_comum: correspondencias[0]?.nome ?? cultura.nome_cientifico,
      genero: cultura.genero ?? null,
      especie: cultura.especie ?? null,
    };
  });

  return resultado.sort((a, b) => {
    const comparacaoGenero = (a.genero ?? "").localeCompare(b.genero ?? "");

    if (comparacaoGenero !== 0) return comparacaoGenero;

    return a.nome_cientifico.localeCompare(b.nome_cientifico);
  });
}
export async function listarReferenciasCulturasAgroIA(
  culturaIds: string[]
): Promise<ReferenciaCulturaAgroIA[]> {
  const supabase = obterSupabaseAdmin();
  const idsCulturas = [...new Set(culturaIds.filter(Boolean))];

  if (!idsCulturas.length) return [];

  const { data: referencias, error: erroReferencias } = await supabase
    .from("pesquisa_culturas_referencias")
    .select("cultura_id,citacao,fonte_id")
    .in("cultura_id", idsCulturas);

  if (erroReferencias || !referencias?.length) return [];

  const idsFontes = [
    ...new Set(referencias.map((item) => item.fonte_id).filter(Boolean)),
  ];

  if (!idsFontes.length) return [];

  const { data: fontes, error: erroFontes } = await supabase
    .from("pesquisa_culturas_fontes")
    .select("id,titulo,instituicao,autor,ano,tipo,url,referencia_bibliografica")
    .in("id", idsFontes);

  if (erroFontes) return [];

  const mapaFontes = new Map(
    (fontes ?? []).map((fonte) => [fonte.id, fonte])
  );

  return referencias.map((referencia) => ({
    cultura_id: referencia.cultura_id,
    citacao: referencia.citacao,
    fonte_id: referencia.fonte_id,
    fonte: mapaFontes.get(referencia.fonte_id) ?? null,
  }));
}
