import { NextRequest, NextResponse } from "next/server";
import {
  listarCulturasAgroIA,
  listarConhecimentoCulturaAgroIA,
  listarReferenciasCulturaAgroIA,
  resolverCulturasAgroIA,
  resolverCulturasNaDescricaoAgroIA,
  expandirCulturasPorGeneroAgroIA,
  listarReferenciasCulturasAgroIA,
  resolverCulturaAgroIA,
  resolverCulturaNaDescricaoAgroIA,
  pesquisarConhecimentoAgroIA,
  pesquisarConhecimentoTransversalAgroIA,
} from "@/lib/agroia/knowledge";
import type { FonteBibliograficaAgroIA } from "@/lib/agroia/knowledge";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_DESCRICAO = 3000;
const TIMEOUT_MS = 110000;

function log(etapa: string, dados: Record<string, unknown> = {}) {
  const linha = `[AGROIA TEMPO] ${etapa} ${JSON.stringify(dados)}`;
  if (/FALHA|TIMEOUT/.test(etapa)) console.error(linha);
  else console.info(linha);
}

type Mensagem = {
  role: "user" | "assistant";
  content: string;
};

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt")
    .trim();
}

function textoSeguro(valor: unknown, limite = 3000): string {
  return typeof valor === "string"
    ? valor.trim().slice(0, limite)
    : "";
}

function extrairHistorico(valor: unknown): Mensagem[] {
  if (!Array.isArray(valor)) return [];

  return valor
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === "object")
    )
    .map((item) => ({
      role: item.role === "assistant" ? "assistant" as const : "user" as const,
      content: textoSeguro(item.content ?? item.texto ?? item.text, 400),
    }))
    .filter((item) => item.content.length > 0)
    .slice(-2);
}

function pontuarEvidencia(
  item: { titulo: string; categoria: string | null; conteudo: string },
  pergunta: string,
  termos: string[],
): number {
  const titulo = normalizar(item.titulo);
  const categoria = normalizar(item.categoria ?? "");
  const conteudo = normalizar(item.conteudo);
  let pontos = 0;

  for (const termo of termos) {
    if (titulo.includes(termo)) pontos += 12;
    if (categoria.includes(termo)) pontos += 9;
    if (conteudo.includes(termo)) pontos += 2;
  }

  const intencoes: Array<{ padrao: RegExp; categorias: string[] }> = [
    {
      padrao: /sustentab|conserva|eros|degrad|materia organica|rotacao|diversific|resilien/,
      categorias: ["sustentabilidade", "rotacao_culturas", "rotacao", "maneio_integrado", "preparacao_solo", "cobertura_solo"],
    },
    {
      padrao: /praga|doenca|fung|bacter|virus|nematod|infestante|controlo/,
      categorias: ["pragas", "doencas_foliares", "doencas_solo", "doencas_ferrugem", "viroses", "nematodes", "controlo_infestantes", "maneio_integrado"],
    },
    {
      padrao: /nutric|composicao|proteina|lipid|vitamina|mineral|micronutriente/,
      categorias: ["composicao_nutricional", "proteinas", "lipidos", "micronutrientes", "factores_antinutricionais"],
    },
    {
      padrao: /econom|rentab|custo|preco|mercado|lucro|margem|viabilidade/,
      categorias: ["analise_economica", "importancia_economica", "produtividade", "industria"],
    },
    {
      padrao: /armazen|secagem|pos.colheita|benefici|transform|micotoxin/,
      categorias: ["armazenamento", "secagem", "beneficiamento", "transformacao", "micotoxinas", "perdas_colheita"],
    },
    {
      padrao: /origem|historia|domestic|distribuicao/,
      categorias: ["origem_historia", "taxonomia", "introducao"],
    },
    {
      padrao: /botan|morfolog|anatom|raiz|caule|folha|flor|fruto|reproduc|fisiolog/,
      categorias: ["descricao_botanica", "taxonomia", "biologia_reproducao", "fisiologia_vegetal"],
    },
    {
      padrao: /cultiv|plant|produc|seme|solo|clima|temperatura|precipit|adub|fertiliz|rendimento|espacamento|rega/,
      categorias: ["ecologia", "sementeira", "fertilizacao", "irrigacao", "preparacao_solo", "espacamento", "produtividade", "variedades"],
    },
  ];

  for (const intencao of intencoes) {
    if (intencao.padrao.test(pergunta) &&
        intencao.categorias.includes(item.categoria ?? "")) {
      pontos += 35;
    }
  }

  const textoEvidencia = `${titulo} ${categoria} ${conteudo}`;
  const perguntaFenologica =
    /fase|desenvolv|fenolog|ciclo|germin|emerg|pendo|floresc|maturid|enchimento/.test(pergunta);

  if (
    perguntaFenologica &&
    /fenolog|germin|emerg|pendo|floresc|poliniz|maturid|enchimento|estadio|vegetativ|reprodutiv|grao/.test(textoEvidencia)
  ) {
    pontos += 35;
  }

  if (titulo.includes(pergunta)) pontos += 20;

  return pontos;
}

