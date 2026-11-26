LIVRE D'OR AUDIO — MAMOUR & LAURINE
Date : 18 décembre 2027

CE QUE CONTIENT LE DOSSIER
- index.html : page publique des invités
- admin.html : espace privé pour écouter et télécharger les messages
- style.css : design olive, blanc et doré
- app.js : enregistrement et envoi des audios
- config.js : identifiants publics Supabase à compléter
- supabase-setup.sql : configuration de la base et du stockage
- ambiance-mamour-laurine.png : visuel d'ambiance généré pour le site

IMPORTANT : le site est construit, mais il n'est pas encore en ligne et ne peut pas encore recevoir de vrais audios. Il faut d'abord créer et relier le stockage Supabase, puis publier le dossier sur GitHub Pages. Ne diffusez pas le QR code avant d'avoir fait les tests.

ÉTAPE 1 — CRÉER LE STOCKAGE GRATUIT
1. Ouvrir https://supabase.com/ et créer un compte.
2. Créer un nouveau projet (choisir un mot de passe de base de données et le conserver en lieu sûr).
3. Dans le projet, ouvrir SQL Editor > New query.
4. Copier tout le contenu de supabase-setup.sql, le coller et cliquer Run.
5. Aller dans Project Settings > API (ou Data API / API Keys selon l'interface).
6. Copier l'URL du projet et la clé publique anon/publishable. Ne jamais copier la clé service_role/secret.
7. Ouvrir config.js et remplacer les deux valeurs :
   window.SUPABASE_URL = 'https://...supabase.co';
   window.SUPABASE_ANON_KEY = '...';

ÉTAPE 2 — CRÉER LE COMPTE PRIVÉ DES MARIÉS
1. Dans Supabase, ouvrir Authentication > Users.
2. Ajouter un utilisateur avec une adresse e-mail à toi et un mot de passe fort.
3. Utiliser ces identifiants sur /admin.html.
4. Ne partage pas le lien admin ni les identifiants avec les invités.

ÉTAPE 3 — PUBLIER GRATUITEMENT SUR GITHUB PAGES
1. Créer un compte sur https://github.com/ si nécessaire.
2. Créer un dépôt public nommé par exemple livre-or-mamour-laurine.
3. Importer TOUS les fichiers du dossier (y compris l'image, config.js, app.js et style.css) à la racine du dépôt.
4. Dans le dépôt, ouvrir Settings > Pages.
5. Dans Build and deployment, choisir Deploy from a branch, branche main, dossier /(root), puis Save.
6. Attendre la publication. L'adresse sera du type https://TON-PSEUDO.github.io/livre-or-mamour-laurine/.
7. La page privée sera à la même adresse suivie de admin.html.

ÉTAPE 4 — TESTER AVANT DE PARTAGER
1. Ouvrir l'adresse publique sur un téléphone via Safari ou Chrome. Le microphone exige HTTPS : GitHub Pages fournit HTTPS.
2. Autoriser le microphone, enregistrer un essai de 10 secondes, réécouter et envoyer.
3. Ouvrir /admin.html, se connecter et vérifier que le message apparaît et se lit.
4. Tester le téléchargement individuel et le ZIP.
5. Tester une deuxième fois depuis un autre téléphone et un autre réseau.
6. Supprimer les messages d'essai depuis Supabase (table et fichiers) ou garder un message test clairement identifié.

À SAVOIR
- Le forfait gratuit Supabase n'est pas illimité. Le quota gratuit de stockage peut évoluer : vérifier les limites affichées dans le tableau de bord avant l'événement.
- Le projet Supabase gratuit peut être mis en pause après une période d'inactivité. Ouvrir le tableau de bord régulièrement et vérifier le statut quelques jours avant le mariage.
- Le site limite chaque enregistrement à 3 minutes et le fichier à 12 Mo. Le stockage est privé : les invités peuvent envoyer, mais ne peuvent pas consulter les audios des autres.
- Les audios sont stockés dans Supabase, pas dans GitHub.
- Garder une copie ZIP sur un ordinateur et une autre sauvegarde sur une clé USB ou un disque externe.
- Le nom de l'invité est facultatif. Les navigateurs iPhone et Android peuvent produire des formats audio différents ; la page choisit un format pris en charge.
- Cette version utilise le plan gratuit et des services tiers. Aucun hébergement externe ne peut être garanti gratuit et illimité à vie.

QR CODE
Une fois le site publié et testé, créer le QR code à partir de l'adresse publique exacte (pas de l'adresse admin). Imprimer le QR seulement après les tests finaux.
