FROM nginx:latest


# Create cache directory
RUN mkdir -p /var/cache/nginx/uploads

COPY certs/. /etc/nginx/certs/.
COPY ./default.conf etc/nginx/conf.d/default.conf