// Avaliação só entra no site com a fonte: selo, nota ou link que não leva a uma avaliação real enganam quem contrata.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const testimonials = html.slice(
  html.indexOf('id="depoimentos"'),
  html.indexOf('id="contato"'),
);

test("nenhum selo ou nota do Google sem link para a avaliação", () => {
  assert.doesNotMatch(html, /Avaliação Verificada|Verificado pelo Google/i);
  assert.doesNotMatch(html, /(5 estrelas|nota máxima) no google/i);
});

test("nenhum link com identificador de exemplo", () => {
  assert.doesNotMatch(html, /YOUR_[A-Z_]+/);
});

test("depoimentos não usam foto de banco de imagens como rosto de cliente", () => {
  assert.ok(testimonials.includes("<blockquote"), "a seção mudou de lugar?");
  assert.doesNotMatch(testimonials, /unsplash\.com/);
});
