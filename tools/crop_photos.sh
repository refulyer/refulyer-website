#!/usr/bin/env bash
# Recorta as fotos originais de _photos/ nos tamanhos usados pelo site.
# Cada recorte foi escolhido à mão, para manter os rostos no quadro.
# Só funciona no macOS (usa o sips). A pasta _photos/ não está no Git, então
# você só consegue rodar se tiver as fotos originais.
# Depois de recortar, envie os arquivos ao Cloud Storage (docs/manutencao.md).

# Para no primeiro erro, em vez de continuar com arquivos pela metade.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC=_photos
QUALITY=72

# crop <origem> <destino> <altura> <largura> <distância do topo> <distância da esquerda> <lado maior>
crop() {
  local src="$SRC/$1.jpg" dest="$2"
  mkdir -p "$(dirname "$dest")"
  # Em dois passos: em um só, o sips não segue a ordem recortar e depois reduzir.
  sips -c "$3" "$4" --cropOffset "$5" "$6" "$src" --out "$dest" >/dev/null
  sips -s format jpeg -s formatOptions "$QUALITY" -Z "$7" "$dest" >/dev/null
  echo "$dest"
}

# Carrossel da página inicial: proporção 5:4.
SLIDES=assets/images/slides
crop passeio-grupo                  $SLIDES/01-passeio-grupo.jpg                   963 1204   0  76 1200
crop capoeira-cumbes                $SLIDES/02-capoeira-cumbes.jpg                 960 1200   0  40 1200
crop ballet                         $SLIDES/03-ballet.jpg                          998 1247 806   0 1200
crop muay-thai                      $SLIDES/04-muay-thai.jpg                       963 1204   0  38 1200
crop consciencia-negra-certificados $SLIDES/05-consciencia-negra-certificados.jpg  960 1200   0  40 1200
crop festa-colagem                  $SLIDES/06-festa-colagem.jpg                   864 1080 440   0 1200
crop mural-das-artes                $SLIDES/07-mural-das-artes.jpg                 963 1204   0  38 1200
crop sonic                          $SLIDES/08-sonic.jpg                           720  900 230   0 1200
crop trofeu-consciencia-negra       $SLIDES/09-trofeu-consciencia-negra.jpg        768  960 180   0 1200

# Cartões das atividades: proporção 16:10.
crop capoeira-cumbes assets/images/project-capoeira.jpg   800 1280 150 0 1200
crop muay-thai       assets/images/project-muay-thai.jpg  800 1280 120 0 1200
crop ballet          assets/images/project-ballet.jpg     779 1247 900 0 1200
crop mural-das-artes assets/images/project-drawing.jpg    800 1280  40 0 1200

# Fotos das páginas Projetos e Como ajudar.
crop consciencia-negra-certificados assets/images/projects-enrolment.jpg   960 1280    0   0 1200
crop festa-colagem                  assets/images/support-donations.jpg    810 1080  451   0 1200
