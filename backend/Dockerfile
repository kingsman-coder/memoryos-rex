FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --omit=dev
RUN npx prisma generate

COPY . .

EXPOSE ${PORT:-4000}

CMD ["sh", "-c", "npx prisma db push --skip-generate && node prisma/seed.js; node server.js"]
