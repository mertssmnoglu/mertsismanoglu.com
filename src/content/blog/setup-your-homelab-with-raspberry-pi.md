---
title: 'Setup Your Homelab with Raspberry Pi'
description: 'Learn how to set up a homelab using Raspberry Pi devices, including hardware selection, software installation, and network configuration.'
pubDate: '2025-07-01'
draft: true
---

Hello everyone! In this post, we will explore how to set up a homelab
using a Raspberry Pi.

## What is Homelab?

A homelab is a personal server environment that allows you
to experiment with various technologies, run applications,
and learn about system administration.
Since I'm a backend developer,
I will focus on the backend aspects of setting up a homelab.
However, I will also touch on some frontend technologies
that can be useful in this context.

## My Hardware Setup

- Raspberry Pi 5 (8GB RAM)
- Licensed Case and Fan for Raspberry Pi 5
- A2 MicroSD Card (64GB)
- Raspberry Pi OS Lite (for headless setup)

## Installations

### Raspberry Pi OS Lite

To get started, we need to install Raspberry Pi OS Lite on our Raspberry Pi.
This version is lightweight and ideal for server use.
It's recommended to use **Raspberry Pi Imager** to write the OS image
to the MicroSD card.

### Docker Installation

Docker installation is same as any Debian-based distributions.

[Official Docker Installation Guide](https://docs.docker.com/engine/install/debian/#install-using-the-repository)

#### Set up APT repository

```shell
# Add Docker's official GPG key:
sudo apt-get update
sudo apt-get install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
```

#### Install Docker Engine

```shell
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

#### Post-installation steps for Linux

[Official Post-installation Guide](https://docs.docker.com/engine/install/linux-postinstall/)

```shell
sudo groupadd docker
```

```shell
sudo usermod -aG docker $USER
```

```shell
newgrp docker
```

```shell
docker run hello-world
```

### Kubernetes Installation

I recommend using Minikube for setting up a local Kubernetes cluster.
Minikube is a tool that makes it easy to run Kubernetes locally. It runs a single-node Kubernetes cluster on your machine, which is perfect for development and testing.

Debian-based distributions can install Minikube using the following commands:

Make sure you choose correct CPU Architecture! This article assumes you are using an ARM64 architecture.

```shell
# Download latest minikube for ARM64
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube_latest_arm64.deb
```

```shell
# Install Minikube
sudo dpkg -i minikube_latest_arm64.deb
```

```shell
# Start Minikube
minikube start
```

```shell
# Create a symlink for kubectl
ln -s $(which minikube) /usr/local/bin/kubectl
```

```shell
# Interact with your Kubernetes cluster
kubectl get pods
```

### Helm Installation

```shell
curl https://baltocdn.com/helm/signing.asc | gpg --dearmor | sudo tee /usr/share/keyrings/helm.gpg > /dev/null
sudo apt-get install apt-transport-https --yes
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/helm.gpg] https://baltocdn.com/helm/stable/debian/ all main" | sudo tee /etc/apt/sources.list.d/helm-stable-debian.list
sudo apt-get update
sudo apt-get install helm
```

### Optional: Fish shell

This is my personal preference for a shell.

```shell
sudo apt-get install fish
```

Validate /etc/shells contains fish shell:

```shell
cat /etc/shells | grep fish
```

```shell
chsh -s /usr/bin/fish
```

### Private Docker Registry

I prefer port 8000 for my private Docker registry.

#### Create a Dockerfile for Demo Image

```dockerfile
# Sample Dockerfile
FROM alpine:latest
LABEL maintainer="you@example.com"
LABEL version="1.0"
LABEL description="A simple demo image for private registry"

# Add a simple command
CMD ["echo", "Hello, this is a demo image for a private Docker registry!"]
```

#### Build

```shell
docker build -t demo-image:1.0 .
```

#### Tag

```shell
docker tag demo-image:1.0 localhost:8000/demo-image:1.0
```

#### Push

```shell
docker push localhost:8000/demo-image:1.0
```

#### Pull

```shell
docker pull localhost:8000/demo-image:1.0
```

#### Run

```shell
docker run localhost:8000/demo-image:1.0
```

### Excalidraw
