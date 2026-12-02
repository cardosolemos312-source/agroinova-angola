"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";

type Mensagem = {
  tipo: "utilizador" | "assistente";
  texto: string;
  cultura?: { nome_comum: string; nome_cientifico: string } | null;
  evidencias?: number;
};

function normalizarMarkdown(texto: string): string {
  return texto
    .replace(/\\([\\`*_{}\[\]()#+\-.!>])/g, "$1")
    .replace(/&nbsp;|&#x20;|&#32;/gi, " ")
    .replace(/\r\n/g, "\n");
}

const perguntasIniciais = [
  "Quais são as principais fases de desenvolvimento do milho?",
  "Como posso melhorar a fertilidade do solo da minha exploração?",
  "Quais são os sintomas mais comuns da deficiência de azoto nas plantas?",
  "Que factores devo considerar para escolher a época de sementeira em Angola?",
];

export default function AgroIAPage() {
  const [pergunta, setPergunta] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [estadoIA, setEstadoIA] = useState<
    "a verificar" | "disponivel" | "indisponivel"
  >("a verificar");
  const [modeloIA, setModeloIA] = useState("AGROIA");
  const [conversa, setConversa] = useState<Mensagem[]>([
    {
      tipo: "assistente",
      texto:
        "Olá! Sou a AGROIA, assistente de inteligência artificial da AGROINOVA ANGOLA. Estou aqui para responder às tuas questões sobre agricultura, pecuária, solos, culturas, água, clima e investigação agropecuária.\n\nComo posso ajudar?",
    },
  ]);

  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ativo = true;

    async function verificarIA() {
      try {
        const resposta = await fetch("/api/agroia", {
          cache: "no-store",
        });

        const dados = await resposta.json();

        if (!ativo) return;

        if (resposta.ok && dados.sucesso) {
          setEstadoIA("disponivel");
          if (dados.modelo) setModeloIA(dados.modelo);
        } else {
          setEstadoIA("indisponivel");
        }
      } catch {
        if (ativo) setEstadoIA("indisponivel");
      }
    }

    void verificarIA();

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [conversa, carregando]);

  async function consultarIA(texto: string): Promise<any> {
    const historico = conversa
      .filter((mensagem) => mensagem.texto.trim())
      .slice(-8)
      .map((mensagem) => ({
        role: mensagem.tipo === "utilizador" ? "user" : "assistant",
        content: mensagem.texto,
      }));

    const resposta = await fetch("/api/agroia", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        descricao: texto,
        historico,
      }),
      cache: "no-store",
    });

    const resultado = await resposta.json().catch(() => null);

    if (!resposta.ok || !resultado?.sucesso || !resultado?.resposta) {
      throw new Error(
        resultado?.erro ||
          "A AGROIA não conseguiu responder. Verifica a ligação ao serviço e tenta novamente.",
      );
    }

    return resultado;
  }

  async function enviarPergunta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const texto = pergunta.trim();

    if (!texto || carregando) return;

    setPergunta("");
    setConversa((anterior) => [
      ...anterior,
      {
        tipo: "utilizador",
        texto,
      },
    ]);

    setCarregando(true);

    try {
      const resultado = await consultarIA(texto);

      setConversa((anterior) => [
        ...anterior,
        {
          tipo: "assistente",
          texto: String(resultado.resposta),
          cultura: resultado.cultura ?? null,
          evidencias: Number(resultado.evidencias_utilizadas ?? 0),
        },
      ]);

      setEstadoIA("disponivel");
    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : "Não foi possível contactar a AGROIA.";

      setConversa((anterior) => [
        ...anterior,
        {
          tipo: "assistente",
          texto: `Não consegui concluir esta consulta.\n\n${mensagem}`,
        },
      ]);

      setEstadoIA("indisponivel");
    } finally {
      setCarregando(false);
    }
  }

  function selecionarPergunta(texto: string) {
    if (carregando) return;
    setPergunta(texto);
    document.getElementById("agroia-chat-input")?.focus();
  }

  return (
    <main className="agroia-page">
      <style jsx global>{`
        .agroia-page {
          --verde: #166534;
          --verde-escuro: #14532d;
          --verde-claro: #22c55e;
          --texto: #17221b;
          --cinza: #64748b;
          --borda: #e2e8f0;
          min-height: 100vh;
          padding: 34px 18px;
          color: var(--texto);
          background: #f5f7f6;
          font-family: Arial, Helvetica, sans-serif;
        }

        .agroia-page * {
          box-sizing: border-box;
        }

        .agroia-shell {
          width: min(100%, 1050px);
          min-height: calc(100vh - 68px);
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #fff;
          border: 1px solid var(--borda);
          border-radius: 14px;
          box-shadow: 0 12px 40px #17221b0a;
        }

        .agroia-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 19px 24px;
          border-bottom: 1px solid var(--borda);
          background: #fff;
        }

        .agroia-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .agroia-brand-mark {
          width: 43px;
          height: 43px;
          flex: 0 0 43px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          color: #fff;
          background: var(--verde);
          font-size: 19px;
          font-weight: 800;
        }

        .agroia-brand-name {
          color: var(--verde-escuro);
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -.4px;
        }

        .agroia-brand-subtitle {
          display: block;
          margin-top: 4px;
          color: var(--cinza);
          font-size: 11px;
        }

        .agroia-connection {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--cinza);
          font-size: 11px;
          text-align: right;
        }

        .agroia-connection-dot {
          width: 8px;
          height: 8px;
          flex: 0 0 8px;
          border-radius: 50%;
          background: #94a3b8;
        }

        .agroia-connection-dot.online {
          background: #16a34a;
        }

        .agroia-connection-dot.offline {
          background: #dc2626;
        }

        .agroia-chat {
          flex: 1;
          min-height: 400px;
          display: flex;
          flex-direction: column;
          background: #fbfdfb;
        }

        .agroia-messages {
          flex: 1;
          min-height: 400px;
          max-height: calc(100vh - 310px);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 17px;
          padding: 30px clamp(17px, 5vw, 55px);
          scroll-behavior: smooth;
        }

        .agroia-message {
          max-width: 85%;
          padding: 14px 17px;
          border-radius: 11px;
          font-size: 13px;
          line-height: 1.85;
          overflow-wrap: anywhere;
          animation: agroia-appear .2s ease both;
        }

        .agroia-message.assistente {
          align-self: flex-start;
          color: #344b39;
          background: #fff;
          border: 1px solid #e5ece6;
          border-top-left-radius: 3px;
        }

        .agroia-message.utilizador {
          align-self: flex-end;
          color: #fff;
          background: var(--verde);
          border-top-right-radius: 3px;
          white-space: pre-wrap;
        }

        .agroia-markdown {
          overflow-wrap: anywhere;
        }

        .agroia-markdown > :first-child {
          margin-top: 0;
        }

        .agroia-markdown > :last-child {
          margin-bottom: 0;
        }

        .agroia-markdown h1,
        .agroia-markdown h2,
        .agroia-markdown h3 {
          margin: 19px 0 9px;
          color: var(--verde);
          line-height: 1.4;
        }

        .agroia-markdown h1 {
          font-size: 19px;
        }

        .agroia-markdown h2 {
          font-size: 16px;
        }

        .agroia-markdown h3 {
          font-size: 14px;
        }

        .agroia-markdown p {
          margin: 9px 0;
        }

        .agroia-markdown ul,
        .agroia-markdown ol {
          padding-left: 22px;
          margin: 10px 0;
        }

        .agroia-markdown li {
          margin: 5px 0;
        }

        .agroia-markdown strong {
          color: #214b2d;
        }

        .agroia-markdown blockquote {
          margin: 12px 0;
          padding-left: 12px;
          border-left: 3px solid #86b994;
          color: #526b58;
        }

        .agroia-metadata {
          margin-top: 12px;
          padding-top: 9px;
          border-top: 1px solid #e5ece6;
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
        }

        .agroia-thinking {
          align-self: flex-start;
          color: var(--cinza);
          font-size: 12px;
          padding: 8px 3px;
        }

        .agroia-bottom {
          padding: 17px clamp(17px, 5vw, 55px) 20px;
          border-top: 1px solid var(--borda);
          background: #fff;
        }

        .agroia-suggestions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 15px;
        }

        .agroia-suggestion {
          padding: 8px 11px;
          border: 1px solid #dce7de;
          border-radius: 20px;
          color: #46624c;
          background: #fff;
          font-size: 11px;
          cursor: pointer;
          transition: .2s ease;
        }

        .agroia-suggestion:hover {
          border-color: var(--verde);
          color: var(--verde);
          background: #f0fdf4;
        }

        .agroia-form {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px;
          border: 1px solid #dce6dd;
          border-radius: 9px;
          background: #fff;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .agroia-form:focus-within {
          border-color: #86b994;
          box-shadow: 0 0 0 3px #16653412;
        }

        .agroia-form input {
          flex: 1;
          min-width: 0;
          padding: 12px 10px;
          border: 0;
          outline: 0;
          color: var(--texto);
          background: transparent;
          font: inherit;
          font-size: 13px;
        }

        .agroia-form input::placeholder {
          color: #94a3a0;
        }

        .agroia-send {
          min-width: 43px;
          height: 43px;
          padding: 0 15px;
          border: 0;
          border-radius: 7px;
          color: #fff;
          background: var(--verde);
          font-size: 19px;
          cursor: pointer;
          transition: background .2s ease;
        }

        .agroia-send:hover {
          background: var(--verde-escuro);
        }

        .agroia-send:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .agroia-disclaimer {
          margin-top: 12px;
          color: #94a3a0;
          font-size: 10px;
          line-height: 1.6;
          text-align: center;
        }

        @keyframes agroia-appear {
          from {
            opacity: 0;
            transform: translateY(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 600px) {
          .agroia-page {
            min-height: 100dvh;
            padding: 0;
          }

          .agroia-shell {
            min-height: 100dvh;
            border: 0;
            border-radius: 0;
          }

          .agroia-header {
            padding: 15px;
          }

          .agroia-brand-name {
            font-size: 16px;
          }

          .agroia-connection {
            max-width: 125px;
            font-size: 10px;
          }

          .agroia-messages {
            min-height: 350px;
            max-height: none;
            padding: 20px 14px;
          }

          .agroia-message {
            max-width: 94%;
            font-size: 12px;
          }

          .agroia-bottom {
            padding: 13px 12px 17px;
          }

          .agroia-suggestions {
            gap: 6px;
          }

          .agroia-suggestion {
            font-size: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .agroia-page *,
          .agroia-page *::before,
          .agroia-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <div className="agroia-shell">
        <header className="agroia-header">
          <div className="agroia-brand">
            <div className="agroia-brand-mark">A</div>
            <div>
              <div className="agroia-brand-name">AGROIA</div>
              <span className="agroia-brand-subtitle">
                Inteligência artificial agropecuária
              </span>
            </div>
          </div>

          <div className="agroia-connection" role="status">
            <span
              className={`agroia-connection-dot ${
                estadoIA === "disponivel"
                  ? "online"
                  : estadoIA === "indisponivel"
                    ? "offline"
                    : ""
              }`}
            />
            <span>
              {estadoIA === "a verificar" && "A verificar ligação"}
              {estadoIA === "disponivel" && `Ligada · ${modeloIA}`}
              {estadoIA === "indisponivel" && "Sem ligação ao motor"}
            </span>
          </div>
        </header>

        <section className="agroia-chat" aria-label="Conversa com a AGROIA">
          <div
            className="agroia-messages"
            ref={chatRef}
            aria-live="polite"
            aria-label="Mensagens da conversa"
          >
            {conversa.map((mensagem, indice) => (
              <div
                key={`${indice}-${mensagem.tipo}`}
                className={`agroia-message ${mensagem.tipo}`}
              >
                {mensagem.tipo === "assistente" ? (
                  <div className="agroia-markdown">
                    <>
                      <ReactMarkdown>
                        {normalizarMarkdown(mensagem.texto)}
                      </ReactMarkdown>
                      {mensagem.cultura && (
                        <div className="agroia-metadata">
                          Cultura identificada: <strong>{mensagem.cultura.nome_comum}</strong>
                          {" · "}
                          <em>{mensagem.cultura.nome_cientifico}</em>
                        </div>
                      )}
                      {typeof mensagem.evidencias === "number" && mensagem.evidencias > 0 && (
                        <div className="agroia-metadata">
                          Conhecimento científico consultado: {mensagem.evidencias} evidências.
                        </div>
                      )}
                    </>
                  </div>
                ) : (
                  mensagem.texto
                )}
              </div>
            ))}

            {carregando && (
              <div className="agroia-thinking">
                A AGROIA está a preparar a resposta...
              </div>
            )}
          </div>

          <div className="agroia-bottom">
            <div className="agroia-suggestions">
              {perguntasIniciais.map((texto) => (
                <button
                  key={texto}
                  type="button"
                  className="agroia-suggestion"
                  onClick={() => selecionarPergunta(texto)}
                  disabled={carregando}
                >
                  {texto}
                </button>
              ))}
            </div>

            <form className="agroia-form" onSubmit={enviarPergunta}>
              <input
                id="agroia-chat-input"
                value={pergunta}
                onChange={(event) => setPergunta(event.target.value)}
                placeholder="Escreve a tua pergunta à AGROIA..."
                aria-label="Escrever pergunta à AGROIA"
                autoComplete="off"
                disabled={carregando}
              />

              <button
                type="submit"
                className="agroia-send"
                disabled={carregando || !pergunta.trim()}
                aria-label="Enviar pergunta"
              >
                {carregando ? "…" : "→"}
              </button>
            </form>

            <div className="agroia-disclaimer">
              As respostas da inteligência artificial podem conter imprecisões.
              Confirma decisões técnicas importantes com profissionais qualificados.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}