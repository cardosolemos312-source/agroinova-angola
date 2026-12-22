import { NextResponse } from "next/server";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const TABELAS_CIENTIFICAS = [
  {
    tabela: "pesquisa_culturas_ecologia",
    campos: [
      "descricao_ecologica", "tipo_solo", "textura_solo", "drenagem",
      "necessidades_hidricas", "tolerancia_seca", "tolerancia_geada",
      "exigencias_luminosidade",
    ],
    titulo: "Informação ecológica",
    categoria: "Ecologia",
  },
  {
    tabela: "pesquisa_culturas_maneio",
    campos: [
      "preparacao_terreno", "seleccao_sementes", "tratamento_sementes",
      "propagacao", "metodo_plantio", "epoca_plantio",
      "fertilizacao_organica", "fertilizacao_mineral",
      "irrigacao", "controlo_infestantes", "rotacao_culturas",
      "recomendacoes_tecnicas", "calendario_agricola",
    ],
    titulo: "Informação técnica de maneio",
    categoria: "Maneio agrícola",
  },
  {
    tabela: "pesquisa_culturas_fitossanidade",
    campos: [
      "tipo_problema", "nome_problema", "nome_cientifico",
      "agente_causal", "descricao", "sintomas",
      "condicoes_favoraveis", "distribuicao_geografica",
      "prevencao", "controlo_cultural", "controlo_biologico",
      "controlo_genetico", "controlo_quimico", "maneio_integrado",
    ],
    titulo: "Informação fitossanitária",
    categoria: "Pragas e doenças",
  },
  {
    tabela: "pesquisa_culturas_colheita",
    campos: [
      "indicadores_maturacao", "tempo_ate_maturacao", "epoca_colheita",
      "metodos_colheita", "secagem", "conservacao",
      "armazenamento", "embalagem", "transporte",
      "perdas_pos_colheita", "transformacao",
    ],
    titulo: "Informação de colheita e pós-colheita",
    categoria: "Colheita",
  },
  {
    tabela: "pesquisa_culturas_composicao",
    campos: [
      "parte_analisada", "estado_produto", "metodo_analise",
      "compostos_bioactivos", "factores_antinutricionais",
      "propriedades_funcionais", "utilizacoes_alimentares",
      "utilizacoes_industriais",
    ],
    titulo: "Composição e utilização",
    categoria: "Composição nutricional",
  },
];


