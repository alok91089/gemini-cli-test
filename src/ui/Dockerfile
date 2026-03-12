# Build Stage
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npx ng build --configuration production

# Runtime Stage
FROM nginx:alpine
COPY --from=build /app/dist/employee-management-ui/browser /usr/share/nginx/html

# Copy custom nginx configuration if needed (e.g. for SPA routing)
RUN printf "server { \n\
    listen 80; \n\
    location / { \n\
        root /usr/share/nginx/html; \n\
        index index.html index.htm; \n\
        try_files \$uri \$uri/ /index.html; \n\
    } \n\
    location /api { \n\
        proxy_pass http://api:80; \n\
    } \n\
}" > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
