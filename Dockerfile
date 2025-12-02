# Étape 1 : 'builder' - Compiler le TypeScript en JavaScript
# On utilise une image Node "alpine" (légère) pour construire
FROM node:18-alpine AS builder

# Définir le dossier de travail dans le conteneur
WORKDIR /app

# Copier les fichiers de package et installer TOUTES les dépendances (y compris typescript)
COPY package*.json ./
RUN npm install

# Copier tout le reste du code source
COPY . .

# Lancer le script "build" de votre package.json (tsc)
RUN npm run build
# À la fin de cette étape, on a un dossier /app/dist avec le JS compilé


# Étape 2 : 'production' - Créer l'image finale
# On repart d'une image Node propre et légère
FROM node:18-alpine

WORKDIR /app

# Copier uniquement les package.json pour installer les dépendances de PROD
COPY package*.json ./
RUN npm install --omit=dev
# --omit=dev (ou --production) n'installe pas typescript, nodemon, etc.

# Copier le code JS compilé depuis l'étape 'builder'
COPY --from=builder /app/dist ./dist

# Copier le modèle User.ts (uniquement si le chemin est incorrect, sinon tsc le gère)
# Assurez-vous que votre tsconfig.json est bien configuré pour tout mettre dans /dist

# Exposer le port 5000 que votre app utilise
EXPOSE 5000

# Commande pour démarrer le serveur (équivalent de "npm run start")
CMD [ "node", "dist/index.js" ]