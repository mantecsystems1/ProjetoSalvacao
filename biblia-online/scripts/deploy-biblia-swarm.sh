#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO_DIR="$(cd "$PROJECT_DIR/.." && pwd)"

STACK_NAME="${STACK_NAME:-biblia}"
STACK_DIR="${STACK_DIR:-/home/lemuel/stacks/05-apps/biblia}"
STACK_FILE="$STACK_DIR/biblia.yml"
# "server" (padrão): edita o biblia.yml do servidor por regex, como antes.
# "repo": usa docker/swarm/stack.yml do repositório (healthchecks, rollback, importer).
STACK_SOURCE="${STACK_SOURCE:-server}"
REPO_STACK_FILE="$PROJECT_DIR/docker/swarm/stack.yml"
IMPORTS_DIR="${IMPORTS_DIR:-/opt/biblia/imports}"
DOMAIN="${DOMAIN:-biblia.portalmantec.com.br}"

API_IMAGE_REPO="${API_IMAGE_REPO:-mantecsystems/biblia-api}"
WEB_IMAGE_REPO="${WEB_IMAGE_REPO:-mantecsystems/biblia-web}"
IMPORTER_IMAGE_REPO="${IMPORTER_IMAGE_REPO:-mantecsystems/biblia-importer}"
IMAGE_TAG="${IMAGE_TAG:-$(git -C "$REPO_DIR" rev-parse --short=12 HEAD)}"
DRY_RUN="${DRY_RUN:-false}"

API_IMAGE="$API_IMAGE_REPO:$IMAGE_TAG"
WEB_IMAGE="$WEB_IMAGE_REPO:$IMAGE_TAG"
IMPORTER_IMAGE="$IMPORTER_IMAGE_REPO:$IMAGE_TAG"

log() {
  printf '[deploy-biblia] %s\n' "$*"
}

fail() {
  printf '[deploy-biblia] ERRO: %s\n' "$*" >&2
  exit 1
}

require_file() {
  test -f "$1" || fail "arquivo não encontrado: $1"
}

require_dir() {
  test -d "$1" || fail "diretório não encontrado: $1"
}

run_sudo() {
  if [ -w "$(dirname "$IMPORTS_DIR")" ]; then
    "$@"
  else
    sudo -n "$@"
  fi
}

wait_service() {
  local service="$1"
  local expected="$2"
  local attempts="${3:-120}"

  for _ in $(seq 1 "$attempts"); do
    local replicas
    replicas="$(docker service ls --filter "name=${service}" --format '{{.Replicas}}' | head -n 1)"
    if [ "$replicas" = "$expected" ]; then
      log "$service pronto: $replicas"
      return 0
    fi

    docker service ps "$service" --no-trunc --format '{{.Name}} {{.CurrentState}} {{.Error}}' | head -n 5
    sleep 5
  done

  docker service ps "$service" --no-trunc || true
  fail "timeout aguardando $service chegar em $expected"
}

wait_importer() {
  local attempts="${1:-180}"

  for _ in $(seq 1 "$attempts"); do
    local state
    state="$(docker service ps "${STACK_NAME}_importer" --no-trunc --format '{{.CurrentState}} {{.Error}}' | head -n 1 || true)"
    log "importer: ${state:-sem task ainda}"

    if grep -qi '^Complete' <<<"$state"; then
      return 0
    fi

    if grep -Eqi 'Failed|Rejected|Shutdown.*non-zero' <<<"$state"; then
      docker service logs --tail 120 "${STACK_NAME}_importer" || true
      fail "importer falhou: $state"
    fi

    sleep 10
  done

  docker service logs --tail 120 "${STACK_NAME}_importer" || true
  fail "timeout aguardando importer concluir"
}

sync_imports() {
  local tmp
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' RETURN

  log "sincronizando imports para $IMPORTS_DIR"
  tar \
    --exclude='./node_modules' \
    --exclude='./dist' \
    --exclude='./output/import.log' \
    -C "$PROJECT_DIR/imports" \
    -cf "$tmp/imports.tar" \
    .

  run_sudo mkdir -p "$IMPORTS_DIR"
  run_sudo mkdir -p "$IMPORTS_DIR/output"
  run_sudo find "$IMPORTS_DIR" -mindepth 1 -maxdepth 1 ! -name output -exec rm -rf {} +
  run_sudo tar -xf "$tmp/imports.tar" -C "$IMPORTS_DIR"
  run_sudo chown -R "$(id -u):$(id -g)" "$IMPORTS_DIR" || true
}

patch_stack_file() {
  log "atualizando referências da stack $STACK_FILE"
  python3 - "$STACK_FILE" "$API_IMAGE" "$WEB_IMAGE" "$IMPORTER_IMAGE" "$DOMAIN" <<'PY'
from pathlib import Path
import re
import sys

path = Path(sys.argv[1])
api_image = sys.argv[2]
web_image = sys.argv[3]
importer_image = sys.argv[4]
domain = sys.argv[5]

text = path.read_text()
text = re.sub(r"(?m)^(\s*api:\n(?:.*\n)*?\s*image:\s*).+$", rf"\g<1>{api_image}", text, count=1)
text = re.sub(r"(?m)^(\s*web:\n(?:.*\n)*?\s*image:\s*).+$", rf"\g<1>{web_image}", text, count=1)
text = text.replace("https://biblia.portalmantec.com.br", f"https://{domain}")
text = text.replace("Host(`biblia.portalmantec.com.br`)", f"Host(`{domain}`)")
text = re.sub(
    r"DATABASE_URL:\s*postgresql://biblia:[^@\n]+@postgres:5432/biblia_online",
    r"DATABASE_URL: postgresql://biblia:${POSTGRES_PASSWORD}@postgres:5432/biblia_online",
    text,
)

start = text.index("  importer:\n")
end = text.index("\n\nnetworks:", start)
block = f"""  importer:
    image: {importer_image}

    networks:
      - biblia_internal

    environment:
      DATABASE_URL: postgresql://biblia:${{POSTGRES_PASSWORD}}@postgres:5432/biblia_online
      IMPORTS_DIR: /imports

    volumes:
      - /opt/biblia/imports:/imports

    deploy:
      replicas: 0
      restart_policy:
        condition: none
      placement:
        constraints:
          - node.role == manager
          - node.hostname == mantec"""
text = text[:start] + block + text[end:]

path.write_text(text)
PY
}

