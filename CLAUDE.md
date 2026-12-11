# DSCG Cartes

Web app personnelle de révision par répétition espacée, pour préparer le DSCG. Elle remplace AnkiWeb, jugé ni beau ni fluide. Le cahier des charges complet est dans `docs/SPEC.md` : lis-le avant toute tâche.

## Contexte

- **Utilisateur unique : Hugo**, 30 ans, en reconversion vers l'expertise comptable. Ancien consultant data et IA : il lit le code, mais il veut avancer vite et garder un outil simple.
- **Examen :** DSCG, session d'octobre 2027. UE 1 (droit et fiscalité, épreuve sans Code) et UE 4 (comptabilité et audit).
- **Rythme :** environ 15 à 20 minutes de révision par jour, souvent sur iPhone dans les transports, parfois sur Mac.
- **Les cartes** sont rédigées et vérifiées avec Claude, dans un autre outil, puis déposées dans `cards/` sous forme de fichiers JSON. Un fichier par chapitre. Le premier fichier, `cards/ue1-ch01-contrats.json`, contient 218 cartes.

## Pourquoi l'app existe

Elle repose sur deux techniques d'apprentissage validées : le **test de mémoire** (chercher la réponse avant de la voir) et la **répétition espacée** (revoir une notion juste avant de l'oublier). Chaque choix d'interface doit servir ces deux techniques :

- La réponse reste cachée tant que Hugo ne l'a pas demandée.
- L'auto-évaluation est rapide : trois boutons, à portée de pouce.
- Une session doit démarrer en un geste et ne jamais attendre le réseau.
- Rien ne doit distraire pendant une session : pas d'animation lente, pas de navigation visible.

## Choix techniques

Vite, React, TypeScript strict, CSS simple avec les variables de `docs/design-tokens.css`, Dexie (IndexedDB), `ts-fsrs` (FSRS, rétention 0,90), Supabase pour la synchronisation iPhone et Mac, `vite-plugin-pwa`, React Router en mode hash, Vitest. Déploiement par GitHub Actions sur GitHub Pages, dépôt public.

N'ajoute pas de dépendance sans demander.

## Façon de travailler

- Avance **jalon par jalon** (section 10 de `docs/SPEC.md`). Ne commence pas un jalon avant que le précédent soit déployé et validé par Hugo.
- En début de jalon, propose un plan court et attends son accord.
- En fin de jalon, donne la liste de ce qu'il doit vérifier à la main, sur iPhone et sur Mac.
- Si le cahier des charges est flou ou contradictoire, demande plutôt que de deviner.
- Réponds en français.

## Règles à ne jamais enfreindre

- **Identifiants de cartes :** ne jamais modifier, renuméroter ni réutiliser un `id` dans `cards/*.json`. La progression y est rattachée.
- **Contenu des cartes :** ne jamais réécrire une question ou une réponse. Le contenu juridique est vérifié ailleurs. Signale une erreur plutôt que de la corriger.
- **Journal des révisions :** c'est la source de vérité, en ajout seul. Pas de suppression : une annulation passe par `annulee = true`.
- **Secrets :** le dépôt est public. Jamais de clé `service_role`, de mot de passe ni de fichier `.env` commité. Côté client, seules l'URL et la clé `anon` de Supabase sont utilisées.
- **Planification :** la logique FSRS et la composition des sessions restent dans un module pur, sans accès au stockage ni à l'horloge, et couvert par des tests. Toute modification s'accompagne de tests.
- **Hors-ligne d'abord :** aucune fonction de révision ne doit dépendre du réseau.

## Conventions

- Code, noms de fichiers et commits en anglais. Textes de l'interface en français, avec tutoiement.
- Interface pensée d'abord pour l'iPhone : une colonne, zones tactiles d'au moins 44 px, zones sûres respectées.
- Couleurs uniquement par les variables de `docs/design-tokens.css`, en clair et en sombre. Chaque thème de cartes a sa couleur, la même que dans les fiches de révision.
- Composants petits, logique métier hors des composants.
- Commits courts et fréquents, un sujet par commit.

## Commandes

