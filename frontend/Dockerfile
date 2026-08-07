# ==============================================================================
# Stage 1: Build Environment
# ==============================================================================
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package management descriptors
COPY package*.json ./

# Install project dependencies
RUN npm ci --silent || npm install --silent

# Copy all frontend files
COPY . .

# Build application bundle
RUN npm run build

# ==============================================================================
# Stage 2: Production Environment (Nginx webserver)
# ==============================================================================
FROM nginx:alpine

# Copy built assets from Stage 1 to Nginx default public directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy customized Nginx config to run on port 3000 (to match docker-compose.yml mapping)
RUN echo 'server { \
    listen 3000; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $$uri $$uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Expose port 3000
EXPOSE 3000

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
