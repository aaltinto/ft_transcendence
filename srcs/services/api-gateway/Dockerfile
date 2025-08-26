FROM node:20-slim

WORKDIR /app

COPY package.json ./
COPY tsconfig.json ./

RUN npm install --include=dev

EXPOSE 3000

COPY index.ts .
COPY classes/. classes/.

RUN npm run build

RUN mkdir -p /app/data

# Start the application
CMD ["npm", "start"]