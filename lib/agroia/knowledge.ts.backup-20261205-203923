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