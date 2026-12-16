FROM mcr.microsoft.com/playwright:v1.66.0-noble

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npx playwright install chromium

EXPOSE 4000

CMD ["npx", "tsx", "server.ts"]