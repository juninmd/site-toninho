// Regras do formulário de orçamento: telefone que recebe WhatsApp, data que ainda não passou e faixas que cobrem os pacotes.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const html = read("index.html");
const context = vm.createContext({ window: {}, document: { addEventListener() {} } });
vm.runInContext(read("script.js"), context);

const phoneField = /<input[^>]*name="whatsapp"[^>]*>/.exec(html)[0];
const pattern = new RegExp(`^(?:${/pattern="([^"]+)"/.exec(phoneField)[1]})$`, "v");
const accepts = (typed) => pattern.test(context.formatPhone(typed));

test("telefone: aceita celular e fixo com DDD, inclusive colado com +55", () => {
  for (const typed of ["16999998888", "(16) 99999-8888", "+55 16 99999-8888", "1637221234"]) assert.ok(accepts(typed), typed);
  assert.equal(context.formatPhone("+55 16 99999-8888"), "(16) 99999-8888");
});

test("telefone: recusa número incompleto, sem DDD ou com letras", () => {
  for (const typed of ["", "1", "16", "16999", "999998888", "16 9999-888", "abc", "0099999-8888"]) assert.ok(!accepts(typed), typed);
});

test("data de hoje segue o relógio local, também à noite", () => {
  assert.equal(context.todayISO(new Date(2026, 11, 24, 23, 30)), "2026-12-24");
  assert.equal(context.todayISO(new Date(2027, 0, 5)), "2027-01-05");
});

test("cada pacote cabe em exatamente uma faixa de investimento", () => {
  const prices = [...html.matchAll(/"price": "([\d.]+)"/g)].map((m) => Number(m[1]));
  const select = html.slice(html.indexOf('name="orcamento"'), html.indexOf('name="pacote"'));
  const values = [...select.matchAll(/value="([^"]*R\$[^"]*)"/g)].map((m) => m[1]);
  const ranges = values.map((value) => {
    const [a, b] = [...value.matchAll(/R\$ ([\d.]+)/g)].map((m) => Number(m[1].replace(".", "")));
    if (value.startsWith("Até")) return [0, a];
    return value.startsWith("Acima") ? [a, Infinity] : [a, b];
  });
  assert.equal(prices.length, 3);
  for (const price of prices) assert.equal(ranges.filter(([min, max]) => price > min && price <= max).length, 1, `R$ ${price}`);
});
