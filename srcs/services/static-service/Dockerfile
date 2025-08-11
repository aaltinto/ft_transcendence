FROM node:20-slim

WORKDIR /app

COPY package.json ./
COPY tsconfig.json ./

RUN npm install --include=dev

COPY routes/. routes/.
COPY uploads/. uploads/.
COPY index.ts .

RUN npm run build

# Start the application
CMD ["npm", "start"]