load_stack_env() {
  set -a
  # shellcheck disable=SC1090
  . "$STACK_DIR/.env"
  set +a
}

require_file "$PROJECT_DIR/docker/backend.Dockerfile"
require_file "$PROJECT_DIR/docker/frontend.Dockerfile"
require_file "$PROJECT_DIR/docker/importer.Dockerfile"
require_file "$PROJECT_DIR/imports/importer.ts"
if [ "$STACK_SOURCE" = "repo" ]; then require_file "$REPO_STACK_FILE"; else require_file "$STACK_FILE"; fi
require_file "$STACK_DIR/.env"
require_dir "$PROJECT_DIR/frontend"
require_dir "$PROJECT_DIR/backend"

log "validando Docker Swarm"
docker info --format '{{.Swarm.LocalNodeState}}' | grep -qx active || fail "Docker Swarm não está ativo neste host"

log "build API: $API_IMAGE"
docker build -f "$PROJECT_DIR/docker/backend.Dockerfile" -t "$API_IMAGE" -t "$API_IMAGE_REPO:latest" "$PROJECT_DIR"

log "build Web: $WEB_IMAGE"
docker build \
  -f "$PROJECT_DIR/docker/frontend.Dockerfile" \
  --build-arg "NEXT_PUBLIC_API_URL=https://$DOMAIN" \
  --build-arg "NEXT_PUBLIC_SITE_URL=https://$DOMAIN" \
  -t "$WEB_IMAGE" \
  -t "$WEB_IMAGE_REPO:latest" \
  "$PROJECT_DIR"

log "build Importer: $IMPORTER_IMAGE"
docker build -f "$PROJECT_DIR/docker/importer.Dockerfile" -t "$IMPORTER_IMAGE" -t "$IMPORTER_IMAGE_REPO:latest" "$PROJECT_DIR"

log "publicando imagens"
if [ "$DRY_RUN" = "true" ]; then
  log "DRY_RUN=true: pulando push das imagens"
else
  docker push "$API_IMAGE"
  docker push "$WEB_IMAGE"
  docker push "$IMPORTER_IMAGE"
  docker push "$API_IMAGE_REPO:latest"
  docker push "$WEB_IMAGE_REPO:latest"
  docker push "$IMPORTER_IMAGE_REPO:latest"
fi

if [ "$DRY_RUN" = "true" ]; then
  dry_tmp="$(mktemp -d)"
  trap 'rm -rf "$dry_tmp"' EXIT
  mkdir -p "$dry_tmp/stack" "$dry_tmp/imports"
  [ "$STACK_SOURCE" = "repo" ] || cp "$STACK_FILE" "$dry_tmp/stack/biblia.yml"
  STACK_FILE="$dry_tmp/stack/biblia.yml"
  IMPORTS_DIR="$dry_tmp/imports"
fi

sync_imports

if [ "$STACK_SOURCE" = "repo" ]; then
  # Stack versionada no repositório: as imagens e o diretório de imports entram
  # por variável de ambiente, sem editar arquivo no servidor.
  log "usando a stack do repositório: $REPO_STACK_FILE"
  STACK_FILE="$REPO_STACK_FILE"
  load_stack_env
  export API_IMAGE WEB_IMAGE IMPORTER_IMAGE IMPORTS_DIR DOMAIN
else
  ts="$(date +%Y%m%d%H%M%S)"
  cp "$STACK_FILE" "$STACK_FILE.bak-$ts"
  patch_stack_file
  load_stack_env
fi

log "validando stack"
docker stack config -c "$STACK_FILE" >/dev/null

if [ "$DRY_RUN" = "true" ]; then
  log "DRY_RUN=true: stack validada; pulando deploy/importer/reindexação"
  exit 0
fi

log "aplicando stack $STACK_NAME"
docker stack deploy --with-registry-auth -c "$STACK_FILE" "$STACK_NAME"
wait_service "${STACK_NAME}_postgres" "1/1" 120
wait_service "${STACK_NAME}_meilisearch" "1/1" 120
wait_service "${STACK_NAME}_api" "2/2" 180
wait_service "${STACK_NAME}_web" "2/2" 180

log "executando importador"
docker service scale "${STACK_NAME}_importer=0" >/dev/null || true
sleep 5
docker service scale "${STACK_NAME}_importer=1" >/dev/null
wait_importer 180
docker service scale "${STACK_NAME}_importer=0" >/dev/null

log "reiniciando API para reindexar conteúdo importado"
docker service update --force "${STACK_NAME}_api" >/dev/null
wait_service "${STACK_NAME}_api" "2/2" 180

log "deploy concluído"
