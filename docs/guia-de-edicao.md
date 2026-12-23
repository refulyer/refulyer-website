# Guia de edição

Receitas para as mudanças mais comuns. Deixe o `bundle exec jekyll serve --port 6223`
ligado e confira o resultado no navegador.

## Mudar o texto de uma página

| Página | Arquivo |
|---|---|
| Início | `index.md` |
| `/sobre/` | `about.md` |
| `/projetos/` | `projects.md` |
| `/como-ajudar/` | `support.md` |
| `/blog/` | `blog.md` |
| `/contato/` | `contact.md` |

O título e a frase de abertura ficam no front matter (`heading` e `lead`). O resto
fica no corpo do arquivo.

Depois, mude a tradução em `assets/i18n/en.json`. Para achar a chave, procure o
`data-i18n` do texto no HTML da página.

## Mudar telefone, endereço, horário ou conta

Mude em `organization:`, no `_config.yml`, e reinicie o Jekyll. Alguns desses dados
também aparecem escritos em outros arquivos. Procure o valor antigo antes de terminar:

```bash
git grep "99718"
```

- **Telefone:** mude `phone` e `phone_e164`. O segundo é usado nos links.
- **Endereço e telefone:** também estão no `en.json`.
- **Horário:** também está em `projects.md`, `support.md` e no `en.json`.
- **Texto "quem somos":** está em `about:`, no `_config.yml`, em `about.md` e no `en.json`.

## Mudar o menu

Edite `_data/navigation.yml`. O `url` precisa ser igual ao `permalink` da página.

## Mudar a equipe

Os nomes aparecem no fim de `/sobre/`. Edite `_data/team.yml`. A diretoria e o conselho seguem a última ata. Publique só o
nome e o cargo, com autorização da pessoa, e nunca o CPF.

## Mudar uma atividade

Edite `_data/projects.yml`. Estes campos são opcionais e aparecem no cartão quando
existem:

```yaml
  summary: Aulas para quem está começando.
  audience: A partir de 7 anos
  schedule: Terças e quintas, 18h
```

## Mudar uma pergunta frequente

Edite `_data/faq.yml`. A tradução usa as chaves em `i18n_q` e `i18n_a`.

## Criar um post

Crie `_posts/AAAA-MM-DD-titulo-do-post.md`:

```markdown
---
title: "Festa de Natal"
date: 2026-12-20 15:00:00 -0300
excerpt: "Uma frase que resume o post."
---

O texto do post.
```

Um post com data no futuro não aparece. Os posts pedem aos buscadores para não
mostrá-los nos resultados.

## Trocar ou adicionar uma foto

Antes de tudo: **fotos em que dá para reconhecer alguém precisam de autorização
assinada**. No caso de crianças e adolescentes, quem assina é o responsável.
Confira também se não aparecem nomes em camisas, crachás ou certificados.

As fotos do site ficam no Cloud Storage. Para testar uma foto nova sem enviar nada:

1. Coloque o arquivo em `assets/images/`. O Git ignora as fotos dessa pasta.
2. Crie o arquivo `_config.dev.yml` com esta linha:

   ```yaml
   attachments_url: "/assets"
   ```

3. Ligue o Jekyll com os dois arquivos de configuração:

   ```bash
   bundle exec jekyll serve --port 6223 --config _config.yml,_config.dev.yml
   ```

As outras fotos das páginas vão dar lugar a um aviso. É normal, porque elas não estão
no seu computador.

Para publicar, peça a quem cuida do site para enviar a foto
([manutenção](manutencao.md)). Escreva um `alt` que descreva a imagem: ele é lido
para quem não enxerga a foto.

## Mudar cores, letras e espaços

Edite `assets/css/tokens.css`. Se mudar uma cor de texto, confira o contraste no
[WebAIM](https://webaim.org/resources/contrastchecker/). O mínimo é 4,5:1.

## Criar uma página

1. Crie `nome-da-pagina.md`, com `permalink`, `title` e `heading` no front matter.
2. Adicione em `_data/navigation.yml`, se ela for para o menu.
3. Traduza em `assets/i18n/en.json`.

O nome do arquivo é em inglês e o endereço, em português: `about.md` e `/sobre/`.
