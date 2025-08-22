FROM debian:bullseye


RUN apt-get update && \
apt-get install -y nginx



# Create cache directory
RUN mkdir -p /var/cache/nginx/uploads

COPY certs/. /etc/nginx/certs/.
COPY ./default.conf etc/nginx/conf.d/default.conf
CMD ["nginx", "-g", "daemon off;"]