- `npm run dev` : serveur de développement (http://localhost:5173/dscg-cartes/).
- `npm test` : tests Vitest (`npm run test:watch` en continu).
- `npm run build` : validation des cartes, vérification TypeScript, build dans `dist/`.
- `npm run validate:cards` : valide `cards/*.json` (Node 22.18 ou plus, qui exécute le TypeScript directement).
- `npm run preview` : sert le build local.
- `node scripts/icon/render.mjs` : régénère les icônes de `public/` depuis `scripts/icon/icon.html` (nécessite Google Chrome).
- `npm run lock:refresh` : régénère `package-lock.json`. À lancer après tout ajout ou mise à jour de dépendance : sur Mac, npm oublie des dépendances optionnelles Linux et `npm ci` échoue dans GitHub Actions.

Organisation : `src/cards/` (types, validation, catalogue), `src/scheduler/` (FSRS, rejeu du journal, composition des sessions : modules purs et testés), `src/data/` (IndexedDB via Dexie, contexte React, pilotage de session, sauvegarde), `src/fiches/` (fiches embarquées et recherche du passage qui explique une carte), `src/sync/` (synchronisation Supabase : moteur testé avec des faux en mémoire, adaptateurs Supabase et Dexie), `src/components/`, `src/screens/`, `scripts/validate-cards.ts`. Le déploiement est dans `.github/workflows/deploy.yml`.

## Ajouter un chapitre

Automatique pour l'UE 1 : déposer le PDF du cours dans `Mon Drive > DSCG > UE 1 - droit` (dans `Chap N - …` ou à la racine). Le pipeline du Mac (`pipeline/README.md`) range la fiche PDF à côté du cours et publie les cartes, ainsi que la fiche HTML dans `fiches/<deckId>.html`. Sinon, à la main : déposer le fichier JSON dans `cards/` (et la fiche HTML dans `fiches/`, nommée d'après l'`id` du paquet, avec ses principes dans `principes/`), lancer la validation, puis pousser sur `main`. Aucun changement de code ne doit être nécessaire.

## Principes (onglet des fiches)

Chaque fiche a un onglet « Principes » : la liste des principes, tout visible d'un coup (titre, règle, source), sans répétition espacée ni enregistrement. Code : `src/principes/` (validation pure et testée), `src/components/PrincipesList.tsx`, validation `npm run validate:principes` (lancée par le build).

- **Chaque nouvelle fiche publiée s'accompagne d'un fichier `principes/<deckId>.json`** : `{ "schema": 1, "deck": "<deckId>", "principes": [ { "id": "<deckId>-p001", "titre": "…", "regle": "…", "source": "…" } ] }`.
- **L'essentiel seulement, regrouper ce qui va ensemble** (conditions, vices, sanctions, seuils d'un même régime, critères d'un même contrôle) : un principe par notion, pas par détail.
- `titre` : nom du principe, 2 à 8 mots. `regle` : 1 phrase simple et exacte, ou une phrase d'intro suivie de 2 à 6 puces courtes (une par ligne, commençant par `- `, séparées par `\n`) ; seul **gras** autorisé en plus des puces. `source` : articles, textes ou jurisprudence regroupés (ex. « art. 1128 à 1171 C. civ. »), avec date exacte pour un arrêt, sinon `cours`.
- Contenu par UE : UE 1, principes juridiques essentiels du chapitre (définitions, conditions, sanctions, délais, avec articles ou arrêts), environ 8 à 15 ; UE 4, règles clés (critères, seuils, méthodes, définitions normatives) avec la norme ou l'article, environ 6 à 12 ; UE 6, règles de grammaire et d'usage (explication et exemple court), environ 4 à 8. Moins si le chapitre est petit.
- Ne rien inventer : chaque principe figure dans la fiche, le cours ou un texte officiel vérifiable ; reformuler, ne jamais recopier un document du prof. Pas de doublon dans un fichier.
- **Ids stables une fois publiés.**
- Ne jamais modifier les principes d'une fiche existante, sauf erreur signalée.

## Corrigés d'exercices (règle de l'utilisateur)

- Un seul corrigé par énoncé : si plusieurs corrigés existent, on les fusionne en un « Corrigé unique » ; la correction du prof fait foi.
- **Détailler tous les calculs** : chaque pourcentage, montant ou écriture est posé avec la formule, les nombres et le résultat (ex. : 0,60 × 0,52 = 0,312, soit 31,2 %).
- **Expliquer chaque étape intermédiaire** : quand un calcul passe par un résultat intermédiaire (nombre de voix, part du capital, produit intermédiaire, chaîne de détention), l'écrire et dire pourquoi on en a besoin, dans l'ordre de la copie (Étape 1, Étape 2…).
- Ajouter une vérification quand c'est possible (autre méthode, total, équilibre débit/crédit).
- Signaler par « Attention » les points discutables, et indiquer quand un corrigé n'a pas été validé par le prof.
- Les corrigés restent dans le Drive privé : jamais leur contenu dans ce dépôt public.
- Presentation obligatoire : suivre docs/MODELE-CORRIGE.md.
- **Corrigés aérés** : une idée par paragraphe, données en puces, chaque calcul sur sa ligne avec le résultat en gras, séparation entre les questions. Voir docs/MODELE-CORRIGE.md.
- **Mise en page obligatoire : squelette HTML de docs/MODELE-CORRIGE.md (section Mise en page)**. Le plus simple : rédiger le corrigé en Markdown avec les rubriques du modèle, puis `node pipeline/tools/corrige-html.mjs` pour obtenir le HTML à importer dans Google Docs.
- **Statut du corrigé dans l'app** : dans `exercices/liens.json`, renseigner `"statutCorrige": "prof"` si le corrigé est conforme à la correction du prof (ou confirmé par lui), `"a-valider"` s'il est rédigé sans correction du prof. Champ facultatif, à remplir dès qu'on connaît le statut, et à mettre à jour si le prof valide plus tard.
- **Schéma des relations entre sociétés obligatoire** dès que l'énoncé met en jeu au moins deux sociétés (détentions en %, tiers, sens de l'opération), avant et après l'opération si elle change la structure. Autres schémas bienvenus, y compris ceux du cours dans le corrigé privé. Voir docs/MODELE-CORRIGE.md.
