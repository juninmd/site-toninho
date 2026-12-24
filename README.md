<div align="center">

# 🌐 Site Toninho

**Landing page do Toninho Fotos e Filmagens, para casamentos e eventos em Franca-SP.**<br/>
Site estático em HTML, CSS e JavaScript puros, com deploy em GitHub Pages e fallback Netlify.

[![Validate](https://img.shields.io/github/actions/workflow/status/juninmd/site-toninho/validate.yml?branch=master&style=for-the-badge&label=validate)](https://github.com/juninmd/site-toninho/actions/workflows/validate.yml)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br/>

<img src=".github/assets/home-hero.png" alt="Tela inicial do site com o título 'Fotógrafo de Casamento', botões de contato pelo WhatsApp e o menu de navegação" width="860" />

</div>

## 📝 Descrição

Este é o site oficial do Toninho, com foco em performance, acessibilidade, SEO e conversão. A página apresenta portfólio de casamentos, vídeos e ensaios, informações sobre pacotes/investimento e múltiplos pontos de contato.

Seções da página (`index.html`): hero (vídeo e imagem), sobre, portfólio interativo (álbum 3D + filtros + lightbox), CTA do portfólio, como funciona (processo em 4 etapas), serviços e pacotes de investimento, depoimentos, formulário de contato multi-etapas e FAQ.

## 🛠️ Tech Stack

- **Linguagens**: HTML5, CSS3, JavaScript (ES6+), sem framework e sem bundler.
- **Estilização**: CSS puro (`custom.css`, `hero-cinema.css`, `album.css`).
- **Build**: `npm run build` copia os arquivos públicos da raiz para `dist/` (script `build` do `package.json`).
- **Testes**: `npm test` executa `html-validate index.html`, `node test-offers.js` (sem urgência falsa) e `node test-docs.js` (garante que todo `.js`, `.css` e `.html` da raiz está documentado neste README).
- **Deploy**: GitHub Pages (workflow `.github/workflows/pages.yml` publica o site) e fallback Jamstack via Netlify (`netlify.toml`, `_headers`, `_redirects`).

## ⚙️ Configuração

Para alterar informações essenciais do site:

- **WhatsApp**:
  - Lógica principal e envios via JS: altere `CONFIG.whatsappNumber` em `script.js` (padrão: `5516999999999`).
  - Links estáticos no HTML: altere as URLs `https://wa.me/5516999999999` em `index.html`.
  - Redirecionamento `/whatsapp`: altere em `_redirects`.
- **Endereço e Contato**: altere as menções de endereço, telefone e cidade (Franca-SP) em `index.html`.
- **IDs de Tracking (Analytics / Pixel)**:
  - Google Analytics (`gtag`): substitua `G-XXXXXXXXXX` no `<head>` de `index.html`.
  - Meta Pixel (`fbq`): substitua `XXXXXXXXXXXXXXXX` no `<head>` de `index.html`.

> Os IDs acima são placeholders; configure os valores reais antes de publicar em produção.

## 📁 Arquitetura de Arquivos

| Arquivo / Diretório | Descrição |
| :--- | :--- |
| `index.html` | Página principal e estrutura completa da landing page |
| `custom.css` | Estilos globais, layout, cards, FAQ e UI da landing page |
| `hero-cinema.css` | Estilos da abertura "cinema" do hero (barras, grão, timecode) |
| `album.css` | Estilos do álbum 3D e da galeria do portfólio |
| `script.js` | Filtros do portfólio, lightbox, formulário multi-etapas e integração com WhatsApp |
| `hero-cinema.js` | Animações decorativas do hero (palavras, grão, timecode), desligadas com `prefers-reduced-motion` |
| `album.js` | Monta o álbum 3D a partir dos cards do portfólio e controla a alternância com a galeria |
| `captions.vtt` | Legendas para o vídeo do hero |
| `fotoAntonio.jpg` | Foto de perfil usada na seção Sobre, no formulário e como poster do vídeo |
| `video.mp4` | Vídeo de fundo do hero (H.264, sem áudio, `faststart`) |
| `netlify.toml` | Configuração de deploy Netlify (`npm run build`, publish `dist`) |
| `_headers` | Cabeçalhos HTTP do Netlify (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `X-XSS-Protection`) |
| `_redirects` | Regras de redirecionamento do Netlify (ex.: `/whatsapp`) |
| `sitemap.xml` | Mapa do site para SEO |
| `robots.txt` | Regras de indexação para rastreadores |
| `.htmlvalidate.json` | Configuração do `html-validate` com regras ajustadas para o HTML da página |
| `package.json` | Scripts `build` e `test` e dependência `html-validate` |
| `package-lock.json` | Lockfile exato das dependências npm |
| `test-docs.js` | Teste que exige a documentação de todo `.js`, `.css` e `.html` da raiz neste README |
| `test-offers.js` | Teste que reprova contagem regressiva falsa, "restam poucas vagas" e ofertas de anos passados |
| `AGENTS.md` | Instruções do projeto para agentes e convenções de código |
| `.github/workflows/validate.yml` | Validação em PRs e pushes (workflow reusable `juninmd/base-actions`) |
| `.github/workflows/pages.yml` | Em push em `master` ou `workflow_dispatch`: publica o conteúdo do repositório no GitHub Pages (`upload-pages-artifact` + `deploy-pages`) |
| `.github/workflows/sast.yml` | SAST reusable (`juninmd/base-actions`) em push |
| `.github/workflows/security.yml` | Security scan reusable (`juninmd/base-actions`) em push |
| `.github/workflows/comments-scan.yml` | Scan reusable de segredos em issues, PRs, reviews e comentários (`juninmd/base-actions`) |
| `.github/workflows/release-drafter.yml` + `.github/release-drafter.yml` | Atualização automática do rascunho de release |
| `docs/evidence/` | Capturas de evidência visual de validações |
| `LICENSE` | Licença MIT |
| `SEO_KEYWORDS.md` | Referência de palavras-chave e diretrizes de SEO |

## 🚀 Como Visualizar e Rodar Localmente

> ⚠️ **Importante**: abrir `index.html` via `file://` impede o envio do formulário (`fetch("/")`) e o comportamento de navegação. Use um servidor HTTP local. O envio real do formulário depende do Netlify Forms (`data-netlify="true"`); localmente o `fetch` pode falhar e o site cai no fallback do WhatsApp.

### 1. Clonar o repositório

```bash
git clone https://github.com/juninmd/site-toninho.git
cd site-toninho
```

### 2. Instalar dependências e validar

```bash
npm ci          # instala versões exatas do package-lock.json
npm test        # html-validate index.html + test-docs.js + test-offers.js
npm run build   # gera dist/ com os arquivos públicos
```

### 3. Servir localmente

```bash
python3 -m http.server 8080
# ou, usando o build:
cd dist && python3 -m http.server 8080
```

Abra [http://localhost:8080](http://localhost:8080) no navegador.

## 🧪 Desenvolvimento e Testes

```bash
npm run build    # copia os arquivos públicos para dist/
npm test         # html-validate, test-docs.js e test-offers.js
```

- `npm test` falha se `index.html` tiver erro de HTML ou se algum `.js`, `.css` ou `.html` da raiz não for citado neste README.
- Nenhum teste E2E/Playwright está versionado neste repositório; validações visuais podem ser feitas com Chromium/Playwright localmente ou pelas evidências em `docs/evidence/`.

## 📦 Deployment e Arquitetura

1. **GitHub Pages (workflow versionado)**:
   - `.github/workflows/pages.yml` roda em push na branch `master` e em `workflow_dispatch`.
   - Faz checkout, configura o Pages (`actions/configure-pages`), publica o artefato do repositório com `actions/upload-pages-artifact` e faz o deploy via `actions/deploy-pages`.
   - A validação (`npm test`) roda no workflow separado `.github/workflows/validate.yml` em pushes e pull requests.
   - URL de produção: https://site-toninho.antonio-code.duckdns.org

2. **Netlify (fallback estático)**:
   - `netlify.toml` define `command = "npm run build"` e `publish = "dist"`.
   - `_headers`, `_redirects` e o formulário com `data-netlify="true"` são lidos pelo Netlify.

```mermaid
flowchart LR
    A[pull request / push] --> B[.github/workflows/validate.yml]
    B --> C[npm test: html-validate + test-docs]
    D[push em master] --> E[.github/workflows/pages.yml]
    E --> F[checkout + configure-pages + upload-pages-artifact]
    F --> G[deploy-pages no GitHub Pages]
    D --> H[.github/workflows/security.yml + sast.yml]
```

## 🔧 Troubleshooting

- **Formulário de contato falha ao enviar**:
  - *Causa*: página aberta via `file://` ou hospedagem sem suporte a Netlify Forms.
  - *Solução*: sirva via HTTP; em produção use Netlify ou adapte o endpoint do `fetch("/")` em `script.js`. O site já abre o WhatsApp como fallback.
- **Erro `address already in use` na porta 8080**:
  - *Causa*: outro processo já escuta na porta.
  - *Solução*: use outra porta (`python3 -m http.server 8081`) ou encerre o processo com `kill $(lsof -t -i :8080)`.
- **Falha no teste de documentação (`npm test`)**:
  - *Causa*: novo arquivo `.js`, `.css` ou `.html` na raiz não citado neste README.
  - *Solução*: adicione o arquivo à seção "Arquitetura de Arquivos".
- **Ícones ou imagens remotas não carregam**:
  - *Causa*: o site depende de Font Awesome (cdnjs), Google Fonts e imagens do Unsplash.
  - *Solução*: verifique a conexão/bloqueadores; para produção, considere hospedar esses assets localmente.
