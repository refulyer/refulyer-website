# Como contribuir

Toda ajuda é bem-vinda, inclusive a primeira da sua vida.

## Passo a passo

1. Faça um **fork**: o botão no topo da página do projeto no GitHub cria a sua cópia.
2. Baixe a sua cópia e rode o site, como explica o [README](README.md).
3. Crie uma **branch**, para separar a sua mudança:

   ```bash
   git switch -c corrige-texto-sobre
   ```

4. Faça a mudança e confira no navegador.
5. Salve em um **commit** e envie:

   ```bash
   git add about.md
   git commit -m "📝 corrige o texto da página sobre"
   git push -u origin corrige-texto-sobre
   ```

6. Abra um **pull request** no GitHub e conte o que mudou e por quê.

O emoji no começo do commit segue o [gitmoji](https://gitmoji.dev/): ✨ novidade,
🐛 correção, 📝 texto, ♻️ reorganização.

## Combinados

- Nomes de arquivos, variáveis e funções em inglês.
- Comentários e documentação em português.
- O comentário explica o **porquê**. O código já mostra o que faz.
- Sem framework e sem biblioteca nova. Se achar que precisa, abra uma issue antes.
- Nunca envie senhas, documentos ou dados pessoais. O repositório é público, e o que
  entra no histórico do Git é difícil de tirar.

## Antes de abrir o pull request

- [ ] `bundle exec jekyll build` termina sem erro
- [ ] A página funciona em uma janela estreita, do tamanho de um celular
- [ ] Dá para usar só com o teclado (Tab, Enter e setas)
- [ ] A versão em inglês também foi atualizada

## Exercícios

Faça na sua cópia, para praticar. Para desfazer, use `git restore <arquivo>`.
Os marcados com ⭐ melhoram o site de verdade e podem virar um pull request.

### Fácil

1. **Mude a cor do site.** Troque `--color-accent` em `assets/css/tokens.css`. O que
   mudou junto?
2. **Adicione uma pergunta** em `_data/faq.yml`, sem as chaves `i18n_*`. Troque o site
   para inglês. O que acontece com ela?
3. **Preencha um cartão.** Coloque `audience` e `schedule` em uma atividade de
   `_data/projects.yml`. Depois ache, em `_includes/projects.html`, a linha que mostra
   esses campos.

### Médio

4. **Traduza a pergunta** do exercício 2, com chaves novas em `assets/i18n/en.json`.
5. **Crie a página `/parceiros/`** e coloque no menu, nos dois idiomas.
6. ⭐ **Melhore o contraste.** O texto de `.section__label` sobre o fundo de
   `.section--alt` tem contraste de 4,27:1. O mínimo recomendado é 4,5:1. Os arquivos
   são `tokens.css` e `layout.css`.

### Difícil

7. ⭐ **Acabe com a repetição.** O cartão de post está em `blog.md` e em
   `_includes/news-preview.html`. Crie `_includes/post-card.html` e use nos dois, sem
   mudar o visual. Só o blog mostra o resumo e o número de fotos.
8. ⭐ **Conserte o botão Voltar.** Role o `/blog/` até o meio, abra outra página e
   volte. O site perde a posição da rolagem. O código está em `assets/js/router.js`.
   Dica: pesquise `history.scrollRestoration`.
