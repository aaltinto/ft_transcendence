COMPOSE_LOCATION=srcs/docker-compose.yml
SERVICE ?= auth

all: crt up

up: build-frontend
	docker compose -f $(COMPOSE_LOCATION) up --build

build-frontend:
	@echo "Building frontend..."
	cd srcs/frontend && yarn install && yarn run build && cp game.js dist/
	@echo "Frontend build completed!"
down:
	docker compose -f $(COMPOSE_LOCATION) down --remove-orphans
build:
	docker compose -f $(COMPOSE_LOCATION) build
crt:
	-@mkdir srcs/services/web-server/certs

	# Generate private key
	openssl genrsa -out srcs/services/web-server/certs/server.key 2048

	# Generate certificate signing request
	openssl req -new -key srcs/services/web-server/certs/server.key -out srcs/services/web-server/certs/server.csr -subj "/CN=localhost/O=Transcendence/C=TR"

	# Generate self-signed certificate
	openssl x509 -req -in srcs/services/web-server/certs/server.csr -signkey srcs/services/web-server/certs/server.key -out srcs/services/web-server/certs/server.crt -days 365

	# Clean up CSR file
	rm srcs/services/web-server/certs/server.csr

	chmod 644 srcs/services/web-server/certs/server.crt
	chmod 600 srcs/services/web-server/certs/server.key

rm:
	docker rm $(SERVICE)
	docker rmi srcs-$(SERVICE)
	docker volume rm srcs_$(SERVICE)_data


fclean:
	-docker stop $$(docker ps -qa)
	-docker rm $$(docker ps -qa)
	-docker rmi -f $$(docker images -qa)
	-docker volume rm $$(docker volume ls -q)
	-docker network rm $$(docker network ls -q)
	docker system prune --all --volumes
	rm -rf srcs/services/web-server/certs/server.key srcs/services/web-server/certs/server.crt
.PHONY: all up down build build-frontend