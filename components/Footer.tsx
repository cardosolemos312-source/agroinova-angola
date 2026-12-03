"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const equipa = [
  { nome: "Cardoso Lemos", cargo: "CEO e Desenvolvedor" },
  { nome: "Viviane Catumbela", cargo: "CEO e Analista Comercial" },
  { nome: "Daniel Chicuamanga", cargo: "Desenvolvedor / Cyber Segurança" },
  { nome: "Heythan Lemos", cargo: "Futuro da AgroInova Angola" },
  { nome: "Luciano Lemos", cargo: "Mestre / Eng.º Agrónomo" },
  { nome: "Bonifácio Vissetaca", cargo: "PhD, Professor Doutor" },
];

const empresas = [
  { nome: "CJSL-SOLUÇÕES DIGITAIS", cargo: "Desenvolvimento tecnológico" },
  { nome: "BE-SMART", cargo: "Parceria, divulgação e segurança" },
];

const links = [
  { nome: "Página inicial", href: "/" },
  { nome: "Investigação", href: "/investigacao" },
  { nome: "Biblioteca", href: "/biblioteca" },
  { nome: "AgroAcademia", href: "/agroacademia" },
  { nome: "Notícias", href: "/noticias" },
  { nome: "Dados agropecuários", href: "/dados" },
];

const EMAIL = "cardosolemos312@gmail.com";
const WHATSAPP = "244939329199";

