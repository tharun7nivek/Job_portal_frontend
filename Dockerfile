FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=development

# Install deps first (will be cached by Docker when package.json doesn't change)
COPY package.json package-lock.json* ./
RUN npm ci --silent

# Copy remainder of project
COPY . /app

EXPOSE 5173

# Run Vite dev server on container for local development
CMD ["sh", "-c", "npm run dev -- --host 0.0.0.0 --port 5173"]
