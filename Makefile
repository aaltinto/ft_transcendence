COMPOSE_LOCATION=srcs/docker-compose.yml

all: crt up

up:
	docker compose -f $(COMPOSE_LOCATION) up --build
down:
	docker compose -f $(COMPOSE_LOCATION) down --remove-orphans
build:
	docker compose -f $(COMPOSE_LOCATION) build
crt:
	-@mkdir srcs/services/nginx/certs

	# Generate private key
	openssl genrsa -out srcs/services/nginx/certs/server.key 2048

	# Generate certificate signing request
	openssl req -new -key srcs/services/nginx/certs/server.key -out srcs/services/nginx/certs/server.csr -subj "/CN=localhost/O=Transcendence/C=TR"

	# Generate self-signed certificate
	openssl x509 -req -in srcs/services/nginx/certs/server.csr -signkey srcs/services/nginx/certs/server.key -out srcs/services/nginx/certs/server.crt -days 365

	# Clean up CSR file
	rm srcs/services/nginx/certs/server.csr

	chmod 644 srcs/services/nginx/certs/server.crt
	chmod 600 srcs/services/nginx/certs/server.key


fclean:
	-docker stop $$(docker ps -qa)
	-docker rm $$(docker ps -qa)
	-docker rmi -f $$(docker images -qa)
	-docker volume rm $$(docker volume ls -q)
	-docker network rm $$(docker network ls -q)
	docker system prune --all --volumes
	rm -rf srcs/services/nginx/certs/server.key srcs/services/nginx/certs/server.crt
.PHONY: all up down build