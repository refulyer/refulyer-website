# refulyer.com.br

Site do **Núcleo Social e Cultural Refulyer**, uma ONG de Guapimirim (RJ) que
oferece atividades gratuitas desde 2002: capoeira, muay thai, ballet e desenho.

O site é feito com HTML, CSS e JavaScript puros, sem framework. O
[Jekyll](https://jekyllrb.com/) junta os textos e os modelos e gera as páginas.

Está começando a programar? Este projeto é um bom lugar para praticar. O código
tem comentários em português, e o [CONTRIBUTING.md](CONTRIBUTING.md) tem uma
lista de exercícios.

## Rodar no seu computador

Você precisa do [Git](https://git-scm.com/) e do
[Ruby 3.3](https://www.ruby-lang.org/pt/documentation/installation/). O Ruby que
já vem no macOS é antigo e não funciona.

```bash
git clone https://github.com/refulyer/refulyer-website.git
cd refulyer-website

# O Bundler instala as bibliotecas do projeto dentro da pasta vendor/
gem install bundler
bundle config set --local path vendor/bundle
bundle install

# Liga o site
bundle exec jekyll serve --port 6223
```

Abra <http://localhost:6223>. Mude um texto em `about.md`, salve e recarregue a
página para ver a diferença. Para desligar, use `Ctrl+C`.

### Deu erro?

- **Erro de versão no `bundle install`:** confira se `ruby -v` mostra 3.3.
- **"Address already in use":** a porta está ocupada. Troque 6223 por outro número.
- **Mudou o `_config.yml` e nada aconteceu:** desligue e ligue o Jekyll de novo.
- **As fotos não aparecem:** elas vêm da internet. Confira a sua conexão.

## Onde fica cada coisa

```
index.md, about.md...   as páginas do site
_config.yml             configurações e dados da ONG
_data/                  listas: menu, atividades, perguntas, números, fotos
_posts/                 posts do blog
_layouts/               o esqueleto das páginas
_includes/              pedaços de HTML reaproveitados
assets/css/             a aparência
assets/js/              o comportamento
assets/i18n/en.json     a tradução para o inglês
tools/                  scripts de manutenção
docs/                   a documentação
_site/                  o site gerado (não edite, o Jekyll recria)
```

## Para ler depois

1. [Como o site funciona](docs/como-funciona.md)
2. [Guia de edição](docs/guia-de-edicao.md): receitas para mudar textos, menu, fotos e cores
3. [Como contribuir](CONTRIBUTING.md), com exercícios
4. [Manutenção](docs/manutencao.md): fotos, importação do blog e publicação

## Publicação

Todo push na branch `main` vai para o ar pelo GitHub Actions
([pages.yml](.github/workflows/pages.yml)).

## Licença

O código é de [Felipe Lima (@flplima)](https://github.com/flplima) e usa a
[licença MIT](LICENSE): você pode usar, mudar e compartilhar, desde que mantenha o
aviso de copyright.

**A licença não vale para o conteúdo da ONG:** fotos, logo, textos das páginas e posts
do blog. Eles pertencem ao Núcleo Social e Cultural Refulyer e só podem ser reutilizados
com autorização.
