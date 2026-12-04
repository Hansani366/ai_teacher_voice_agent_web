#!/bin/sh
# Runs on the server. The deploy job in .gitlab-ci.yml copies this file and
# docker-compose.yml to the app folder. Then it runs:
#
#   sh remote_deploy.sh <app folder> <docker hub namespace> <release tag>
#
# You can also run it by hand on the server to roll back to an older tag.
#
# The server keeps its own .env and vertex_ai_service_account_key.json
# (docs/deployment_guide.md section 3). This script never changes them.
# It touches only this app. It never runs `docker system prune`.
set -eu

APP_DIR="${1:?Give the app folder}"
NAMESPACE="${2:?Give the Docker Hub namespace}"
APP_TAG="${3:?Give the release tag, for example v1.0.0-alpha.1}"
cd "$APP_DIR"

if [ ! -f .env ]; then
  echo "No .env in $APP_DIR. Create it from sample.env first (deployment guide section 3)."
  exit 1
fi
if [ ! -f vertex_ai_service_account_key.json ]; then
  echo "No vertex_ai_service_account_key.json in $APP_DIR (deployment guide section 3)."
  exit 1
fi

# Keep the last release so a manual rollback knows what ran before
if [ -f release.env ]; then
  cp release.env release.env.previous
fi

# The images and the tag of this release. Compose reads it after .env.
cat > release.env <<EOF
API_IMAGE=$NAMESPACE/ai-teacher-api
AGENT_IMAGE=$NAMESPACE/hutch-ai-teacher-sinhala-agent
WEB_IMAGE=$NAMESPACE/ai-teacher-web
APP_TAG=$APP_TAG
EOF

compose() {
  docker compose --env-file .env --env-file release.env "$@"
}

echo "Deploying $APP_TAG"

# Pull only the images of this release. The database image is pinned in the compose file.
compose pull api agent web
# The deploy job logged in to Docker Hub before this script. Log out after the pull
# so the token does not stay on the server.
docker logout >/dev/null 2>&1 || true

# Start the new release. --wait returns when every container is healthy.
# The old agent first finishes its running lessons (stop_grace_period in the
# compose file). So this step can take up to 21 minutes.
compose up -d --no-build --remove-orphans --wait --wait-timeout 1500

# Remove the older images of this app only. A rollback pulls them again.
for image in "$NAMESPACE/ai-teacher-api" "$NAMESPACE/hutch-ai-teacher-sinhala-agent" "$NAMESPACE/ai-teacher-web"; do
  docker image ls "$image" --format '{{.Repository}}:{{.Tag}}' \
    | grep -v ":$APP_TAG\$" \
    | xargs -r docker rmi >/dev/null 2>&1 || true
done

compose ps