export default function Footer() {
  const ano = new Date().getFullYear();

  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState("");
  const [sucesso, setSucesso] = useState(false);

  async function enviarMensagem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (enviando) return;

    setEnviando(true);
    setResultado("");
    setSucesso(false);

    try {
      const resposta = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, mensagem }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.error || "Não foi possível enviar a mensagem."
        );
      }

      setSucesso(true);
      setResultado("Mensagem enviada com sucesso! Obrigado pelo contacto.");
      setNome("");
      setEmail("");
      setMensagem("");
    } catch (erro) {
      setResultado(
        erro instanceof Error
          ? erro.message
          : "Ocorreu um erro. Tente novamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  function abrirModal() {
    setResultado("");
    setSucesso(false);
    setModalAberto(true);
  }

  return (
    <>
      <footer className="mt-16 border-t border-green-700 bg-[#102b1c] text-gray-300">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">

          <section>
            <Link href="/" className="text-xl font-extrabold tracking-tight text-white">
              AGROINOVA<span className="text-green-400">-ANGOLA</span>
            </Link>

            <p className="mt-4 max-w-xs text-sm font-semibold leading-6 text-green-300">
              Conhecimento, Tecnologia e Inovação ao Serviço do Campo Angolano.
            </p>

            <p className="mt-3 max-w-xs text-sm leading-7 text-gray-400">
              Plataforma Nacional de Investigação, Conhecimento e Inovação
              Agropecuária para o desenvolvimento sustentável de Angola.
            </p>
          </section>

          <section>
            <h2 className="mb-5 border-b border-green-500/30 pb-3 text-sm font-bold uppercase tracking-wider text-white">
              Nossa equipa
            </h2>

            <ul className="space-y-3">
              {equipa.map((pessoa) => (
                <li key={pessoa.nome}>
                  <p className="text-sm font-semibold text-gray-200">
                    {pessoa.nome}
                  </p>
                  <p className="text-xs leading-5 text-gray-400">
                    {pessoa.cargo}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-5 border-b border-green-500/30 pb-3 text-sm font-bold uppercase tracking-wider text-white">
              Parceiros institucionais
            </h2>

            <ul className="space-y-5">
              {empresas.map((empresa) => (
                <li key={empresa.nome}>
                  <p className="text-sm font-bold text-white">
                    {empresa.nome}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {empresa.cargo}
                  </p>
                </li>
              ))}
            </ul>

            <h2 className="mb-4 mt-8 border-b border-green-500/30 pb-3 text-sm font-bold uppercase tracking-wider text-white">
              Explorar
            </h2>

            <nav aria-label="Navegação do rodapé" className="flex flex-col gap-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="w-fit text-sm text-gray-400 transition-colors hover:text-green-400"
                >
                  {link.nome}
                </Link>
              ))}
            </nav>
          </section>

          <section>
            <h2 className="mb-5 border-b border-green-500/30 pb-3 text-sm font-bold uppercase tracking-wider text-white">
              Entre em contacto
            </h2>

            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-green-400">
              Email
            </p>

            <a
              href={`mailto:${EMAIL}`}
              className="break-all text-sm text-gray-300 transition hover:text-green-400"
            >
              {EMAIL}
            </a>

            <p className="mb-3 mt-7 text-xs font-semibold uppercase tracking-wider text-green-400">
              Telefone
            </p>

            <div className="space-y-2">
              {["939 329 199", "933 395 847", "958 057 984", "921 644 522"].map(
                (telefone) => (
                  <a
                    key={telefone}
                    href={`tel:+244${telefone.replace(/\s/g, "")}`}
                    className="block text-sm text-gray-300 transition hover:text-green-400"
                  >
                    +244 {telefone}
                  </a>
                )
              )}
            </div>

            <button
              type="button"
              onClick={abrirModal}
              className="mt-7 border border-green-500 px-5 py-3 text-sm font-semibold text-green-300 transition hover:bg-green-700 hover:text-white"
            >
              Enviar uma mensagem
            </button>
          </section>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {ano} AGROINOVA-ANGOLA. Todos os direitos reservados.</p>
            <p className="font-medium tracking-wide text-green-400">
              Conhecimento · Tecnologia · Inovação
            </p>
          </div>
        </div>
      </footer>

      {/* CONTACTOS FLUTUANTES */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">

        <a
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
            "Olá! Entrei em contacto através da plataforma AGROINOVA-ANGOLA."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar pelo WhatsApp"
          title="Falar pelo WhatsApp"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-110"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
            <path d="M20.52 3.48A11.78 11.78 0 0 0 12.1 0C5.57 0 .25 5.32.25 11.85c0 2.09.55 4.13 1.6 5.93L.15 24l6.37-1.67a11.86 11.86 0 0 0 5.58 1.42h.01c6.53 0 11.85-5.32 11.85-11.85a11.78 11.78 0 0 0-3.44-8.42ZM12.1 21.72a9.84 9.84 0 0 1-5.02-1.38l-.36-.21-3.78.99 1.01-3.69-.24-.38a9.82 9.82 0 1 1 8.39 4.67Zm5.39-7.36c-.3-.15-1.77-.87-2.05-.97-.28-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.38-.28.3-1.05 1.02-1.05 2.49s1.08 2.89 1.23 3.09c.15.2 2.13 3.25 5.16 4.56.72.31 1.28.5 1.72.64.72.23 1.37.2 1.88.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.08-.13-.28-.2-.58-.35Z" />
          </svg>
        </a>

        <button
          type="button"
          onClick={abrirModal}
          aria-label="Enviar mensagem à AGROINOVA"
          title="Enviar mensagem"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-green-700 text-white shadow-xl transition hover:scale-110 hover:bg-green-600"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
            <path d="M8 12h.01M12 12h.01M16 12h.01" strokeLinecap="round" strokeWidth="2.5" />
          </svg>
        </button>
      </div>

      {/* MODAL DE MENSAGEM */}
      {modalAberto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !enviando) {
              setModalAberto(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contacto-titulo"
            className="relative my-auto w-full max-w-md rounded-xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => !enviando && setModalAberto(false)}
              aria-label="Fechar"
              className="absolute right-4 top-3 text-2xl text-gray-400 hover:text-gray-900"
            >
              ×
            </button>

            <p className="text-xs font-bold uppercase tracking-widest text-green-700">
              AGROINOVA-ANGOLA
            </p>

            <h2 id="contacto-titulo" className="mt-2 text-2xl font-bold text-gray-900">
              Envie-nos uma mensagem
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Estamos disponíveis para receber as suas questões, sugestões e propostas de colaboração.
            </p>

            <form onSubmit={enviarMensagem} className="mt-6 space-y-4">
              <div>
                <label htmlFor="contacto-nome" className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Nome completo
                </label>
                <input
                  id="contacto-nome"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="O seu nome"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label htmlFor="contacto-email" className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Email
                </label>
                <input
                  id="contacto-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label htmlFor="contacto-mensagem" className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Mensagem
                </label>
                <textarea
                  id="contacto-mensagem"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  placeholder="Escreva aqui a sua mensagem..."
                  className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              {resultado && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`rounded-lg p-3 text-sm ${
                    sucesso
                      ? "bg-green-50 text-green-800"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {resultado}
                </p>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center rounded-lg bg-green-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando ? "A enviar mensagem..." : "Enviar mensagem"}
              </button>

              <p className="text-center text-xs text-gray-400">
                Contacto encaminhado de forma segura.
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}