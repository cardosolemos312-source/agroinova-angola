"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import PesquisaGlobal from "@/components/PesquisaGlobal";
import { createClient } from "@/lib/supabase/client";

const acessos = [
  { nome: "Início", rota: "/" },
  { nome: "Agricultura", rota: "/agricultura" },
  { nome: "Floricultura", rota: "/floricultura" },
  { nome: "Florestas", rota: "/florestas" },
  { nome: "Pecuária", rota: "/pecuaria" },
  { nome: "Pesca", rota: "/pesca" },
  { nome: "Solos", rota: "/solos" },
  { nome: "Clima", rota: "/clima" },
  { nome: "Investigação", rota: "/investigacao" },
  { nome: "Tecnologias", rota: "/tecnologias" },
  { nome: "Biblioteca", rota: "/biblioteca" },
  { nome: "AgroAcademia", rota: "/agroacademia" },
  { nome: "Dados", rota: "/dados" },
  { nome: "Mapa Agrícola", rota: "/mapa" },
  { nome: "Directório", rota: "/directorio" },
  { nome: "Províncias", rota: "/provincias" },
  { nome: "Notícias", rota: "/noticias" },
  { nome: "Mercado", rota: "/mercado" },
  { nome: "Corredor do Lobito", rota: "/corredor-lobito" },
];