async function pesquisarPecuaria(supabase: any, termo: string) {
  const padrao = `%${termo}%`;

  const [especiesDiretas, nomes, capitulos, racas, imagens, referencias, fontes] =
    await Promise.all([
      supabase
        .from("pesquisa_especies_pecuarias")
        .select("id,nome_cientifico,nome_principal,categoria,grupo_pecuario,descricao,estado")
        .eq("estado", "publicado")
        .or(
          `nome_cientifico.ilike.${padrao},nome_principal.ilike.${padrao},categoria.ilike.${padrao},grupo_pecuario.ilike.${padrao},descricao.ilike.${padrao}`
        )
        .limit(20),

      supabase
        .from("pesquisa_especies_pecuarias_nomes")
        .select("especie_id,nome")
        .ilike("nome", padrao)
        .limit(30),

      supabase
        .from("pesquisa_especies_pecuarias_conteudos")
        .select("especie_id,titulo,categoria,conteudo,estado")
        .eq("estado", "publicado")
        .or(
          `titulo.ilike.${padrao},categoria.ilike.${padrao},conteudo.ilike.${padrao}`
        )
        .limit(30),

      supabase
        .from("pesquisa_racas_pecuarias")
        .select("especie_id,nome,nome_cientifico,origem,aptidao_produtiva,descricao,estado")
        .eq("estado", "publicado")
        .or(
          `nome.ilike.${padrao},nome_cientifico.ilike.${padrao},origem.ilike.${padrao},aptidao_produtiva.ilike.${padrao},descricao.ilike.${padrao}`
        )
        .limit(30),

      supabase
        .from("pesquisa_especies_pecuarias_imagens")
        .select("especie_id,titulo,descricao,texto_alternativo,estado")
        .eq("estado", "publicado")
        .or(
          `titulo.ilike.${padrao},descricao.ilike.${padrao},texto_alternativo.ilike.${padrao}`
        )
        .limit(20),

      supabase
        .from("pesquisa_especies_pecuarias_referencias")
        .select("especie_id,fonte_id,citacao")
        .ilike("citacao", padrao)
        .limit(30),

      supabase
        .from("pesquisa_especies_pecuarias_fontes")
        .select("id,titulo,instituicao,autor,referencia_bibliografica")
        .or(
          `titulo.ilike.${padrao},instituicao.ilike.${padrao},autor.ilike.${padrao},referencia_bibliografica.ilike.${padrao}`
        )
        .limit(20),
    ]);

  const consultas = [
    ["espécies", especiesDiretas.error],
    ["nomes", nomes.error],
    ["conteúdos", capitulos.error],
    ["raças", racas.error],
    ["imagens", imagens.error],
    ["referências", referencias.error],
    ["fontes", fontes.error],
  ];

  for (const [nome, erro] of consultas) {
    if (erro) {
      console.error(`Erro na pesquisa pecuária (${nome}):`, erro);
    }
  }

  const ids = new Set<string>();

  for (const registo of especiesDiretas.data || []) {
    if (registo.id) ids.add(registo.id);
  }

  for (const conjunto of [
    nomes.data,
    capitulos.data,
    racas.data,
    imagens.data,
    referencias.data,
  ]) {
    for (const registo of conjunto || []) {
      if (registo.especie_id) ids.add(registo.especie_id);
    }
  }

  const idsFontes = (fontes.data || [])
    .map((fonte: any) => fonte.id)
    .filter(Boolean);

  if (idsFontes.length > 0) {
    const { data: referenciasFontes, error } = await supabase
      .from("pesquisa_especies_pecuarias_referencias")
      .select("especie_id,fonte_id,citacao")
      .in("fonte_id", idsFontes)
      .limit(50);

    if (error) {
      console.error("Erro ao relacionar fontes pecuárias:", error);
    }

    for (const referencia of referenciasFontes || []) {
      if (referencia.especie_id) ids.add(referencia.especie_id);
    }
  }

  if (ids.size === 0) return [];

  const { data: especies, error: erroEspecies } = await supabase
    .from("pesquisa_especies_pecuarias")
    .select("id,nome_cientifico,nome_principal,categoria,grupo_pecuario,descricao,estado")
    .in("id", [...ids])
    .eq("estado", "publicado");

  if (erroEspecies) {
    console.error("Erro ao obter espécies pecuárias:", erroEspecies);
    return [];
  }

  const mapa = new Map<string, any>();

  for (const especie of especies || []) {
    mapa.set(especie.id, especie);
  }

  const resultados: {
    titulo: string;
    descricao: string;
    href: string;
    categoria: string;
  }[] = [];

  const adicionar = (
    especieId: string,
    titulo: string,
    categoria: string,
    detalhe = ""
  ) => {
    const especie = mapa.get(especieId);
    if (!especie) return;

    resultados.push({
      titulo: titulo || especie.nome_principal || especie.nome_cientifico,
      descricao: [
        especie.nome_cientifico,
        especie.grupo_pecuario,
        detalhe,
      ].filter(Boolean).join(" · "),
      href: `/pecuaria/especies/${especie.id}`,
      categoria,
    });
  };

  for (const especie of especiesDiretas.data || []) {
    adicionar(
      especie.id,
      especie.nome_principal || especie.nome_cientifico,
      "Espécie pecuária",
      especie.categoria || especie.descricao || ""
    );
  }

  for (const item of nomes.data || []) {
    adicionar(item.especie_id, item.nome, "Nome comum ou regional");
  }

  for (const item of capitulos.data || []) {
    adicionar(item.especie_id, item.titulo, item.categoria || "Conteúdo científico");
  }

  for (const item of racas.data || []) {
    adicionar(
      item.especie_id,
      item.nome,
      "Raça ou tipo pecuário",
      item.aptidao_produtiva || item.origem || ""
    );
  }

  for (const item of imagens.data || []) {
    adicionar(item.especie_id, item.titulo, "Imagem e documentação");
  }

  for (const item of referencias.data || []) {
    adicionar(item.especie_id, item.citacao, "Referência científica");
  }

  if (idsFontes.length > 0) {
    const { data: referenciasFontes } = await supabase
      .from("pesquisa_especies_pecuarias_referencias")
      .select("especie_id,fonte_id,citacao")
      .in("fonte_id", idsFontes)
      .limit(50);

    for (const referencia of referenciasFontes || []) {
      const fonte = (fontes.data || []).find(
        (item: any) => item.id === referencia.fonte_id
      );

      adicionar(
        referencia.especie_id,
        fonte?.titulo || referencia.citacao || "Fonte científica",
        "Fonte científica",
        fonte?.instituicao || fonte?.autor || ""
      );
    }
  }

  const unicos = new Map<string, typeof resultados[number]>();

  for (const item of resultados) {
    const chave = `${item.href}|${item.titulo}|${item.categoria}`;
    if (!unicos.has(chave)) unicos.set(chave, item);
  }

  return [...unicos.values()].slice(0, 60);
}
export async function GET(request: Request) {
  const termo = new URL(request.url).searchParams.get("termo")?.trim() || "";

  if (termo.length < 2) {
    return NextResponse.json({ resultados: [] });
  }

  if (termo.length > 100) {
    return NextResponse.json(
      { erro: "Termo demasiado longo." },
      { status: 400 }
    );
  }

  try {
    const supabase = obterSupabaseAdmin();
    const termoSeguro = termo.replace(/[,%()]/g, " ").trim();
    const padrao = `%${termoSeguro}%`;

    const { data: catalogo, error: erroCatalogo } = await supabase.rpc(
      "pesquisar_culturas_mundial",
      {
        p_termo: termo,
        p_limite: 10,
      }
    );

    if (erroCatalogo) {
      console.error("Erro na pesquisa mundial:", erroCatalogo);
    }

    const resultadosCatalogo = (catalogo || []).map((item: {
      cultura_id?: string;
      nome_cientifico?: string;
      nome_encontrado?: string;
      correspondencia?: string;
      categoria?: string;
      familia_botanica?: string;
      descricao?: string;
    }) => ({
      titulo: item.nome_encontrado || item.nome_cientifico || "",
      descricao: [
        item.nome_cientifico ? `Nome científico: ${item.nome_cientifico}` : "",
        item.familia_botanica ? `Família: ${item.familia_botanica}` : "",
        item.correspondencia ? `Correspondência: ${item.correspondencia}` : "",
        item.descricao || "",
      ].filter(Boolean).join(" · "),
      href: item.cultura_id
        ? `/agricultura/culturas/${item.cultura_id}`
        : "/agricultura",
      categoria: item.categoria || "Cultura mundial",
    })).filter((item: { titulo: string }) => item.titulo);

    // Pesquisa dos capítulos científicos.
    const { data: capitulos, error: erroCapitulos } = await supabase
      .from("pesquisa_culturas_conteudos")
      .select("id,cultura_id,categoria,titulo,conteudo,estado")
      .or(
        `titulo.ilike.${padrao},conteudo.ilike.${padrao},categoria.ilike.${padrao}`
      )
      .neq("estado", "rejeitado")
      .limit(30);

    if (erroCapitulos) {
      console.error("Erro nos conteúdos científicos:", erroCapitulos);
    }

    // Pesquisa nas tabelas técnicas especializadas.
    const pesquisasTecnicas = await Promise.all(
      TABELAS_CIENTIFICAS.map(async (config) => {
        const condicoes = config.campos
          .map((campo) => `${campo}.ilike.${padrao}`)
          .join(",");

        const { data, error } = await supabase
          .from(config.tabela)
          .select("*")
          .or(condicoes)
          .neq("estado", "rejeitado")
          .limit(15);

        if (error) {
          console.error(`Erro na pesquisa ${config.tabela}:`, error);
          return [];
        }

        return (data || []).map((registo: Record<string, unknown>) => {
          const camposEncontrados = config.campos
            .map((campo) => registo[campo])
            .filter((valor) => typeof valor === "string" && valor.trim());

          return {
            id: registo.id,
            cultura_id: registo.cultura_id,
            titulo: config.titulo,
            descricao: camposEncontrados.slice(0, 3).join(" · "),
            categoria: config.categoria,
            estado: registo.estado,
          };
        });
      })
    );

    const resultadosTecnicos = pesquisasTecnicas.flat();

    // Identifica a cultura associada a cada conteúdo científico.
    const idsCulturas = [
      ...(capitulos || []).map((item: { cultura_id: string }) => item.cultura_id),
      ...resultadosTecnicos.map((item) => item.cultura_id as string),
    ].filter(Boolean);

    const idsUnicos = [...new Set(idsCulturas)];

    const { data: culturas } = idsUnicos.length
      ? await supabase
          .from("pesquisa_culturas")
          .select("id,nome_cientifico,categoria")
          .in("id", idsUnicos)
      : { data: [] };

    const mapaCulturas = new Map(
      (culturas || []).map((cultura: {
        id: string;
        nome_cientifico: string;
        categoria: string;
      }) => [cultura.id, cultura])
    );

    const resultadosCapitulos = (capitulos || []).map((item: {
      id: string;
      cultura_id: string;
      categoria: string;
      titulo: string;
      conteudo: string;
      estado: string;
    }) => {
      const cultura = mapaCulturas.get(item.cultura_id);

      return {
        titulo: item.titulo,
        descricao: [
          cultura?.nome_cientifico || "",
          item.categoria || "Conteúdo científico",
          item.estado === "em_revisao"
            ? "Conteúdo científico em revisão"
            : item.estado,
        ].filter(Boolean).join(" · "),
        href: `/agricultura/culturas/${item.cultura_id}`,
        categoria: "Monografia científica",
      };
    });

    const resultadosTecnicosFormatados = resultadosTecnicos.map((item) => {
      const cultura = mapaCulturas.get(item.cultura_id as string);

      return {
        titulo: item.titulo,
        descricao: [
          cultura?.nome_cientifico || "",
          item.descricao,
          item.estado === "em_revisao"
            ? "Conteúdo científico em revisão"
            : item.estado,
        ].filter(Boolean).join(" · "),
        href: `/agricultura/culturas/${item.cultura_id}`,
        categoria: item.categoria,
      };
    });

    const resultadosPecuaria = await pesquisarPecuaria(
      supabase,
      termoSeguro
    );

    const resultados = [
      ...resultadosCatalogo,
      ...resultadosCapitulos,
      ...resultadosTecnicosFormatados,
      ...resultadosPecuaria,
    ];


    return NextResponse.json({
      resultados: resultados.filter(
        (item) => item.titulo && item.descricao
      ),
    });
  } catch (erro) {
    console.error("Pesquisa mundial:", erro);
    return NextResponse.json(
      { erro: "Serviço de pesquisa indisponível." },
      { status: 500 }
    );
  }
}
