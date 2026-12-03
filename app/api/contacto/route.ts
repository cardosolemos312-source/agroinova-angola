import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function limparHTML(valor: string): string {
  return valor.replace(/[&<>"']/g, (caractere) => {
    const entidades: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entidades[caractere];
  });
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Serviço de email não configurado." },
        { status: 500 }
      );
    }

    const dados = await request.json();

    const nome = String(dados.nome || "").trim();
    const email = String(dados.email || "").trim();
    const mensagem = String(dados.mensagem || "").trim();

    if (
      nome.length < 2 ||
      nome.length > 100 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      mensagem.length < 10 ||
      mensagem.length > 5000
    ) {
      return NextResponse.json(
        { error: "Verifique os dados preenchidos." },
        { status: 400 }
      );
    }

    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "AGROINOVA-ANGOLA <onboarding@resend.dev>",
        to: ["cardosolemos312@gmail.com"],
        reply_to: email,
        subject: `Nova mensagem da AGROINOVA - ${nome}`,
        text: [
          "NOVA MENSAGEM RECEBIDA PELO SITE AGROINOVA-ANGOLA",
          "",
          `Nome: ${nome}`,
          `Email: ${email}`,
          "",
          "Mensagem:",
          mensagem,
        ].join("\n"),
        html: `
          <h2>Nova mensagem - AGROINOVA-ANGOLA</h2>
          <p><strong>Nome:</strong> ${limparHTML(nome)}</p>
          <p><strong>Email:</strong> ${limparHTML(email)}</p>
          <hr />
          <h3>Mensagem:</h3>
          <p style="white-space: pre-wrap">${limparHTML(mensagem)}</p>
        `,
      }),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      console.error("Erro Resend:", resultado);

      return NextResponse.json(
        { error: "Falha no envio do email. Verifique a configuração do Resend." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Mensagem enviada com sucesso.",
    });
  } catch (erro) {
    console.error("Erro na API de contacto:", erro);

    return NextResponse.json(
      { error: "Erro interno ao processar a mensagem." },
      { status: 500 }
    );
  }
}