# basis: node 26 auf schlankem debian (version fest, nicht latest)
FROM node:26-slim

# arbeitsordner im image, alle folgenden befehle laufen hier
WORKDIR /app

# erst nur die package-dateien kopieren und installieren
# -> diese schicht bleibt im cache, solange sich die abhängigkeiten nicht ändern
COPY package*.json ./
RUN npm ci

# dann dcode kopieren und bauen (src -> dist)
COPY . .
RUN npm run build

# erst nach build setzen, sonst lässt npm ci die dev-abhängigkeiten weg (nest cli, typescript)
ENV NODE_ENV=production

# port, auf dem die api im container lauscht (nur doku, veröffentlicht nichts)
EXPOSE 4000

# beim start eines containers: node direkt, ohne npm dazwischen
CMD ["node", "dist/main"]