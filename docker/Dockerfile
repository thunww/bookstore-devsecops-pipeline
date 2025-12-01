FROM node:18-alpine

WORKDIR /app

# copy package files
COPY package.json package-lock.json ./

# install only production dependencies
RUN npm install --omit=dev --legacy-peer-deps

# copy source
COPY src ./src

EXPOSE 3000

CMD ["node", "src/index.js"]
