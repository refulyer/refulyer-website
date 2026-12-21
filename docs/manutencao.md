# Manutenção

Tarefas de quem cuida do site. Para mudar textos e estilos, você não precisa disto.

## Enviar fotos

Precisa de acesso ao bucket no Google Cloud.

```bash
gcloud storage cp assets/images/<arquivo>.jpg \
  gs://refulyer-website-attachments/images/ \
  --cache-control="public, max-age=31536000, immutable"
```

O navegador guarda cada foto por um ano. Para trocar uma foto, envie com um nome novo
e atualize o nome no site.

Tirar uma foto de uma página não apaga o arquivo do bucket. Para que ninguém mais
abra o endereço dela, apague o arquivo também.

Use JPG com até 1600px de largura e qualidade entre 75 e 80.

| Arquivo | Onde aparece | Proporção |
|---|---|---|
| `logo.png` | cabeçalho | 1400×687, fundo transparente |
| `slides/*.jpg` | carrossel da página inicial | 5:4 |
| `project-*.jpg` | cartões das atividades | 16:10 |
| `projects-enrolment.jpg` | `/projetos/` | 4:3 |
| `support-donations.jpg` | `/como-ajudar/` | 4:3 |

Menos o logo, todas são recortes das fotos originais em `_photos/`, que não está no
Git. Para refazer, mude os números em `tools/crop_photos.sh` e rode o script (só no
macOS).

## Importar o blog antigo

Os posts até 2015 vieram de dois blogs no Blogger. A importação já foi feita. **Rodar de
novo sobrescreve os posts, inclusive o que foi editado ou removido à mão.**

```bash
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
.venv/bin/python tools/import_blogger.py --takeout "<pasta do Takeout>"
```

O script salva as fotos com no máximo 1000px. Para mudar o tamanho, leia o comentário
em `MAX_EDGE`, no topo do script.

Revise todas as fotos antes de enviar. O script não sabe se uma foto mostra o nome de
uma criança.

## Publicação e domínio

- Todo push na `main` publica o site. Acompanhe na aba Actions do GitHub.
- O arquivo `CNAME` diz ao GitHub Pages qual é o domínio.
- O que está em `exclude:`, no `_config.yml`, não vai para o ar. **Criou um arquivo que
  não faz parte do site? Coloque ali.**

## Ver o site gerado sem o Jekyll

O `serve.js` mostra a pasta `_site/` usando só o Node.js:

```bash
bundle exec jekyll build
node serve.js
```

A porta é a 6223. Para trocar, use `PORT=8000 node serve.js`.

## Serviços de fora

- **Google Fonts:** as letras Fraunces e Inter.
- **Google Maps:** o mapa em `/contato/`.
- **Facebook e Instagram:** os quadros no fim das páginas. O quadro do perfil do
  Instagram não é documentado e pode parar de funcionar.

## Falta confirmar com a ONG

- Horários e faixas de idade das quatro atividades. Quando chegarem, entram em
  `_data/projects.yml`.
