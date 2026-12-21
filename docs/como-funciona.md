# Como o site funciona

## Do arquivo à página

O visitante recebe HTML pronto. Quem monta esse HTML é o Jekyll, antes de
publicar. Veja o caminho da página `/sobre/`:

```
about.md                    o texto da página
  └─ _layouts/page.html       o topo e a chamada final em volta do texto
       └─ _layouts/default.html   o <html>, o menu e o rodapé em volta de tudo
            └─ _site/sobre/index.html   o resultado, que vai para o ar
```

Rode `bundle exec jekyll build` e abra `_site/sobre/index.html` no editor. Compare
com o `about.md`.

## As quatro peças do Jekyll

**Front matter.** É o bloco entre `---` no topo de um arquivo. Guarda os dados da
página:

```yaml
---
permalink: /sobre/
title: Quem somos
---
```

**Liquid.** É a linguagem dos modelos. `{{ }}` escreve um valor e `{% %}` executa
um comando:

```liquid
{{ site.organization.phone }}
{% if page.lead %} ... {% endif %}
```

- `site` lê o `_config.yml`.
- `site.data` lê a pasta `_data/`.
- `page` lê o front matter da página atual.

**Includes.** São pedaços de HTML que várias páginas usam. Funcionam como uma
função com parâmetros:

```liquid
{% include faq.html group="projects" %}
```

**Dados.** As listas ficam em `_data/`, em YAML. Uma atividade nova em
`_data/projects.yml` vira um cartão na página inicial e em `/projetos/`, sem mexer
no HTML.

## O CSS

São três arquivos, nesta ordem:

1. `tokens.css`: cores, tamanhos e espaços, guardados em variáveis.
2. `base.css`: estilos das tags, como `h1`, `p` e `a`.
3. `layout.css`: os blocos do site, como botões, cartões e rodapé.

Quer mudar a cor de destaque do site inteiro? Mude `--color-accent` em
`tokens.css`.

## O JavaScript

O site funciona quase todo sem JavaScript: ele melhora o que o HTML já faz. O
arquivo `assets/js/main.js` é o ponto de partida.

### Componentes

Cada arquivo em `assets/js/components/` cria uma tag HTML nova.

| Tag | O que faz |
|---|---|
| `<site-nav>` | cabeçalho e menu do celular |
| `<ref-image>` | foto com proporção fixa |
| `<faq-item>` | pergunta que abre e fecha |
| `<photo-slider>` | carrossel da página inicial |
| `<photo-gallery>` | fotos do post em tela cheia |

Os três primeiros usam **shadow DOM**, uma área isolada do CSS da página. As
variáveis do `tokens.css` são a exceção e chegam lá dentro. Os dois últimos deixam
as fotos no HTML normal.

O componente só ganha forma quando o JavaScript carrega. Até lá, as regras com
`:not(:defined)` no `layout.css` guardam o espaço dele. Assim a página não pula.

Comece a leitura por `faq-item.js`. É o mais simples.

### Troca de página

O `router.js` intercepta o clique nos links do site, baixa a página nova e troca só
o miolo. O cabeçalho e o rodapé ficam no lugar. Se algo der errado, o navegador abre
o link do jeito normal.

### Tradução

O português está no HTML. O inglês está em `assets/i18n/en.json`. O atributo
`data-i18n` liga os dois:

```html
<a data-i18n="nav.home">Início</a>
```

```json
{ "nav": { "home": "Home" } }
```

Se a chave não existir no `en.json`, o texto continua em português, sem erro.

O nome da chave é montado de dois jeitos. O topo da página (`hero.html`) usa ponto:
`home.heading`. Os outros includes usam `_`: `home.about_title`.

## As fotos

As fotos e os ícones não estão no Git, porque são muitos arquivos pesados. Eles
ficam no Google Cloud Storage, e o endereço está em `attachments_url`, no
`_config.yml`. O caminho `/assets/images/ballet.jpg` vira
`https://storage.googleapis.com/.../images/ballet.jpg`.

## Glossário

- **Build:** gerar o site final a partir dos arquivos do projeto.
- **Deploy:** colocar o site no ar.
- **Design token:** um valor de design com nome, como `--color-accent`.
- **Gem:** uma biblioteca Ruby. O Jekyll é uma gem.
- **i18n:** internacionalização, o suporte a mais de um idioma.
- **Markdown:** um jeito simples de escrever texto que vira HTML.
- **Permalink:** o endereço fixo de uma página.
- **Shadow DOM:** a parte isolada de um componente.
- **Web component:** uma tag HTML criada por você.
- **YAML:** um formato de dados feito para pessoas lerem. Os espaços no começo da
  linha importam.
