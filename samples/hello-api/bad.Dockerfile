# Deliberately BAD Dockerfile for Lab 2: single stage, cache-hostile order,
# root user, shell-form CMD. Build and audit it, then fix it in Dockerfile.
FROM node:22
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 3000
CMD npm start
