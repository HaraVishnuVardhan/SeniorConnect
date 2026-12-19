FROM node:22-alpine AS client-build
WORKDIR /app
ENV VITE_DEMO_MODE=false
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
RUN npm ci
COPY client ./client
RUN npm run build --workspace client

FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
RUN npm ci --omit=dev --workspace server
COPY server ./server
COPY --from=client-build /app/client/dist ./client/dist
ENV CLIENT_DIST_PATH=/app/client/dist
EXPOSE 5000
CMD ["npm", "run", "start", "--workspace", "server"]
