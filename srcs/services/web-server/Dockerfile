FROM nginx:latest


# Create cache directory
RUN mkdir -p /var/cache/nginx/uploads

# Copy configuration and Lua code
COPY certs/. /etc/nginx/certs/.
COPY ./default.conf etc/nginx/conf.d/default.conf