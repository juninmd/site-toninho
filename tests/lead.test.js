// O pedido de orçamento chega pelo WhatsApp; o envio pelo site só conta quando o servidor confirma.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({
  window: {},
  document: { addEventListener() {} },
  AbortSignal,
});
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8"), context);

const lead = (fields) => new Map(Object.entries(fields));

test("a mensagem leva tudo o que a pessoa preencheu", () => {
  const text = context.buildLeadMessage(
    lead({ nome: "Ana", evento: "Casamento", data: "2027-05-08", local: "Franca-SP", orcamento: "Outro Valor", pacote: "Cinema", sonho: "Luz natural", origem: "Outro", mensagem: "Aceita pets?" }),
  );
  for (const part of ["Ana", "Casamento", "2027-05-08", "Franca-SP", "Outro Valor", "Cinema", "Luz natural", "Aceita pets?"]) {
    assert.ok(text.includes(part), part);
  }
});

test("campos opcionais vazios não viram linha na mensagem", () => {
  const text = context.buildLeadMessage(lead({ nome: "Ana", evento: "15 anos", data: "", local: " " }));
  assert.equal(text, "Olá, sou *Ana*. Gostaria de uma proposta VIP para *15 anos*.\n\n📅 Data: *Data a definir*\n📍 Local: *Local a definir*");
});

test("só diz que o site recebeu quando o servidor confirma", async () => {
  const answer = (status) => async () => ({ ok: status < 400, status });
  assert.equal(await context.sendToNetlify("nome=Ana", answer(200)), true);
  assert.equal(await context.sendToNetlify("nome=Ana", answer(405)), false);
  assert.equal(await context.sendToNetlify("nome=Ana", async () => { throw new TypeError("sem rede"); }), false);
});
