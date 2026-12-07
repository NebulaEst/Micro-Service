FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY index.js auth.js user.js policy.js ./
EXPOSE 8080
CMD ["node", "index.js"]
