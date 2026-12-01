#!/bin/bash

# If the -n flag is there, will not do reload
# This is mainly used for the all in one script.
RELOAD_GRP='true'
while getopts ':n' 'OPTKEY'; do
  case ${OPTKEY} in
  'n')
    RELOAD_GRP='false'
    ;;
  '?')
    echo "INVALID OPTION -- ${OPTARG}" >&2
    exit 1
    ;;
  ':')
    echo "MISSING ARGUMENT for option -- ${OPTARG}" >&2
    exit 1
    ;;
  *)
    echo "UNIMPLEMENTED OPTION -- ${OPTKEY}" >&2
    exit 1
    ;;
  esac
done

echo "Installing Docker and Compose"
# Docker's installer sets up the official apt repo and installs the engine plus the compose plugin.
# The Debian docker.io package and a compose binary in ~/.docker/cli-plugins (from older
# CocktailBerry installs) conflict with or shadow the official packages, so they get removed.
sudo apt-get remove -y docker.io docker-compose docker-buildx docker-doc podman-docker 2>/dev/null
rm -f "${DOCKER_CONFIG:-$HOME/.docker}/cli-plugins/docker-compose"
curl -fsSL https://get.docker.com | sudo sh
docker --version || echo "Docker installation failed :("
docker compose version || echo "Compose installation failed :("
echo "Adds current user to docker permissions"
sudo usermod -aG docker "$USER"

if ${RELOAD_GRP}; then
  newgrp docker
fi
