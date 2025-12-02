FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Build without basePath - app runs at root
# This allows the same image to work for all deployment scenarios
# API_URL is set to empty string (components already include /api in paths)
ENV NEXT_PUBLIC_API_URL=

RUN npm run build

EXPOSE 3002

ENV PORT=3002
ENV HOSTNAME="0.0.0.0"

# Start directly (no entrypoint script needed)
CMD ["npm", "start"]

