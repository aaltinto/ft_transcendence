FROM node:20-alpine AS build

COPY frontend/package.json ./

RUN npm install

COPY frontend/ .

RUN npm run build


FROM nginx:alpine AS runtime

COPY certs/ /etc/nginx/certs/

COPY ./default.conf /etc/nginx/conf.d/default.conf

COPY --from=build /dist /frontend/dist

CMD ["nginx", "-g", "daemon off;"]