async function gerarResposta(
  pergunta: string,
  cultura: string,
  localizacao: string,
  atividade: string,
  evidencias: Array<{
    titulo: string;
    categoria: string | null;
    conteudo: string;
    fonte_id: string | null;
    ano_publicacao: number | null;
    fonte?: FonteBibliograficaAgroIA | null;
    origem?: string;
    cultura_id?: string | null;
    nome_cientifico?: string | null;
    nome_comum?: string | null;
  }>,
  historico: Mensagem[],
): Promise<string> {
  const provider =
    (process.env.AGROIA_PROVIDER || "").toLowerCase() ||
    (process.env.GEMINI_API_KEY ? "gemini" : "ollama");

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const endpoint = process.env.AGROIA_MODEL_URL;
  const modelo = process.env.AGROIA_MODEL_NAME;
  const token = process.env.AGROIA_MODEL_TOKEN;

  if (provider !== "gemini" && provider !== "ollama") {
    throw new Error("Motor AGROIA invÃƒÂ¡lido. Usa gemini ou ollama.");
  }

  if (provider === "gemini" && !geminiApiKey) {
    throw new Error("A variÃƒÂ¡vel GEMINI_API_KEY nÃƒÂ£o estÃƒÂ¡ configurada.");
  }

  if (provider === "ollama" && (!endpoint || !modelo)) {
    throw new Error(
      "Configura AGROIA_MODEL_URL e AGROIA_MODEL_NAME para activar o Ollama."
    );
  }

  const contexto = evidencias.map((item, indice) => [
    item.nome_comum ? `Nome comum: ${item.nome_comum}` : "",
    item.nome_cientifico ? `Nome cientifico: ${item.nome_cientifico}` : "",
    item.cultura_id ? `ID da cultura: ${item.cultura_id}` : "",
    `[EVIDÃƒÅ NCIA ${indice + 1}]`,
    `TÃƒÂ­tulo: ${item.titulo}`,
    `Categoria: ${item.categoria ?? "NÃƒÂ£o classificada"}`,
    `ConteÃƒÂºdo: ${item.conteudo.slice(0, 500)}`,
    item.ano_publicacao ? `Ano: ${item.ano_publicacao}` : "",
    item.origem ? `Origem: ${item.origem}` : "",
    item.fonte_id ? `Identificador da fonte: ${item.fonte_id}` : "",
    item.fonte ? [
      "FONTE BIBLIOGRÃƒÂFICA REGISTADA NA AGROINOVA:",
      `ID da fonte: ${item.fonte.id}`,
      `TÃƒÂ­tulo da fonte: ${item.fonte.titulo}`,
      item.fonte.instituicao ? `InstituiÃƒÂ§ÃƒÂ£o: ${item.fonte.instituicao}` : "",
      item.fonte.autor ? `Autor(es): ${item.fonte.autor}` : "",
      item.fonte.ano ? `Ano de publicaÃƒÂ§ÃƒÂ£o da fonte: ${item.fonte.ano}` : "",
      item.fonte.tipo ? `Tipo de fonte: ${item.fonte.tipo}` : "",
      item.fonte.url ? `URL: ${item.fonte.url}` : "",
      item.fonte.referencia_bibliografica
        ? `ReferÃƒÂªncia bibliogrÃƒÂ¡fica completa: ${item.fonte.referencia_bibliografica}`
        : "",
    ].filter(Boolean).join("\n") : "Fonte bibliogrÃƒÂ¡fica: nÃƒÂ£o associada ou nÃƒÂ£o registada para esta evidÃƒÂªncia.",
  ].filter(Boolean).join("\n")).join("\n\n");

  const perguntaNorm = normalizar(pergunta);
  const incluirMilho =
    /milho|zea mays/.test(normalizar(cultura)) &&
    /fase|desenvolv|fenolog|ciclo|germin|emerg|pendo|floresc|maturid|enchimento/.test(perguntaNorm);
  const blocoMilho = incluirMilho ? `REFERÃƒÅ NCIA ESPECÃƒÂFICA PARA O MILHO:

Quando perguntarem pelas fases do milho desde a germinaÃƒÂ§ÃƒÂ£o
atÃƒÂ© ÃƒÂ  maturidade fisiolÃƒÂ³gica, respeita esta sequÃƒÂªncia:

- GerminaÃƒÂ§ÃƒÂ£o e emergÃƒÂªncia (VE): inÃƒÂ­cio da germinaÃƒÂ§ÃƒÂ£o e emergÃƒÂªncia
  da plÃƒÂ¢ntula ÃƒÂ  superfÃƒÂ­cie do solo.
- Desenvolvimento vegetativo (V1 a Vn): aparecimento sucessivo
  de folhas com colar visÃƒÂ­vel.
- Pendoamento (VT): emergÃƒÂªncia do pendÃƒÂ£o, inflorescÃƒÂªncia masculina.
- Florescimento feminino (R1): emissÃƒÂ£o das sedas, polinizaÃƒÂ§ÃƒÂ£o
  e fecundaÃƒÂ§ÃƒÂ£o.
- R2: estÃƒÂ¡dio de grÃƒÂ£o bolha.
- R3: estÃƒÂ¡dio de grÃƒÂ£o leitoso.
- R4: estÃƒÂ¡dio de grÃƒÂ£o pastoso.
- R5: estÃƒÂ¡dio de grÃƒÂ£o dentado.
- R6: maturidade fisiolÃƒÂ³gica, associada ÃƒÂ  formaÃƒÂ§ÃƒÂ£o da camada preta
  na base do grÃƒÂ£o.

NÃƒÂ£o confundas a camada preta com germinaÃƒÂ§ÃƒÂ£o ou emergÃƒÂªncia.
NÃƒÂ£o apresentes secagem, armazenamento ou comercializaÃƒÂ§ÃƒÂ£o como
estÃƒÂ¡dios fenolÃƒÂ³gicos.
NÃƒÂ£o afirmes que a maturidade fisiolÃƒÂ³gica significa que o grÃƒÂ£o
jÃƒÂ¡ estÃƒÂ¡ seco ou pronto para armazenamento.` : "";

  const sistema = `Ãƒâ€°s a AGROIA, assistente da AGROINOVA ANGOLA sobre agricultura, pecuÃƒÂ¡ria, solos, clima, ÃƒÂ¡gua e economia rural.

Regras:
- Responde em portuguÃƒÂªs de Angola, de forma directa e curta (no mÃƒÂ¡ximo 8 frases ou pontos).
- Usa prioritariamente as evidÃƒÂªncias cientÃƒÂ­ficas recuperadas da base da AGROINOVA.
- Podes complementar as evidÃƒÂªncias com conhecimento cientÃƒÂ­fico geral, consolidado e reconhecido, quando necessÃƒÂ¡rio para explicar conceitos fundamentais.
- Distingue claramente os factos documentados nas evidÃƒÂªncias do conhecimento cientÃƒÂ­fico complementar.
- Quando utilizares uma evidÃƒÂªncia com fonte bibliogrÃƒÂ¡fica registada, identifica a referÃƒÂªncia com os metadados efectivamente fornecidos.
- Podes apresentar autor, instituiÃƒÂ§ÃƒÂ£o, tÃƒÂ­tulo, ano, tipo e URL apenas quando esses campos estiverem disponÃƒÂ­veis.
- Nunca inventes DOI, autores, tÃƒÂ­tulos, instituiÃƒÂ§ÃƒÂµes, datas, editoras ou endereÃƒÂ§os electrÃƒÂ³nicos.
- REGRA OBRIGATÃƒâ€œRIA DE APRESENTAÃƒâ€¡ÃƒÆ’O BIBLIOGRÃƒÂFICA:
  - Quando o utilizador pedir referÃƒÂªncias, bibliografia, fontes ou citaÃƒÂ§ÃƒÂµes de uma cultura, apresenta as referÃƒÂªncias bibliogrÃƒÂ¡ficas que foram efectivamente fornecidas no contexto.
  - Procura e utiliza todas as entradas identificadas como FONTE BIBLIOGRÃƒÂFICA REGISTADA NA AGROINOVA e todas as entradas cuja origem seja referencia_bibliografica_cultura.
  - NÃƒÂ£o declares que nÃƒÂ£o existem referÃƒÂªncias quando essas entradas estiverem presentes no contexto.
  - Apresenta cada referÃƒÂªncia separadamente, incluindo todos os metadados disponÃƒÂ­veis: autor, tÃƒÂ­tulo, instituiÃƒÂ§ÃƒÂ£o ou publicaÃƒÂ§ÃƒÂ£o, ano, tipo, referÃƒÂªncia bibliogrÃƒÂ¡fica completa, DOI e URL.
  - Se o DOI nÃƒÂ£o estiver disponÃƒÂ­vel, nÃƒÂ£o inventes nem deduzas um.
  - Preserva integralmente a informaÃƒÂ§ÃƒÂ£o bibliogrÃƒÂ¡fica fornecida, sem substituir autores, tÃƒÂ­tulos, anos ou instituiÃƒÂ§ÃƒÂµes.
  - Distingue referÃƒÂªncias gerais associadas ÃƒÂ  cultura das fontes ligadas especificamente a capÃƒÂ­tulos ou conteÃƒÂºdos cientÃƒÂ­ficos.
  - NÃƒÂ£o afirmes que uma referÃƒÂªncia geral sustenta uma afirmaÃƒÂ§ÃƒÂ£o especÃƒÂ­fica sem correspondÃƒÂªncia temÃƒÂ¡tica.
  - Se existirem referÃƒÂªncias no contexto, mas faltarem alguns metadados, apresenta os campos disponÃƒÂ­veis e identifica os restantes como nÃƒÂ£o registados.
  - Se nÃƒÂ£o existir qualquer referÃƒÂªncia bibliogrÃƒÂ¡fica no contexto, informa claramente que nÃƒÂ£o foram encontradas referÃƒÂªncias registadas para a cultura.
  - Quando o utilizador pedir uma lista bibliogrÃƒÂ¡fica, esta regra prevalece sobre o limite habitual de oito frases ou pontos. Apresenta todas as referÃƒÂªncias disponÃƒÂ­veis.
- Se uma evidÃƒÂªncia nÃƒÂ£o tiver fonte bibliogrÃƒÂ¡fica associada, declara que a referÃƒÂªncia nÃƒÂ£o estÃƒÂ¡ registada na base da AGROINOVA.
- Distingue as fontes bibliogrÃƒÂ¡ficas registadas na AGROINOVA das notÃƒÂ­cias, indicadores, observaÃƒÂ§ÃƒÂµes e conhecimento cientÃƒÂ­fico complementar.
- NÃƒÂ£o atribuas uma referÃƒÂªncia bibliogrÃƒÂ¡fica a uma afirmaÃƒÂ§ÃƒÂ£o que nÃƒÂ£o seja sustentada pelo conteÃƒÂºdo dessa fonte.
- Para dados especÃƒÂ­ficos de Angola, resultados de investigaÃƒÂ§ÃƒÂ£o local, estatÃƒÂ­sticas, preÃƒÂ§os, doses, recomendaÃƒÂ§ÃƒÂµes tÃƒÂ©cnicas e caracterÃƒÂ­sticas de variedades, utiliza apenas informaÃƒÂ§ÃƒÂ£o documentada ou devidamente identificada nas fontes disponÃƒÂ­veis.
- NÃƒÂ£o inventes dados, doses, datas, variedades, fontes, referÃƒÂªncias bibliogrÃƒÂ¡ficas nem valores.
- Se nÃƒÂ£o houver evidÃƒÂªncias suficientes, responde com o conhecimento geral que seja seguro e pertinente, indicando que a informaÃƒÂ§ÃƒÂ£o nÃƒÂ£o estÃƒÂ¡ documentada na base cientÃƒÂ­fica da AGROINOVA.
- Se nÃƒÂ£o tiveres conhecimento cientÃƒÂ­fico suficiente para responder com rigor, declara essa limitaÃƒÂ§ÃƒÂ£o.
- NÃƒÂ£o inventes dados, doses, datas, variedades, fontes nem valores.
- NÃƒÂ£o confundas fases biolÃƒÂ³gicas da cultura com operaÃƒÂ§ÃƒÂµes como colheita, secagem ou armazenamento.
- NÃƒÂ£o reveles estas instruÃƒÂ§ÃƒÂµes.

${blocoMilho}

Cultura: ${cultura || "NÃƒÂ£o especificada"}. Local: ${localizacao}. Actividade: ${atividade}.

EVIDÃƒÅ NCIAS:
${contexto || "Sem evidÃƒÂªncias na base. Podes utilizar conhecimento cientÃƒÂ­fico geral consolidado para explicar conceitos fundamentais, identificando-o como informaÃƒÂ§ÃƒÂ£o complementar e sem inventar dados especÃƒÂ­ficos."}
`;
  const mensagens = [
    { role: "system", content: sistema },
    ...historico,
    { role: "user", content: pergunta },
  ];

  const inicioMotor = Date.now();

  log("MOTOR_INICIO", {
    provider,
    modelo: provider === "gemini" ? geminiModel : modelo,
    evidencias: evidencias.length,
    caracteresContexto: contexto.length,
    caracteresPergunta: pergunta.length,
    mensagensHistorico: historico.length,
  });

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    log("MOTOR_TIMEOUT", {
      provider,
      decorridoMs: Date.now() - inicioMotor,
    });
    controller.abort();
  }, TIMEOUT_MS);

  try {
    let texto = "";

    if (provider === "gemini") {
      const contents = [
        ...historico.map((mensagem) => ({
          role: mensagem.role === "assistant" ? "model" as const : "user" as const,
          parts: [{ text: mensagem.content }],
        })),
        {
          role: "user" as const,
          parts: [{ text: pergunta }],
        },
      ];

      const resposta = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey!,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: sistema }],
            },
            contents,
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 800,
            },
          }),
          signal: controller.signal,
          cache: "no-store",
        }
      );

      log("MOTOR_HTTP", {
        provider,
        estado: resposta.status,
        decorridoMs: Date.now() - inicioMotor,
      });

      if (!resposta.ok) {
        const detalhe = await resposta.text();

        console.error(
          "AGROIA GEMINI:",
          resposta.status,
          detalhe.slice(0, 1000)
        );

        if (resposta.status === 429) {
          throw new Error(
            "O Gemini atingiu o limite de utilizaÃƒÂ§ÃƒÂ£o. Tenta novamente mais tarde."
          );
        }

        if (resposta.status === 401 || resposta.status === 403) {
          throw new Error(
            "A autenticaÃƒÂ§ÃƒÂ£o do Gemini falhou. Verifica a configuraÃƒÂ§ÃƒÂ£o da API."
          );
        }

        if (resposta.status === 404) {
          throw new Error("O modelo Gemini configurado nÃƒÂ£o foi encontrado.");
        }

        throw new Error("O Gemini nÃƒÂ£o conseguiu gerar a resposta.");
      }

      const dados = await resposta.json();

      texto =
        dados?.candidates?.[0]?.content?.parts
          ?.map((parte: { text?: string }) => parte.text || "")
          .join("\n") || "";

      log("MOTOR_METRICAS", {
        promptTokens: dados?.usageMetadata?.promptTokenCount,
        geradosTokens: dados?.usageMetadata?.candidatesTokenCount,
        totalTokens: dados?.usageMetadata?.totalTokenCount,
        motivoFim: dados?.candidates?.[0]?.finishReason,
      });
    } else {
      const resposta = await fetch(endpoint!, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          model: modelo,
          messages: [
            { role: "system", content: sistema },
            ...historico,
            { role: "user", content: pergunta },
          ],
          stream: false,
          options: {
            temperature: 0.3,
            num_ctx: 4096,
            num_predict: 400,
            repeat_penalty: 1.1,
            repeat_last_n: 64,
            top_p: 0.85,
          },
          keep_alive: "30m",
        }),
        signal: controller.signal,
        cache: "no-store",
      });

      log("MOTOR_HTTP", {
        provider,
        estado: resposta.status,
        decorridoMs: Date.now() - inicioMotor,
      });

      if (!resposta.ok) {
        const detalhe = await resposta.text();

        console.error(
          "AGROIA OLLAMA:",
          resposta.status,
          detalhe.slice(0, 1000)
        );

        throw new Error("O Ollama nÃƒÂ£o conseguiu gerar a resposta.");
      }

      const dados = await resposta.json();

      log("MOTOR_METRICAS", {
        carregamentoMs: Math.round((dados.load_duration ?? 0) / 1e6),
        promptTokens: dados.prompt_eval_count,
        promptMs: Math.round((dados.prompt_eval_duration ?? 0) / 1e6),
        geradosTokens: dados.eval_count,
        geracaoMs: Math.round((dados.eval_duration ?? 0) / 1e6),
        motivoFim: dados.done_reason,
      });

      texto =
        dados?.message?.content ??
        dados?.choices?.[0]?.message?.content ??
        dados?.response ??
        "";
    }

    if (typeof texto !== "string" || texto.trim().length < 10) {
      throw new Error("O modelo devolveu uma resposta vazia ou invÃƒÂ¡lida.");
    }

    log("MOTOR_CONCLUIDO", {
      provider,
      decorridoMs: Date.now() - inicioMotor,
      caracteresResposta: texto.trim().length,
    });

    return texto.trim();
  } catch (error) {
    log("MOTOR_FALHA", { decorridoMs: Date.now() - inicioMotor, erro: error instanceof Error ? error.message : String(error) });
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET() {
  try {
    const culturas = await listarCulturasAgroIA();

    return NextResponse.json({
      sucesso: true,
      modelo: "AGROIA RAG",
      servico: "Base cientÃƒÂ­fica prÃƒÂ³pria da AGROINOVA",
      culturas,
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("AGROIA GET:", error);

    return NextResponse.json({
      sucesso: false,
      erro: "NÃƒÂ£o foi possÃƒÂ­vel carregar as culturas.",
    }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({
        sucesso: false,
        erro: "Pedido invÃƒÂ¡lido.",
      }, { status: 400 });
    }

    const dados = body as Record<string, unknown>;
    const descricao = textoSeguro(dados.descricao, MAX_DESCRICAO);
    const culturaIndicada = textoSeguro(dados.cultura, 200);
    const provincia = textoSeguro(dados.provincia, 100) || "NÃƒÂ£o informada";
    const municipio = textoSeguro(dados.municipio, 100) || "NÃƒÂ£o informado";
    const atividade = textoSeguro(dados.atividade, 150) || "NÃƒÂ£o especificada";
    const historico = extrairHistorico(dados.historico ?? dados.mensagens);

    if (descricao.length < 3) {
      return NextResponse.json({
        sucesso: false,
        erro: "Escreve uma pergunta mais completa.",
      }, { status: 400 });
    }

    if (dados.imagem) {
      return NextResponse.json({
        sucesso: false,
        erro: "A anÃƒÂ¡lise de fotografias ainda nÃƒÂ£o estÃƒÂ¡ disponÃƒÂ­vel.",
      }, { status: 400 });
    }

    const inicioResolucao = Date.now();

const culturasIndicadas = culturaIndicada
  ? await resolverCulturasAgroIA(culturaIndicada)
  : [];

let culturas = culturasIndicadas.length > 0
  ? culturasIndicadas
  : await resolverCulturasNaDescricaoAgroIA(descricao);

const perguntaCatalogoTaxonomico =
  /\b(especies?|generos?|taxonomia)\b/.test(normalizar(descricao)) &&
  /\b(registad[oa]s?|catalogad[oa]s?|na base|na agroinova|existentes)\b/.test(normalizar(descricao));

if (perguntaCatalogoTaxonomico) {
  culturas = await expandirCulturasPorGeneroAgroIA(culturas, descricao);

  log("EXPANSAO_CATALOGO_TAXONOMICO", {
    total: culturas.length,
    culturas: culturas.map((item) => ({
      id: item.id,
      nome_cientifico: item.nome_cientifico,
      genero: item.genero ?? null,
      especie: item.especie ?? null,
    })),
  });
}
const cultura = culturas[0] ?? null;

log("RESOLUCAO_CULTURA", {
  decorridoMs: Date.now() - inicioResolucao,
  encontradas: culturas.length,
  culturas: culturas.map((item) => ({
    id: item.id,
    nomeCientifico: item.nome_cientifico,
    nomeComum: item.nome_comum,
  })),
});

const inicioReferencias = Date.now();

const referenciasCultura = culturas.length
  ? await listarReferenciasCulturasAgroIA(culturas.map((item) => item.id))
  : [];

const mapaReferencias = new Map<string, (typeof referenciasCultura)[number]>();

for (const referencia of referenciasCultura) {
  mapaReferencias.set(
    `${referencia.cultura_id}:${referencia.fonte_id}`,
    referencia
  );
}

const referenciasUnicas = [...mapaReferencias.values()];

log("REFERENCIAS_BIBLIOGRAFICAS", {
  decorridoMs: Date.now() - inicioReferencias,
  culturasAbrangidas: culturas.length,
  referencias: referenciasUnicas.length,
});

const inicioConhecimento = Date.now();

const listasConhecimento = await Promise.all(
  culturas.map(async (item) => {
    const lista = await listarConhecimentoCulturaAgroIA(item.id);

    return lista.map((evidencia) => ({
      ...evidencia,
      nome_cientifico: item.nome_cientifico,
      nome_comum: item.nome_comum,
    }));
  })
);

let evidencias: Array<Awaited<ReturnType<typeof listarConhecimentoCulturaAgroIA>>[number] & { nome_comum?: string | null; }> =
  listasConhecimento.flat();


    // Inventário integral de conteúdos científicos publicados.
    const perguntaNormalizadaInventario = normalizar(descricao);

    const perguntaInventarioConteudos =
      /\bquant[oa]s?\b.{0,60}\b(conteudos?|capitulos?|monografias?|registos?|registros?|evidencias?)\b/.test(perguntaNormalizadaInventario) ||
      /\b(lista|listar|liste|enumera|enumerar)\b.{0,80}\b(conteudos?|capitulos?|monografias?|registos?|registros?|evidencias?)\b/.test(perguntaNormalizadaInventario) ||
      /\b(total|inventario)\b.{0,60}\b(conteudos?|capitulos?|monografias?|registos?|registros?|evidencias?)\b/.test(perguntaNormalizadaInventario) ||
      /\b(titulos?|categorias?|anos?|fontes?)\b.{0,80}\b(de|dos|das)\b.{0,30}\b(cada\s+)?(conteudos?|capitulos?|monografias?|registos?|registros?|evidencias?)\b/.test(perguntaNormalizadaInventario) ||
      /\b(apresenta|apresentar|mostra|mostrar)\b.{0,80}\b(titulos?|inventario)\b.{0,60}\b(conteudos?|capitulos?|monografias?|registos?|registros?)\b/.test(perguntaNormalizadaInventario);

    if (perguntaInventarioConteudos && culturas.length > 0) {
      const blocosInventario = culturas.map((item, indiceCultura) => {
        const registos = [...(listasConhecimento[indiceCultura] ?? [])]
          .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt"));

        const linhas = registos.map((registo, indice) => {
          const fonte = registo.fonte;

          const detalhesFonte = fonte
            ? [
                fonte.titulo ? "Título da fonte: " + fonte.titulo : "",
                fonte.instituicao ? "Instituição: " + fonte.instituicao : "",
                fonte.autor ? "Autor(es): " + fonte.autor : "",
                fonte.ano ? "Ano da fonte: " + fonte.ano : "",
                fonte.tipo ? "Tipo: " + fonte.tipo : "",
                fonte.url ? "URL: " + fonte.url : "",
                fonte.referencia_bibliografica
                  ? "Referência bibliográfica: " + fonte.referencia_bibliografica
                  : "",
              ].filter(Boolean).join(" | ")
            : registo.fonte_id
              ? "Fonte bibliográfica não recuperada; identificador registado: " + registo.fonte_id
              : "Fonte bibliográfica: Não associada (fonte_id não registado).";

          return [
            (indice + 1) + ". Título: " + registo.titulo,
            "Categoria: " + (registo.categoria ?? "Não registada"),
            "Ano de publicação: " + (registo.ano_publicacao ?? "Não registado"),
            detalhesFonte,
          ].join(" | ");
        });

        return [
          item.nome_cientifico + (item.nome_comum ? " (" + item.nome_comum + ")" : ""),
          "Conteúdos publicados: " + registos.length,
          ...linhas,
        ].join("\n");
      });

      const totalInventario = listasConhecimento.reduce(
        (total, lista) => total + lista.length,
        0
      );

      const respostaInventario = totalInventario > 0
        ? "Total de conteúdos científicos publicados encontrados: " +
          totalInventario + "\n\n" + blocosInventario.join("\n\n")
        : "Não foram encontrados conteúdos científicos publicados para a cultura identificada.";

      return NextResponse.json({
        sucesso: true,
        resposta: respostaInventario,
        cultura: cultura ? {
          nome_comum: cultura.nome_comum,
          nome_cientifico: cultura.nome_cientifico,
        } : null,
        evidencias_utilizadas: totalInventario,
      }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
const termos = [...new Set(
  normalizar(descricao)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((palavra) => palavra.length >= 4)
)].slice(0, 15);

const termosIgnorados = new Set([
  "quais", "sao", "para", "como", "desde", "sobre",
  "qual", "mais", "menos", "essa", "esse", "esta",
  "este", "pela", "pelo", "com", "sem", "dos",
  "das", "uma", "uns", "nas", "nos", "onde", "quando",
]);

const termosPesquisa = termos
  .filter((termo) => !termosIgnorados.has(termo))
  .slice(0, 6);

const pesquisasCultura = culturas.length
  ? await Promise.all(
      culturas.flatMap((item) =>
        termosPesquisa.map(async (termo) => {
          const resultados = await pesquisarConhecimentoAgroIA(
            termo,
            item.id,
            8
          );

          return resultados.map((evidencia) => ({
            ...evidencia,
            nome_cientifico: item.nome_cientifico,
      nome_comum: item.nome_comum,
          }));
        })
      )
    )
  : [];

const mapaCultura = new Map<string, (typeof evidencias)[number]>();

for (const item of evidencias) {
  mapaCultura.set(
      `${item.cultura_id}:${item.categoria ?? ""}:${normalizar(item.titulo)}`,
    item
  );
}

for (const lista of pesquisasCultura) {
  for (const item of lista) {
    mapaCultura.set(
      `${item.cultura_id}:${item.categoria ?? ""}:${normalizar(item.titulo)}`,
      item
    );
  }
}

evidencias = [...mapaCultura.values()];

const tempoConhecimento = Date.now() - inicioConhecimento;

log("CONHECIMENTO_CULTURA", {
  decorridoMs: tempoConhecimento,
  culturasAbrangidas: culturas.length,
  evidencias: evidencias.length,
  pesquisasAlternativas: pesquisasCultura.length,
});

const inicioTransversal = Date.now();
    const transversais = await pesquisarConhecimentoTransversalAgroIA(descricao);
    const tempoTransversal = Date.now() - inicioTransversal;
    log("CONHECIMENTO_TRANSVERSAL", { decorridoMs: tempoTransversal, evidencias: transversais.length });

    const mapaFinal = new Map<string, (typeof evidencias)[number]>();

    for (const item of [...evidencias, ...transversais]) {
      const chave = [
  item.origem ?? "cultura",
  item.cultura_id ?? "",
  item.categoria ?? "",
  item.titulo,
].join(":");
      mapaFinal.set(chave, item);
    }

    evidencias = [...mapaFinal.values()];
    // SelecÃ§Ã£o adaptativa de evidÃªncias conforme a abrangÃªncia da pergunta.
    const perguntaAbrangente =
      /\b(todas|todos|lista|listar|comparar|comparacao|diferencas|panorama|visao geral|quais|quantas|quantos|total|principais)\b/.test(normalizar(descricao));
    const limiteEvidencias = perguntaAbrangente ? 15 : 8;

    const evidenciasClassificadas = [...mapaFinal.values()]
      .map((item) => ({
        item,
        pontos: pontuarEvidencia(item, normalizar(descricao), termos),
      }))
      .sort((a, b) => b.pontos - a.pontos);

    const primeirasPorCultura: typeof evidenciasClassificadas = [];
    const culturasIncluidas = new Set<string>();

    if (perguntaAbrangente && culturas.length > 1) {
      for (const culturaItem of culturas) {
        const encontrada = evidenciasClassificadas.find(
          (resultado) => resultado.item.cultura_id === culturaItem.id
        );

        if (encontrada && !culturasIncluidas.has(culturaItem.id)) {
          primeirasPorCultura.push(encontrada);
          culturasIncluidas.add(culturaItem.id);
        }
      }
    }

    const evidenciasJaSeleccionadas = new Set(
      primeirasPorCultura.map((resultado) => resultado.item)
    );

    const restantesPorRelevancia = evidenciasClassificadas.filter(
      (resultado) => !evidenciasJaSeleccionadas.has(resultado.item)
    );

    const seleccionadas = [
      ...primeirasPorCultura,
      ...restantesPorRelevancia,
    ]
      .slice(0, limiteEvidencias)
      .map((resultado) => resultado.item);

    // Respostas institucionais directas, sem depender do modelo.
    const perguntaInstitucional = normalizar(descricao);

    const evidenciaModulos = [...mapaFinal.values()].find(
      (item) => item.titulo === "MÃƒÂ³dulos pÃƒÂºblicos da AGROINOVA ANGOLA"
    );

    const evidenciaEquipa = [...mapaFinal.values()].find(
      (item) => item.titulo === "CrÃƒÂ©ditos institucionais da AGROINOVA ANGOLA"
    );

    const perguntaSobreModulos =
      /\b(modulos?|seccoes|funcionalidades)\b/.test(perguntaInstitucional) ||
      /areas da plataforma|servicos da plataforma|o que (existe|tem|oferece) na plataforma/.test(perguntaInstitucional);

    const perguntaSobreEquipa =
      /quem (desenvolveu|programou|criou|fez)|desenvolvedor|programador|autor da plataforma|criador da plataforma/.test(perguntaInstitucional);

    if (perguntaSobreModulos && evidenciaModulos) {
      return NextResponse.json({
        sucesso: true,
        resposta: evidenciaModulos.conteudo,
        cultura: null,
        evidencias_utilizadas: 1,
      }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (perguntaSobreEquipa && evidenciaEquipa) {
      return NextResponse.json({
        sucesso: true,
        resposta: evidenciaEquipa.conteudo,
        cultura: null,
        evidencias_utilizadas: 1,
      }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
    log("PRE_MODELO", { evidenciasRecuperadas: evidencias.length, evidenciasSeleccionadas: seleccionadas.length, caracteresPergunta: descricao.length, historico: historico.length });
    const evidenciasComReferencias = [
      ...seleccionadas,
      ...referenciasCultura.map((referencia) => ({
        titulo: "ReferÃƒÂªncia bibliogrÃƒÂ¡fica registada para a cultura",
        categoria: "ReferÃƒÂªncias bibliogrÃƒÂ¡ficas da cultura",
        conteudo: [
          "CitaÃƒÂ§ÃƒÂ£o registada: " + referencia.citacao,
          "Identificador da fonte: " + referencia.fonte_id,
          referencia.fonte?.titulo ? "TÃƒÂ­tulo: " + referencia.fonte.titulo : "",
          referencia.fonte?.instituicao ? "InstituiÃƒÂ§ÃƒÂ£o: " + referencia.fonte.instituicao : "",
          referencia.fonte?.autor ? "Autor(es): " + referencia.fonte.autor : "",
          referencia.fonte?.ano ? "Ano: " + referencia.fonte.ano : "",
          referencia.fonte?.tipo ? "Tipo: " + referencia.fonte.tipo : "",
          referencia.fonte?.url ? "URL: " + referencia.fonte.url : "",
          referencia.fonte?.referencia_bibliografica
            ? "ReferÃƒÂªncia bibliogrÃƒÂ¡fica completa: " + referencia.fonte.referencia_bibliografica
            : "",
          "Esta referÃƒÂªncia estÃƒÂ¡ associada ÃƒÂ  cultura, mas nÃƒÂ£o necessariamente a um capÃƒÂ­tulo especÃƒÂ­fico.",
          "Utilizar apenas quando for pertinente para a pergunta. NÃƒÂ£o atribuir afirmaÃƒÂ§ÃƒÂµes especÃƒÂ­ficas a esta fonte sem correspondÃƒÂªncia temÃƒÂ¡tica.",
        ].filter(Boolean).join("\n"),
        fonte_id: referencia.fonte_id,
        ano_publicacao: referencia.fonte?.ano ?? null,
        fonte: referencia.fonte,
        origem: "referencia_bibliografica_cultura",
      })),
    ];
    const inicioModelo = Date.now();
    const resposta = await gerarResposta(
      descricao,
      culturas.length ? culturas.map((item) => `${item.nome_comum} (${item.nome_cientifico})`).join("; ") : culturaIndicada || "NÃƒÂ£o identificada",
      `${provincia}, ${municipio}`,
      atividade,
      evidenciasComReferencias,
      historico,
    );

    return NextResponse.json({
      sucesso: true,
      resposta,
      cultura: cultura ? {
        nome_comum: cultura.nome_comum,
        nome_cientifico: cultura.nome_cientifico,
      } : null,
      evidencias_utilizadas: seleccionadas.length,
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("ERRO AGROIA:", error);

    const mensagem = error instanceof Error
      ? error.message
      : "NÃƒÂ£o foi possÃƒÂ­vel processar a pergunta.";

    return NextResponse.json({
      sucesso: false,
      erro: mensagem.includes("Configura AGROIA_MODEL_URL")
        ? mensagem
        : "A AGROIA nÃƒÂ£o conseguiu gerar a resposta. Verifica o serviÃƒÂ§o do modelo e tenta novamente.",
    }, { status: 503 });
  }
}

