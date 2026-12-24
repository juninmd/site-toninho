// Impede a volta de urgência falsa: prazo que recomeça a cada visita e vagas ou promoções de um ano que já passou.
const fs = require('fs');
const path = require('path');

const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
const html = read('index.html');
const problems = [];

if (/countdown/i.test(html) || /countdown/i.test(read('script.js'))) problems.push('contagem regressiva sem prazo real');
if (/restam (apenas |poucas )/i.test(html)) problems.push('aviso de poucas vagas sem fonte');

const thisYear = new Date().getFullYear();
for (const [, sentence, year] of html.matchAll(/((?:promoção|vagas|datas|semestre)[^<.]*?(20\d\d))/gi)) {
  if (Number(year) < thisYear) problems.push(`oferta de ano passado: "${sentence.trim()}"`);
}

if (problems.length > 0) {
  console.error('Offers Test Failed!');
  problems.forEach((p) => console.error(` - ${p}`));
  process.exit(1);
}
console.log('Offers Test Passed: nenhuma urgência falsa ou oferta vencida em index.html.');
