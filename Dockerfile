# ---------- stufe 1: build ----------
# hier wird typescript zu javascript gebaut (src -> dist)
# dafür braucht es alle abhängigkeiten, auch die dev-abhängigkeiten (nest cli, typescript)

# basis: node 26 auf schlankem debian (version fest, nicht latest)
FROM node:26-slim AS build

# arbeitsordner im image, alle folgenden befehle laufen hier
WORKDIR /app

# erst nur die package-dateien kopieren und installieren
# -> diese schicht bleibt im cache, solange sich die abhängigkeiten nicht ändern
COPY package*.json ./
RUN npm ci

# dann dcode kopieren und bauen (src -> dist)
COPY . .
RUN npm run build

# ---------- stufe 2: runtime ----------
# startet wieder mit einem leeren node-image
# hier kommt nur rein, was die app zum laufen braucht: dist, public und die produktions-abhängigkeiten
FROM node:26-slim

WORKDIR /app

# ab hier läuft alles im produktionsmodus
ENV NODE_ENV=production

# nur die produktions-abhängigkeiten installieren
# --omit=dev: nest cli, typescript, vitest usw. kommen nicht ins image
COPY package*.json ./
RUN npm ci --omit=dev

# die gebaute app aus stufe 1 holen (nur dist, kein src)
COPY --from=build /app/dist ./dist

# main.ts liefert public/ noch unter /app aus (wird mit #51 entfernt)
COPY public ./public

# app nicht als root starten, sondern als user "node"
# alles danach (auch CMD) läuft ohne root-rechte
USER node

# port, auf dem die api im container lauscht (nur doku, veröffentlicht nichts)
EXPOSE 4000

# beim start eines containers: node direkt, ohne npm dazwischen
CMD ["node", "dist/main"]