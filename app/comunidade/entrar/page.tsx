"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Modo = "entrar" | "registar";

export default function EntrarComunidadePage() {
  const router = useRouter();

  const [modo, setModo] = useState<Modo>("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [aProcessar, setAProcessar] = useState(false);

  function destinoAposAutenticacao(): string {
    const parametros = new URLSearchParams(window.location.search);
    const destino = parametros.get("redirect");

    if (!destino) return "/noticias";

    try {
      const url = new URL(destino, window.location.origin);

      if (url.origin === window.location.origin) {
        return `${url.pathname}${url.search}${url.hash}`;
      }
    } catch {
      // Usa o destino seguro por omissão.
    }

    return "/noticias";
  }

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro("");
    setMensagem("");

    if (modo === "registar" && nome.trim().length < 2) {
      setErro("O nome deve ter pelo menos 2 caracteres.");
      return;
    }

    if (modo === "registar" && nome.trim().length > 80) {
      setErro("O nome não pode ultrapassar 80 caracteres.");
      return;
    }

    if (password.length < 8) {
      setErro("A palavra-passe deve ter pelo menos 8 caracteres.");
      return;
    }

    setAProcessar(true);

    try {
      const supabase = createClient();

      if (modo === "registar") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { nome: nome.trim() } },
        });

        if (error) throw error;

        if (!data.user) {
          throw new Error("O Supabase não devolveu os dados da conta. Tenta novamente.");
        }

        if (data.user.identities?.length === 0) {
          throw new Error("Este email já está registado. Inicia sessão ou recupera a palavra-passe.");
        }

        if (data.session) {
          setMensagem("Conta criada com sucesso. A regressar à publicação...");
          router.replace(destinoAposAutenticacao());
          router.refresh();
          return;
        }

        setMensagem(
          "Registo iniciado. Confirma o teu email e depois inicia sessão."
        );
        setModo("entrar");
        setPassword("");
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error("Não foi possível confirmar a tua conta.");
      }

      setMensagem("Sessão iniciada. A regressar à publicação...");
      router.replace(destinoAposAutenticacao());
      router.refresh();
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Ocorreu um erro inesperado. Tenta novamente."
      );
    } finally {
      setAProcessar(false);
    }
  }

  function mudarModo(novoModo: Modo) {
    setModo(novoModo);
    setErro("");
    setMensagem("");
    setPassword("");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
      <div className="mx-auto max-w-md">
        <Link
          href="/noticias"
          className="text-sm font-semibold text-green-800 hover:underline"
        >
          Voltar às notícias
        </Link>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-bold uppercase tracking-wider text-green-800">
            AGROINOVA ANGOLA
          </p>

          <h1 className="mt-3 text-2xl font-bold">
            {modo === "entrar"
              ? "Aceder à comunidade"
              : "Criar conta na comunidade"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Participa nas publicações, comenta, partilha opiniões e avalia os
            conteúdos da comunidade AGROINOVA.
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => mudarModo("entrar")}
              className={`rounded-lg py-2 text-sm font-semibold ${
                modo === "entrar"
                  ? "bg-white text-green-800 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Iniciar sessão
            </button>

            <button
              type="button"
              onClick={() => mudarModo("registar")}
              className={`rounded-lg py-2 text-sm font-semibold ${
                modo === "registar"
                  ? "bg-white text-green-800 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={submeter} className="mt-6 space-y-4">
            {modo === "registar" && (
              <div>
                <label htmlFor="nome-comunidade" className="mb-1 block text-sm font-medium text-slate-700">
                  Nome
                </label>
                <input
                  id="nome-comunidade"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  placeholder="O teu nome"
                />
              </div>
            )}
            <div>
              <label
                htmlFor="email-comunidade"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <input
                id="email-comunidade"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                placeholder="O teu email"
              />
            </div>

            <div>
              <label
                htmlFor="password-comunidade"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Palavra-passe
              </label>
              <input
                id="password-comunidade"
                type="password"
                required
                minLength={8}
                autoComplete={
                  modo === "entrar" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                placeholder="Mínimo de 8 caracteres"
              />
            </div>

            {erro && (
              <p className="text-sm text-red-700" role="alert">
                {erro}
              </p>
            )}

            {mensagem && (
              <p className="text-sm text-green-800" role="status">
                {mensagem}
              </p>
            )}

            <button
              type="submit"
              disabled={aProcessar}
              className="w-full rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {aProcessar
                ? "A processar..."
                : modo === "entrar"
                  ? "Iniciar sessão"
                  : "Criar conta"}
            </button>
          </form>

          {modo === "entrar" && (
            <div className="mt-4 text-center">
              <Link
                href="/comunidade/recuperar"
                className="text-sm font-semibold text-green-800 hover:underline"
              >
                Esqueceu-se da palavra-passe? Recuperar conta
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}