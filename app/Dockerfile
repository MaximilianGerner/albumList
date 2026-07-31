FROM node:22-alpine

WORKDIR /workspace

COPY package.json package-lock.json ./
RUN npm install

COPY . .

EXPOSE 8000

CMD ["node", "server.js"]