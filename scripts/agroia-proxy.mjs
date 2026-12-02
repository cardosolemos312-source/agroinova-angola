import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { timingSafeEqual } from "node:crypto";

const envPath = path.resolve(process.cwd(), ".env.local");

if (!fs.existsSync(envPath)) {
  throw new Error("Ficheiro .env.local nao encontrado.");
}

const envText = fs.readFileSync(envPath, "utf8");
const match = envText.match(/^AGROIA_MODEL_TOKEN=(.*)$/m);
const TOKEN = match?.[1]?.trim();

if (!TOKEN || TOKEN.length < 64) {
  throw new Error("Token AGROIA_MODEL_TOKEN ausente ou invalido.");
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ sucesso: true, servico: "AGROIA Proxy" }));
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/chat") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const received = Buffer.from(
    (req.headers.authorization || "").replace(/^Bearer /, "")
  );
  const expected = Buffer.from(TOKEN);

  const autorizado =
    received.length === expected.length &&
    timingSafeEqual(received, expected);

  if (!autorizado) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ erro: "Nao autorizado" }));
    return;
  }

  let body = "";
  let tamanho = 0;

  req.on("data", chunk => {
    tamanho += chunk.length;
    if (tamanho > 2 * 1024 * 1024) {
      res.writeHead(413);
      res.end("Pedido demasiado grande");
      req.destroy();
      return;
    }
    body += chunk.toString("utf8");
  });

  req.on("end", async () => {
    if (res.writableEnded) return;

    try {
      JSON.parse(body);

      const resposta = await fetch(
        "http://127.0.0.1:11434/api/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal: AbortSignal.timeout(115000)
        }
      );

      const texto = await resposta.text();
      res.writeHead(resposta.status, {
        "Content-Type": "application/json; charset=utf-8"
      });
      res.end(texto);
    } catch (error) {
      console.error("Erro no proxy AGROIA:", error.message);
      if (!res.headersSent) {
        res.writeHead(502, { "Content-Type": "application/json" });
      }
      res.end(JSON.stringify({
        erro: "O servico local de inteligencia artificial nao respondeu."
      }));
    }
  });
});

server.listen(11435, "127.0.0.1", () => {
  console.log("Proxy AGROIA activo em 127.0.0.1:11435");
});