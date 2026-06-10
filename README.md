# Morpion temps réel

Jeu de morpion multijoueur dans le navigateur, sans inscription ni base de données.

## Comment jouer

1. Ouvrez le jeu dans deux onglets (ou sur deux appareils).
2. Cliquez sur **Trouver une partie** — le serveur apparie automatiquement deux joueurs.
3. Les symboles X et O sont attribués aléatoirement. X joue en premier.
4. Cliquez sur une case pour poser votre symbole, puis attendez le coup adverse.
5. La partie se termine sur une victoire (trois symboles alignés) ou un match nul (plateau plein). Cliquez **Rejouer** pour recommencer.

## Stack technique

- **Node.js + Express** — serveur HTTP et fichiers statiques
- **Socket.io** — communication temps réel via WebSocket
- **HTML / CSS / JavaScript natifs** — aucun framework frontend

## Lancer en local

```bash
git clone <url-du-repo>
cd morpion-temps-reel
npm install
node server.js
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans deux onglets.

## Comment ça marche

Le serveur fait autorité : chaque coup est envoyé au serveur via un événement `make-move`, validé là-bas, puis rediffusé aux deux joueurs via `move-made`. Le client ne fait qu'afficher — il ne valide rien lui-même.

```
Client A  --make-move-->  Serveur  --move-made-->  Client A
                                   --move-made-->  Client B
```

Le matchmaking maintient une file d'attente en mémoire. Dès que deux joueurs sont disponibles, le serveur crée un salon Socket.io et leur envoie `game-start`. Aucune donnée n'est persistée : tout disparaît si le serveur redémarre.
