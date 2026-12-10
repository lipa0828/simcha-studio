# `next build` loads next.config.ts with the TypeScript compiler.
# NODE_ENV=production makes `npm ci` skip devDependencies, so install
# them in this stage. The runtime image ships the standalone server
# and Chromium, not the full dev install.

FROM node:20-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev

COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM node:20-bookworm-slim AS runner

# Chromium renders PNG, PDF, and the frames for a status video.
# ffmpeg encodes those frames to H.264/AAC MP4.
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    ffmpeg \
    ca-certificates \
    fonts-liberation \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

RUN mkdir -p /app/data/custom /app/data/uploads /app/data/studio/drafts

EXPOSE 3000
CMD ["node", "server.js"]