const idiomas = [
  { codigo: "pt", nome: "Português (PT)" },
  { codigo: "en", nome: "English (EN)" },
  { codigo: "umbundu", nome: "Umbundu" },
  { codigo: "kimbundu", nome: "Kimbundu" },
  { codigo: "kikongo", nome: "Kikongo" },
  { codigo: "cokwe", nome: "Cokwe" },
  { codigo: "nhaneka", nome: "Nhaneka" },
  { codigo: "nganguela", nome: "Nganguela" },
  { codigo: "kwanyama", nome: "Kwanyama" },
  { codigo: "fiote", nome: "Fiote" },
  { codigo: "luvale", nome: "Luvale" },
];
export default function Header() {
  const [menuAberto, setMenuAberto] = useState(false);
  const [pesquisaAberta, setPesquisaAberta] = useState(false);
  const [idioma, setIdioma] = useState("pt");
  const [utilizadorAutenticado, setUtilizadorAutenticado] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let activo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (activo) setUtilizadorAutenticado(!!data.session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_evento, session) => {
        setUtilizadorAutenticado(!!session);
      }
    );

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  async function terminarSessao() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Erro ao terminar sessão:", error.message);
      return;
    }

    setUtilizadorAutenticado(false);
    fecharMenu();
  }

  useEffect(() => {
    const idiomaGuardado = localStorage.getItem("agroinova-idioma");
    if (idiomas.some((item) => item.codigo === idiomaGuardado)) {
      setIdioma(idiomaGuardado!);
    }
  }, []);

  function alterarIdioma(novoIdioma: string) {
    setIdioma(novoIdioma);
    localStorage.setItem("agroinova-idioma", novoIdioma);
  }
  const headerRef = useRef<HTMLElement | null>(null);

  function fecharMenu() {
    setMenuAberto(false);
  }


  function abrirMenu() {
    setMenuAberto((atual) => !atual);
  }

  function abrirPesquisa() {
    fecharMenu();
    setPesquisaAberta(true);
  }

  useEffect(() => {
    function tratarCliqueFora(event: MouseEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        fecharMenu();
      }
    }

    function tratarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") {
        fecharMenu();
        setPesquisaAberta(false);
      }
    }

    document.addEventListener("click", tratarCliqueFora);
    document.addEventListener("keydown", tratarTecla);

    return () => {
      document.removeEventListener("click", tratarCliqueFora);
      document.removeEventListener("keydown", tratarTecla);
    };
  }, []);

  return (
    <>
      <style>{`
        .agro-header,
        .agro-header *,
        .agro-header *::before,
        .agro-header *::after {
          box-sizing: border-box;
        }

        .agro-header {
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          background: #103f2b;
          border-bottom: 1px solid rgba(255,255,255,.15);
          box-shadow: 0 5px 22px rgba(8,39,24,.18);
          font-family: Arial, Helvetica, sans-serif;
        }

        .agro-header-inner {
          width: min(97%, 1600px);
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          grid-template-areas:
            "logo actions"
            "nav nav";
          align-items: center;
          gap: 0 18px;
          padding-top: 8px;
        }

        .agro-logo {
          grid-area: logo;
          display: flex;
          align-items: center;
          flex-shrink: 0;
          gap: 10px;
          color: #ffffff !important;
          text-decoration: none;
        }

        .agro-logo-symbol {
          display: block;
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          transition: transform .25s ease;
        }

        .agro-logo:hover .agro-logo-symbol {
          transform: scale(1.04) rotate(-4deg);
        }

        .agro-logo-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .agro-logo-title {
          color: #ffffff !important;
          font-size: 20px;
          font-weight: 900;
          letter-spacing: -.6px;
          line-height: 1.1;
          white-space: nowrap;
        }

        .agro-logo-subtitle {
          color: #86efac !important;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 4px;
        }

        .agro-logo-slogan {
          color: #e2eee5 !important;
          font-size: 9px;
          white-space: nowrap;
        }

        .agro-main-nav {
          grid-area: nav;
          display: flex;
          width: 100%;
          min-width: 0;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 2px clamp(10px, 1.25vw, 20px);
          padding: 4px 0 11px;
        }

        .agro-main-nav > a {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 9px 0;
          color: #ffffff !important;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.3;
          text-decoration: none;
          white-space: nowrap;
          transition: color .2s ease;
        }

        .agro-main-nav > a::after {
          position: absolute;
          right: 0;
          bottom: 3px;
          left: 0;
          height: 2px;
          border-radius: 5px;
          background: #4ade80;
          content: "";
          transform: scaleX(0);
          transform-origin: left;
          transition: transform .2s ease;
        }

        .agro-main-nav > a:hover {
          color: #86efac !important;
        }

        .agro-main-nav > a:hover::after {
          transform: scaleX(1);
        }

.agro-header-actions {
          grid-area: actions;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 9px;
        }

        .agro-search-button,
        .agro-ai-button {
          min-height: 42px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 30px;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          cursor: pointer;
          transition: background .2s ease, border-color .2s ease,
            transform .2s ease;
        }

        .agro-search-button {
          padding: 0 15px;
          border: 1px solid rgba(255,255,255,.5);
          background: #174b34;
          color: #ffffff !important;
        }

        .agro-search-button:hover {
          border-color: #86efac;
          background: #205b3f;
        }

        .agro-search-icon {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        .agro-ai-button {
          min-width: 90px;
          padding: 0 17px;
          border: 1px solid #4ade80;
          background: #4ade80;
          color: #123522 !important;
        }

        .agro-ai-button:hover {
          transform: translateY(-1px);
          background: #86efac;
        }

        .agro-login-button {
          min-height: 42px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 13px;
          border: 1px solid rgba(255,255,255,.5);
          border-radius: 24px;
          background: transparent;
          color: #ffffff !important;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          white-space: nowrap;
          transition: background .2s ease;
        }

        .agro-login-button:hover {
          background: #174b34;
        }

        .agro-language-select {
          min-height: 40px;
          max-width: 145px;
          padding: 0 9px;
          border: 1px solid rgba(255,255,255,.4);
          border-radius: 20px;
          background: #174b34;
          color: #ffffff;
          font-size: 12px;
          cursor: pointer;
        }

        .agro-language-select option {
          background: #ffffff;
          color: #17221b;
        }
        .agro-mobile-toggle,
        .agro-mobile-actions {
          display: none;
        }

        @media (max-width: 1250px) and (min-width: 951px) {
          .agro-header-inner {
            width: 98%;
            gap: 0 10px;
          }

          .agro-logo {
            gap: 7px;
          }

          .agro-logo-symbol {
            width: 42px;
            height: 42px;
          }

          .agro-logo-title {
            font-size: 16px;
          }

          .agro-logo-subtitle {
            font-size: 8px;
            letter-spacing: 3px;
          }

          .agro-logo-slogan {
            font-size: 8px;
          }

          .agro-main-nav {
            column-gap: 12px;
          }

          .agro-main-nav > a {
            font-size: 11px;
          }

          .agro-search-button,
          .agro-ai-button {
            font-size: 11px;
          }
        }

        @media (max-width: 950px) {
          .agro-header-inner {
            position: relative;
            display: flex;
            justify-content: space-between;
            min-height: 76px;
            padding-top: 0;
          }

          .agro-mobile-toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-height: 41px;
            padding: 0 13px;
            border: 1px solid rgba(255,255,255,.45);
            border-radius: 25px;
            background: #174b34;
            color: #ffffff !important;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
          }

          .agro-mobile-toggle:hover {
            background: #205b3f;
          }

          .agro-mobile-icon {
            width: 17px;
            height: 17px;
          }

          .agro-main-nav {
            position: absolute;
            top: 100%;
            right: -1%;
            left: -1%;
            display: none;
            align-items: stretch;
            flex-direction: column;
            flex-wrap: nowrap;
            gap: 0;
            max-height: calc(100dvh - 76px);
            overflow-y: auto;
            padding: 12px 24px 22px;
            border-top: 1px solid rgba(255,255,255,.15);
            background: #103f2b;
            box-shadow: 0 16px 30px rgba(0,0,0,.22);
          }

          .agro-main-nav.is-mobile-open {
            display: flex;
          }

          .agro-main-nav > a {
            width: 100%;
            justify-content: flex-start;
            padding: 14px 5px;
            border-bottom: 1px solid rgba(255,255,255,.14);
            font-size: 14px;
          }

          .agro-main-nav > a::after {
            display: none;
          }

.agro-header-actions {
            display: none;
          }

          .agro-mobile-actions {
            display: flex;
            gap: 10px;
            padding-top: 16px;
          }

          .agro-mobile-actions button,
          .agro-mobile-actions a {
            flex: 1;
            min-width: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 13px 10px;
            border: 1px solid rgba(255,255,255,.3);
            border-radius: 25px;
            background: #174b34;
            color: #ffffff !important;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 13px;
            font-weight: 700;
            text-align: center;
            text-decoration: none;
            cursor: pointer;
          }

          .agro-mobile-actions a {
            border-color: #4ade80;
            background: #4ade80;
            color: #123522 !important;
          }
        }

        @media (max-width: 560px) {
          .agro-header-inner {
            width: calc(100% - 22px);
            min-height: 70px;
            gap: 8px;
          }

          .agro-logo {
            gap: 6px;
          }

          .agro-logo-symbol {
            width: 37px;
            height: 37px;
          }

          .agro-logo-title {
            font-size: 13px;
            letter-spacing: -.35px;
          }

          .agro-logo-subtitle {
            font-size: 8px;
            letter-spacing: 2px;
          }

          .agro-logo-slogan {
            display: none;
          }

          .agro-mobile-toggle {
            min-height: 38px;
            padding: 0 9px;
            font-size: 12px;
          }

          .agro-main-nav {
            right: -11px;
            left: -11px;
            padding-right: 17px;
            padding-left: 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .agro-header *,
          .agro-header *::before,
          .agro-header *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <header ref={headerRef} className="agro-header">
        <div className="agro-header-inner">
          <Link
            href="/"
            className="agro-logo"
            onClick={fecharMenu}
            aria-label="AGROINOVA-ANGOLA — Página inicial"
          >
            <svg
              className="agro-logo-symbol"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Logótipo AGROINOVA"
            >
              <defs>
                <linearGradient
                  id="agro-logo-gradient"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#4ade80" />
                  <stop offset="100%" stopColor="#087b4b" />
                </linearGradient>
              </defs>

              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#f7c948"
                strokeWidth="5"
                strokeDasharray="210 75"
                transform="rotate(-45 50 50)"
              />

              <path
                d="M49 81 C48 62 49 43 59 23"
                fill="none"
                stroke="url(#agro-logo-gradient)"
                strokeWidth="6"
                strokeLinecap="round"
              />

              <path
                d="M49 58 C28 58 18 44 18 29 C37 29 49 39 49 58Z"
                fill="url(#agro-logo-gradient)"
              />

              <path
                d="M51 45 C51 26 65 15 82 15 C82 34 69 45 51 45Z"
                fill="url(#agro-logo-gradient)"
              />

              <path
                d="M50 73 C30 73 19 64 13 51 C31 48 45 57 50 73Z"
                fill="#22a866"
              />

              <path
                d="M51 83 C64 65 76 61 90 64 C83 79 68 85 51 83Z"
                fill="#087b4b"
              />

              <path
                d="M26 88 Q50 77 76 88"
                fill="none"
                stroke="#f7c948"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>

            <span className="agro-logo-text">
              <span className="agro-logo-title">AGROINOVA-ANGOLA</span>
              <span className="agro-logo-subtitle">ANGOLA</span>
              <span className="agro-logo-slogan">
                Conhecimento · Tecnologia · Inovação
              </span>
            </span>
          </Link>

          <button
            type="button"
            className="agro-mobile-toggle"
            onClick={abrirMenu}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="agro-menu-principal"
          >
            <svg
              className="agro-mobile-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuAberto ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
            {menuAberto ? "Fechar" : "Menu"}
          </button>

          <nav
            id="agro-menu-principal"
            className={`agro-main-nav ${
              menuAberto ? "is-mobile-open" : ""
            }`}
            aria-label="Menu principal"
          >
            {acessos.map((acesso) => (
              <Link
                key={acesso.rota}
                href={acesso.rota}
                onClick={fecharMenu}
              >
                {acesso.nome}
              </Link>
            ))}
            <div className="agro-mobile-actions">
              <button type="button" onClick={abrirPesquisa}>
                <svg
                  className="agro-search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>
                Pesquisar
              </button>

              {utilizadorAutenticado ? (
                <button type="button" className="agro-mobile-login" onClick={terminarSessao}>
                  Sair
                </button>
              ) : (
                <Link href="/comunidade/entrar" className="agro-mobile-login" onClick={fecharMenu}>
                  Iniciar sessão
                </Link>
              )}

              <select
                aria-label="Seleccionar idioma"
                value={idioma}
                onChange={(e) => alterarIdioma(e.target.value)}
                className="agro-language-select"
              >
                {idiomas.map((item) => (
                  <option key={item.codigo} value={item.codigo}>
                    {item.nome}
                  </option>
                ))}
              </select>
              <Link href="/agroia" onClick={fecharMenu}>
                AGROIA
              </Link>
            </div>
          </nav>

          <div className="agro-header-actions">
            <button
              type="button"
              className="agro-search-button"
              onClick={abrirPesquisa}
              aria-label="Abrir pesquisa global"
            >
              <svg
                className="agro-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>
              Pesquisar
            </button>

            {utilizadorAutenticado ? (
              <button type="button" className="agro-login-button" onClick={terminarSessao}>
                Sair
              </button>
            ) : (
              <Link href="/comunidade/entrar" className="agro-login-button">
                Iniciar sessão
              </Link>
            )}

            <select
              aria-label="Seleccionar idioma"
              value={idioma}
              onChange={(e) => alterarIdioma(e.target.value)}
              className="agro-language-select"
            >
              {idiomas.map((item) => (
                <option key={item.codigo} value={item.codigo}>
                  {item.nome}
                </option>
              ))}
            </select>
            <Link href="/agroia" className="agro-ai-button">
              AGROIA <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </header>

      <PesquisaGlobal
        aberto={pesquisaAberta}
        aoFechar={() => setPesquisaAberta(false)}
      />
    </>
  );
}