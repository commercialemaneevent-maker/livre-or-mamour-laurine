LIVRE D'OR AUDIO — MAMOUR & LAURINE

FICHIERS À PUBLIER À LA RACINE DU DÉPÔT GITHUB
- index.html
- admin.html
- style.css
- app.js
- config.js

1) Ouvrir config.js et remplacer COLLER_ICI_API_URL et COLLER_ICI_PUBLISHABLE_KEY par l'API URL et la Publishable key du projet Supabase.
2) Publier tous les fichiers à la racine du dépôt GitHub (remplacer les anciens index.html et admin.html).
3) Vérifier que GitHub Pages est activé sur main / root.
4) L'adresse publique du livre d'or est l'URL GitHub Pages du dépôt.
5) L'espace administrateur se trouve à la même adresse suivie de /admin.html.

IMPORTANT
- Ne jamais mettre une clé sb_secret_ ou service_role dans config.js.
- Les audios sont privés dans le bucket voice-messages.
- Le navigateur doit autoriser le microphone et le site doit être servi en HTTPS.
- La politique SQL d'insert publique doit autoriser l'envoi des lignes voice_messages et des fichiers du bucket voice-messages.
- Le projet Supabase gratuit a des quotas ; le stockage n'est pas illimité.
