FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app

ENV NODE_ENV=production \
    PORT=4000

COPY --from=build /app/dist/conferecar-web ./dist/conferecar-web

EXPOSE 4000
CMD ["node", "dist/conferecar-web/server/server.mjs"]
