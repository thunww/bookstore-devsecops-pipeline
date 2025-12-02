FROM node:20-alpine

# update npm to avoid CVE in npm internal libs
RUN npm install -g npm@latest

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --omit=dev --legacy-peer-deps

COPY src ./src

EXPOSE 3000
CMD ["node", "src/index.js"]
