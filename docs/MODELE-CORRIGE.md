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

## Mise en page aérée (obligatoire)

Le corrigé doit se lire d'un coup d'œil, comme une copie propre :

- **Une idée par paragraphe**, trois lignes au plus. Pas de paragraphe qui enchaîne plusieurs calculs.
- **Données utiles** en liste à puces (une donnée par puce), jamais en une longue phrase.
- **Chaque étape** commence par son libellé en gras sur sa propre ligne ; le calcul est posé seul sur une ligne, puis le résultat en gras.
- Listes et tableaux plutôt que phrases longues dès qu'il y a plus de deux éléments.
- Un paragraphe vide entre deux étapes et une ligne de séparation (`hr`) entre deux questions.
- **Conclusion** courte : une ou deux lignes, résultat en gras.

## Schéma des relations entre sociétés (obligatoire)

Dès que l'énoncé met en jeu au moins deux sociétés (groupe, filiales, participation, fusion, apport partiel d'actif, scission, consolidation, conventions entre sociétés), le corrigé contient un schéma des relations :

- **Où** : `h3` **Schéma des relations**, juste après la section Méthode (ou au début de l'exercice concerné), avec une phrase qui dit ce qu'il montre. Un nouveau schéma « après l'opération » est ajouté quand l'opération change la structure (fusion, apport, scission).
- **Contenu** : chaque société dans une boîte ; flèches de détention avec le pourcentage (capital et, s'ils diffèrent, droits de vote) ; actionnaires tiers ; sens de l'opération (absorbe, apporte, reçoit des titres) ; nombre d'actions si l'énoncé le donne.
- **Format** : dans le Google Doc, un schéma en texte dans un paragraphe en police à chasse fixe (`Courier New`), par exemple :

```
   [ TIERS ]            [ POLY ]
       │ 60 %              │ 40 %
       └───────┬───────────┘
               ▼
          [ KROME ]   ── absorbée par ──▶  POLY
```

  ou un tableau. Une image est possible si elle s'importe correctement : relire le document après création.
- Les autres schémas (chaîne de détention, frise, arbre de décision, flux) restent bienvenus quand ils aident.
- **Schémas du cours ou de l'énoncé** : on peut les reprendre dans le corrigé (document privé du Drive), en citant la source (« Schéma repris du cours, chapitre N »). Ne jamais les copier dans ce dépôt public.
- Un schéma ne remplace jamais le calcul détaillé : il le complète.
