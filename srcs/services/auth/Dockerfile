FROM node:20-slim

WORKDIR /app

COPY package.json ./
COPY tsconfig.json ./

RUN npm install --include=dev

COPY data/. data/.
COPY classes/. classes/.
COPY routes/. routes/.
COPY utils/. utils/.
COPY index.ts .

RUN npm run build

RUN mkdir -p /app/data

# Start the application
CMD ["npm", "start"]