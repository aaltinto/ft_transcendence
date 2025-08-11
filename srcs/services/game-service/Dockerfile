FROM node:20-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm install

# Copy source code and public files
COPY . .

# Build the TypeScript code
RUN npm run build

# Create public directory if it doesn't exist and copy static files
RUN mkdir -p dist/public
RUN cp -r public/* dist/public/ 2>/dev/null || echo "No public files to copy"

# Expose port
EXPOSE 3004

# Start the application
CMD ["npm", "start"]
