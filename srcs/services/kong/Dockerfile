FROM kong/kong-gateway:3.6

USER root

# Copy entrypoint script
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

COPY certs/. /certs/.
COPY ./kong.yml /app/.


# Set the working directory
WORKDIR /app

# Run entrypoint to generate kong.yml and start Kong
ENTRYPOINT ["/entrypoint.sh"]
CMD ["kong", "start", "--v", "--conf", "/etc/kong/kong.conf.default", "--declarative-config", "/app/kong.yml"]
