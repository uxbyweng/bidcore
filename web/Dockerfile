# ---------- stufe 1: build ----------
# baut die next.js-app (dafür braucht es alle abhängigkeiten)
FROM node:26-slim AS build

WORKDIR /app

# erst die package-dateien, damit npm ci im cache bleibt
COPY package*.json ./
RUN npm ci

# dann den code kopieren und bauen
COPY . .
RUN npm run build

# ---------- stufe 2: runtime ----------
# nur der fertige standalone-server, kein npm ci nötig
FROM node:26-slim

WORKDIR /app

ENV NODE_ENV=production
# server.js lauscht sonst nur im container selbst, nicht auf anfragen von außen
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# server.js und die nötigen node_modules
# --chown: next.js schreibt zur laufzeit in .next/cache, das darf user node so
COPY --from=build --chown=node:node /app/.next/standalone ./
# css und js für den browser: server.js liefert sie nur aus, wenn sie hier liegen
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# bilder und icons aus public/
COPY --from=build --chown=node:node /app/public ./public

# nicht als root starten
USER node

EXPOSE 3000

CMD ["node", "server.js"]