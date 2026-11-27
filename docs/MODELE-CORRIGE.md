# Modèle unique de corrigé

Tous les corrigés liés dans l'onglet Exercices (`exercices/liens.json`) suivent exactement cette présentation. Les corrigés sont des Google Docs privés dans le Drive : ce fichier ne contient que la forme, jamais de contenu de cours ni de corrigé.

## Création du document

- Google Doc créé à partir d'un HTML simple : `h1`, `h2`, `h3`, `p`, `ul`/`ol`/`li`, `b`, `i`, `table`.
- Rangé dans le même dossier du Drive que l'énoncé ou le corrigé qu'il remplace.
- Un corrigé par énoncé. Un corrigé commun à plusieurs énoncés est scindé.

## Titre

- Nom du fichier : `Corrigé – UE<N> Ch<NN> – <titre court de l'énoncé>`, par exemple `Corrigé – UE4 Ch03 – Périmètre de consolidation`.
- `h1` : le même texte que le nom du fichier.

## En-tête

Trois paragraphes, puis une ligne de légende :

1. **`DSCG · UE N · Chapitre N · Corrigé`** (en gras).
2. `Sources : ` suivi de la liste des documents utilisés (correction du prof, corrigé détaillé, notes de cours).
3. `Statut : ` suivi de `conforme à la correction du prof` ou de `rédigé sans correction du prof, à valider en cours`.
4. Légende : `[Prof] = repris de la correction du prof · (hors cours) = complément non vu en cours · Attention = point discutable`.

## Corps

- `h2` **Méthode** : 3 à 6 puces de rappels utiles pour tout l'énoncé.
- Pour chaque exercice, `h2` **Exercice N – <titre>** ; pour chaque question, `h3` **Question N – <objet>**.
- Sous chaque question, des libellés en gras qui dépendent de la matière :

| Matière | Libellés, dans cet ordre |
|---|---|
| Droit, matières rédactionnelles | **Problème de droit.** · **Règles de droit.** (puces : articles, jurisprudence avec la date exacte) · **Application.** (puces, un fait par puce) · **Conclusion.** |
| Matières chiffrées | **Données utiles.** · **Étape 1 – …**, **Étape 2 – …** (formule, nombres, résultat, et pourquoi ce résultat intermédiaire est utile) · **Vérification.** quand c'est possible · **Conclusion.** · tableau récapitulatif si l'énoncé demande un tableau |
| Anglais | **Réponse attendue.** · **Vocabulaire.** · **Explication.** (grammaire) · **Pièges.** |

## Fin

- `h2` **À retenir** : 5 à 8 puces.
- `h2` **Points à vérifier** : contradictions tranchées, erreurs corrigées, points « Attention ». Écrire « Aucun » s'il n'y en a pas.

## Règles de fond

Celles de la section « Corrigés d'exercices » de `CLAUDE.md` :

- La correction du prof fait foi ; ses réponses sont reprises et marquées `[Prof]`.
- Détailler tous les calculs : formule, nombres, résultat.
- Expliquer chaque étape intermédiaire et pourquoi on en a besoin.
- Ne rien inventer ; signaler par « Attention » ce qui est discutable.
- Aucun contenu du prof ni des corrigés dans le dépôt public.

## Schémas (facultatif)

Un schéma est bienvenu quand il rend le raisonnement plus clair, sans obligation. Exemples : organigramme d'un groupe avec les pourcentages, chaîne de détention, frise chronologique, arbre de décision, schéma de flux (contrats, opérations).

- **Format** : dans le Google Doc, un schéma en texte (flèches et pourcentages, par exemple `IF ── 60 % ──▶ ACACIA ── 30 % ──▶ SAPIN`) dans un paragraphe en police à chasse fixe, ou un tableau. Une image est possible si elle s'importe correctement dans le document : relire le document après création.
- **Schémas du cours ou de l'énoncé** : on peut les reprendre dans le corrigé (document privé du Drive), en citant la source (« Schéma repris du cours, chapitre N »). Ne jamais les copier dans ce dépôt public.
- **Placement** : sous le titre « Données utiles » ou « Application » de la question concernée, avec une phrase qui dit ce qu'il montre.
- Un schéma ne remplace jamais le calcul détaillé : il le complète.
