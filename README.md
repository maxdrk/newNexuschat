# Nouvelle version de NexusChat

## Organisation du dépôt

- `API/` contient FastAPI et son modèle de configuration `.env.example`.
- `pages/`, `css/`, `js/` et `assets/` contiennent l’interface et ses ressources.
- `modules/` contient le code Python partagé avec l’API.
- `sql/` contient le schéma, les procédures et le script d’initialisation MariaDB.
- `deploy/` contient les fichiers Docker, et `docs/screenshots/` les captures de ce README.
- `experiments/` contient les essais de développement.

## Changements par rapport à la version précédente

|élément| Ancienne version | Nouvelle version |
|---------- | ---------------- | ---------------- |
| front-end | dart (Flutter)   | HTML/CSS/JS      |
|    API    | Python           | Python |
| Base de données | Mariadb | Mariadb | 



## Interface

J’ai choisi de refaire l’interface en HTML, CSS et JavaScript afin de travailler avec des technologies abordées pendant mon bachelier.

### Lancer l’interface en local

Depuis la racine du dépôt, suis la section [Initialisation de MariaDB](#initialisation-de-mariadb)
pour préparer la base et renseigner `API/.env`. Avec les dépendances Python de
`requirements.txt` installées, démarre ensuite FastAPI et laisse ce terminal ouvert.

```sh
python3 -m uvicorn --app-dir API main:app --port 8000
```

#### Dans le navigateur

Dans un deuxième terminal, depuis la racine du dépôt, lance le serveur de fichiers.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Ouvre [http://127.0.0.1:5500](http://127.0.0.1:5500). Garde le port `5500`,
car FastAPI autorise cette adresse pour les requêtes du navigateur.
L’interface utilise l’API à l’adresse `http://localhost:8000/` par défaut.

#### Dans Electron

Avec Node.js et npm installés, lance ces commandes depuis la racine du dépôt.

```sh
npm ci
npm start
```

`npm start` ouvre la fenêtre Electron sur la page de connexion. Si la connexion
ou l’inscription échoue avec une erreur CORS, utilise le mode navigateur ci-dessus.

### Utiliser NexusChat

1. Clique sur **Inscris-toi** pour créer un compte avec un pseudo, une adresse e-mail et un mot de passe. Si tu as déjà un compte, connecte-toi avec ton adresse e-mail.
2. Dans le tableau de bord, clique sur **Ajouter un contact**, recherche le pseudo d’un autre compte et envoie-lui une demande.
3. Depuis le compte destinataire, ouvre **Notifications** et accepte la demande.
4. Sélectionne le contact dans la liste, écris ton message et clique sur **Envoyer**. Pour voir la réception en direct, garde le deuxième compte ouvert dans une fenêtre de navigation privée ou dans un autre profil de navigateur.

### HTML
- index.html : page d’accueil et d’authentification.
- pages/inscription.html : création d’un compte utilisateur.
- pages/profile.html : affichage du profil.
- pages/loading.html : écran de transition vers la messagerie après l’authentification.
- pages/dashboard.html : espace principal de l’application, qui regroupe les conversations, les contacts et les demandes.
###  CSS
- css/global.css : styles et règles communs à l’application.
- css/ : feuilles de style propres aux différentes pages et composants.

  
### JS 
Les scripts de l’interface se trouvent dans le dossier js/.
- api.js : communique avec l’API Python. Il gère l’authentification, la création de compte, le chargement du profil et des contacts, la recherche d’utilisateurs et les demandes de contact.
- avatars.js : récupère des avatars générés à partir d’un pseudo, les affiche et les enregistre côté API.
- chat.js : gère l’ouverture des conversations, le chargement de l’historique et l’envoi et la réception des messages en temps réel via WebSocket.
- loading.js : anime l’écran de chargement après l’authentification, vérifie qu’un utilisateur est connecté et redirige vers le tableau de bord.
- main.js : configure et lance la fenêtre principale de l’application Electron.
- profile.js : affiche les informations du profil et permet de modifier le message personnel et le statut affiché.
- utilisateurs.js : affiche la liste des contacts, permet de rechercher des utilisateurs et gère l’envoi, l’acceptation et le refus des demandes de contact.


## Python

Les API sont construites en python en utilisant la bibliothèque FASTAPI, l'utilité de ces API servent majoritairement à communiquer avec la base de données.

### arborescence 

- API/
    - avatar.py (API qui concerne les photos de profils)
    - database.py (connexions MariaDB de lecture et d’écriture)
    - main.py (point central de l'API recuperant toutes les autres API)
    - users.py (API concernant toute les intercations utilisateurs)
    - conversation.py (Gestion conversations socket,stockage,etc..)



### Base de données 


NexusChat utilise MariaDB. La base s’appelle `Nexuschat` et stocke les comptes, les contacts, les demandes de contact, les conversations et leurs messages.

### Tables

- **`mail`** : contient l’adresse e-mail de chaque compte et son état de vérification (`mailVerify`). Chaque adresse est unique.
- **`users`** : contient l’identifiant du compte, le lien vers son adresse e-mail et son mot de passe haché. Le mot de passe est enregistré sous forme de hash, jamais en clair.
- **`pseudo`** : associe un pseudo unique à chaque compte.
- **`contacts`** : représente les contacts confirmés entre deux utilisateurs. La paire d’identifiants forme la clé primaire et est enregistrée dans l’ordre croissant.
- **`demandes`** : enregistre les demandes de contact. `fromUser` désigne l’expéditeur et `toUser` le destinataire. Le statut peut être `pending`, `accepted` ou `refused`.
- **`conversations`** : représente une conversation entre deux utilisateurs. La paire d’identifiants est unique et doit être enregistrée dans l’ordre croissant.
- **`message`** : contient les messages d’une conversation, leur auteur, leur contenu et leur date de création. Le destinataire est déterminé à partir des deux participants de la conversation.

### Relations principales

- Un compte (`users`) est associé à une adresse e-mail (`mail`) et à un pseudo (`pseudo`).
- Une conversation (`conversations`) relie deux comptes.
- Chaque message (`message`) appartient à une conversation et est envoyé par un compte.
- Une demande de contact (`demandes`) relie un expéditeur à un destinataire.
- Une fois la demande acceptée, les deux utilisateurs sont enregistrés dans `contacts`.

### Schéma simplifié

MAIL ─── USERS ─── PSEUDO
          │
          ├── CONVERSATIONS ─── MESSAGE
          │       entre 2 users       écrit par 1 user
          │
          ├── DEMANDES
          │    un user envoie une demande à un autre
          │
          └── CONTACTS
               relie 2 users après acceptation


---------------------------------
## Configuration du front

Modifie `js/env.js` pour changer l'adresse publique de l'API FastAPI
(`apiBaseUrl`) ou du service d'avatars DiceBear (`avatarBaseUrl`).
En local, Electron et le navigateur utilisent par défaut
`http://localhost:8000/`. Une URL d'API en HTTPS donne automatiquement
une connexion WebSocket en WSS. Tu peux aussi inclure un préfixe dans
l'adresse (par exemple `https://chat.example.com/api/`).
Renseigne `webSocketBaseUrl` si les WebSockets passent par une autre adresse.
Le navigateur et Electron chargent directement `js/env.js`.

Dans Docker Compose, le front servi sur le port 9000 utilise `/api/`.
Apache transmet les requêtes HTTP et WebSocket au service `api`.
L'image web fixe `apiBaseUrl` à `/api/` lors de sa construction.
La configuration du front est publique. Garde les identifiants MariaDB et
les autres secrets dans la configuration du serveur Python.

### GIF GIPHY

Crée une clé d’API sur le [tableau de bord GIPHY](https://developers.giphy.com/),
puis ajoute `GIPHY_API_KEY=ta_cle` dans `API/.env`. Redémarre l’API pour charger
la clé. Avec Docker Compose, recrée le conteneur API avec
`docker compose -f deploy/docker-compose.yml up -d api`. Compose lit
`API/.env` au démarrage du conteneur.

Le bouton **GIF** affiche les tendances et permet de chercher puis d’envoyer
un GIF. Les résultats utilisent le filtre G de GIPHY. Le client effectue
les requêtes GIPHY directement, donc la clé est visible dans le navigateur.
Chaque GIF est conservé dans l’historique sous forme d’URL GIPHY.

## Initialisation de MariaDB

### Importer la structure et les procédures en SQL

Depuis la racine du dépôt, ouvre le client MariaDB avec un compte qui peut
créer une base et des procédures. Remplace `root` si ton compte porte un autre nom.

```sh
mariadb -u root -p
```

Dans le client MariaDB, importe d’abord la structure, puis les procédures.

```sql
SOURCE sql/database.sql;
SOURCE sql/proc.sql;
SHOW TABLES FROM Nexuschat;
SHOW PROCEDURE STATUS WHERE Db = 'Nexuschat';
```

Ces deux fichiers SQL s’utilisent directement, sans Python ni `API/.env`.

### Initialiser aussi les comptes de l’API avec Python

Démarre un serveur MariaDB, installe les dépendances Python de `requirements.txt`
et renseigne `API/.env` avec les paramètres de connexion de l’API.
Pour une première installation, copie `API/.env.example` vers `API/.env`.
Avec Docker Compose, utilise `DB_HOST=db` et le port interne de MariaDB
(`DB_PORT=3306`).

Choisis un mot de passe pour chaque compte, puis lance depuis la racine du dépôt
la commande suivante. Le script demande le mot de passe administrateur.
Pour l’initialisation, les valeurs définies dans `API/.env` priment sur celles du terminal.

```sh
python3 sql/init_db.py
```

Utilise `--admin-user` si ton administrateur s’appelle autrement que `root`,
`--socket` si tu te connectes en local via un socket Unix, et `--account-host`
si l’API se connecte depuis un autre hôte. Pour une initialisation automatisée,
fournis le mot de passe administrateur dans la variable `DB_ADMIN_PASSWORD` du
processus. Le script conserve les tables, les procédures et les mots de passe
des comptes déjà présents. Il applique les droits nécessaires à l’API.
