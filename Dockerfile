FROM node:20-alpine
WORKDIR /usr/src/app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run prisma:generate:dev
CMD ["npm", "run", "start:dev"]
