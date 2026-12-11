# Modèle unique de corrigé

Tous les corrigés liés dans l'onglet Exercices (`exercices/liens.json`) suivent exactement cette présentation. Les corrigés sont des Google Docs privés dans le Drive : ce fichier ne contient que la forme, jamais de contenu de cours ni de corrigé.

## Création du document

- Google Doc créé à partir du HTML de la section « Mise en page » (styles en ligne) : `h1`, `h2`, `h3`, `p`, `ul`/`ol`/`li`, `b`, `i`, `span`, `table`.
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
- Un paragraphe vide entre deux étapes et entre deux questions (pas de `hr` : Google Docs le colle au titre suivant).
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

## Mise en page (HTML pour Google Docs)

Présentation moderne, même esprit que l'app : beaucoup d'air, encadrés doux, une couleur par type de bloc. Les rubriques ci-dessus ne changent pas ; seule la forme est fixée ici.

**Outils** (aucun contenu dans le dépôt, seulement la forme) :

- `node pipeline/tools/corrige-html.mjs corrige.md > corrige.html` : transforme un corrigé rédigé avec les rubriques ci-dessus (Markdown simple, ou le texte que renvoie `read_file_content` sur un Google Doc) en HTML conforme au squelette ci-dessous.
- Créer le Google Doc avec `create_file` (`contentMimeType: text/html`, titre `Corrigé – …`, même dossier que l'énoncé), puis le relire avec `read_file_content`.
- `node pipeline/tools/corrige-compare.mjs ancien.md nouveau.md` : quand on remet en forme un corrigé existant, vérifie que chaque mot de l'ancien se retrouve, dans l'ordre, dans le nouveau. Ne mettre l'ancien à la corbeille qu'après un « ✓ texte identique ».

**Ce que Google Docs garde à l'import HTML** : titres `h1`–`h3`, gras, italique, couleur et taille du texte, tableaux avec bordures fines et fond de cellule. **Ce qu'il ignore** : `div` colorées, `border-radius`, ombres, flex, `hr` (fusionné dans le titre suivant : ne pas l'utiliser). D'où des encadrés faits de tableaux.

**Règles :**

- Police Arial/Helvetica, texte 11 pt, interligne 1.4, encre `#1F2937` ; paragraphes espacés (8 pt après).
- `h1` sobre 20 pt `#0F172A`, puis la sous-ligne grise 10 pt `#6B7280` « DSCG · UE N · Chapitre N · Corrigé ».
- En-tête Sources / Statut / Légende dans un tableau 2 colonnes, fond `#F5F7FA`, bordure 1 pt `#E3E8EF`. Statut en gras et en couleur : vert `#1E7F4F` « conforme à la correction du prof », orange `#B45309` « rédigé sans correction du prof, à valider en cours ».
- `h2` 15 pt pour Méthode, À retenir, Points à vérifier ; `h2` en bleu `#2563EB` pour « Exercice N – … » ; `h3` 12,5 pt bleu pour « Question N – … », précédé d'un paragraphe vide.
- **Encadrés** = tableau d'une ligne : 1re cellule étroite (4 pt) pleine de la couleur forte, 2e cellule au fond doux :

| Bloc | Fond | Barre | Contenu |
|---|---|---|---|
| Méthode | `#EAF2FF` | `#2563EB` | toute la section Méthode |
| Étape n, Vérification | `#F7F8FA` | `#94A3B8` | libellé « Étape 1 – … » en gras bleu `#2563EB`, calculs, résultat |
| Conclusion | `#ECFDF3` | `#16A34A` | libellé en gras vert, conclusion |
| Attention | `#FFF7ED` | `#EA580C` | le paragraphe « Attention » |
| À retenir | `#F3F0FF` | `#7C3AED` | toute la section À retenir |

- Libellés sans encadré (Données utiles, Problème de droit, Règles de droit, Application, Réponse attendue, Vocabulaire, Explication, Pièges) : gras bleu `#2563EB` sur leur propre ligne.
- **Calculs** : une opération par ligne, police à chasse fixe (`Roboto Mono`, 10,5 pt, retrait 12 pt) pour aligner les nombres, puis « **Résultat : …** » en gras.
- **Tableaux de chiffres** : bordures 1 pt `#E3E8EF`, en-tête fond `#F1F4F8` en gras `#334155`, nombres alignés à droite.
- Repères `[Prof]` en gras vert `#1E7F4F` 9 pt ; `(hors cours)` en gras violet `#7C3AED` 9 pt ; le mot « Attention » en gras orange `#EA580C`.
- Points à vérifier : liste à puces simple, sans encadré.
- Schémas en texte : paragraphe `Courier New` 10 pt, espaces insécables, lignes séparées par `<br>`.

**Squelette** (les `…` sont à remplacer ; tout le style est en ligne) :

```html
<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.4;color:#1F2937">

<h1 style="font-family:Arial,Helvetica,sans-serif;font-size:20pt;font-weight:bold;color:#0F172A;margin:0 0 4pt 0">Corrigé – UE4 Ch03 – …</h1>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:10pt;color:#6B7280;margin:0 0 14pt 0;letter-spacing:0.5pt">DSCG · UE 4 · Chapitre 3 · Corrigé</p>

<table style="border-collapse:collapse;width:100%;margin:0 0 14pt 0">
<tr><td style="background-color:#F5F7FA;border:1pt solid #E3E8EF;padding:6pt 10pt;width:18%;font-weight:bold;color:#475569;font-size:10pt">Sources</td>
    <td style="background-color:#F5F7FA;border:1pt solid #E3E8EF;padding:6pt 10pt;font-size:10pt">…</td></tr>
<tr><td style="background-color:#F5F7FA;border:1pt solid #E3E8EF;padding:6pt 10pt;width:18%;font-weight:bold;color:#475569;font-size:10pt">Statut</td>
    <td style="background-color:#F5F7FA;border:1pt solid #E3E8EF;padding:6pt 10pt;font-size:10pt"><span style="color:#1E7F4F;font-weight:bold">conforme à la correction du prof</span></td></tr>
<tr><td style="background-color:#F5F7FA;border:1pt solid #E3E8EF;padding:6pt 10pt;width:18%;font-weight:bold;color:#475569;font-size:10pt">Légende</td>
    <td style="background-color:#F5F7FA;border:1pt solid #E3E8EF;padding:6pt 10pt;font-size:10pt"><i><span style="color:#1E7F4F;font-weight:bold;font-size:9pt">[Prof]</span> = repris de la correction du prof · <span style="color:#7C3AED;font-weight:bold;font-size:9pt">(hors cours)</span> = complément non vu en cours · Attention = point discutable</i></td></tr>
</table>

<h2 style="font-family:Arial,Helvetica,sans-serif;font-size:15pt;font-weight:bold;color:#0F172A;margin:20pt 0 6pt 0">Méthode</h2>
<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0"><tr>
  <td width="5" style="width:4pt;background-color:#2563EB;border:none;padding:0;font-size:1pt">&nbsp;</td>
  <td style="background-color:#EAF2FF;border:none;padding:8pt 12pt">
    <ul style="margin:2pt 0 8pt 0;padding-left:18pt"><li style="margin:0 0 4pt 0">…</li></ul>
  </td></tr></table>

<h2 style="font-family:Arial,Helvetica,sans-serif;font-size:15pt;font-weight:bold;color:#2563EB;margin:20pt 0 6pt 0">Exercice 1 – …</h2>
<h3 style="font-family:Arial,Helvetica,sans-serif;font-size:12.5pt;font-weight:bold;color:#2563EB;margin:14pt 0 6pt 0">Question 1 – …</h3>

<p style="margin:0 0 8pt 0"><b style="color:#2563EB">Données utiles.</b></p>
<ul style="margin:2pt 0 8pt 0;padding-left:18pt"><li style="margin:0 0 4pt 0">…</li></ul>

<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0"><tr>
  <td width="5" style="width:4pt;background-color:#94A3B8;border:none;padding:0;font-size:1pt">&nbsp;</td>
  <td style="background-color:#F7F8FA;border:none;padding:8pt 12pt">
    <p style="margin:0 0 8pt 0"><b style="color:#2563EB">Étape 1 – …</b></p>
    <p style="margin:0 0 8pt 12pt;font-family:'Roboto Mono','Courier New',monospace;font-size:10.5pt">800 × 5 % = 40</p>
    <p style="margin:0 0 8pt 0"><b>Résultat : …</b> <span style="color:#1E7F4F;font-weight:bold;font-size:9pt">[Prof]</span></p>
    <p style="margin:0 0 8pt 0">Pourquoi ce résultat intermédiaire est utile : …</p>
  </td></tr></table>

<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0"><tr>
  <td width="5" style="width:4pt;background-color:#16A34A;border:none;padding:0;font-size:1pt">&nbsp;</td>
  <td style="background-color:#ECFDF3;border:none;padding:8pt 12pt">
    <p style="margin:0 0 8pt 0"><b style="color:#16A34A">Conclusion.</b></p>
    <p style="margin:0">… <b>résultat</b> …</p>
  </td></tr></table>

<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0"><tr>
  <td width="5" style="width:4pt;background-color:#EA580C;border:none;padding:0;font-size:1pt">&nbsp;</td>
  <td style="background-color:#FFF7ED;border:none;padding:8pt 12pt">
    <p style="margin:0"><span style="color:#EA580C;font-weight:bold">Attention</span> : …</p>
  </td></tr></table>

<table style="border-collapse:collapse;width:100%;margin:6pt 0 12pt 0">
  <tr><td style="border:1pt solid #E3E8EF;padding:5pt 8pt;background-color:#F1F4F8;font-weight:bold;color:#334155">Élément</td>
      <td style="border:1pt solid #E3E8EF;padding:5pt 8pt;background-color:#F1F4F8;font-weight:bold;color:#334155">Montant (€)</td></tr>
  <tr><td style="border:1pt solid #E3E8EF;padding:5pt 8pt">…</td>
      <td style="border:1pt solid #E3E8EF;padding:5pt 8pt;text-align:right">1 200</td></tr>
</table>

<p style="margin:0;font-size:6pt">&nbsp;</p>
<h3 style="font-family:Arial,Helvetica,sans-serif;font-size:12.5pt;font-weight:bold;color:#2563EB;margin:14pt 0 6pt 0">Question 2 – …</h3>
…

<h2 style="font-family:Arial,Helvetica,sans-serif;font-size:15pt;font-weight:bold;color:#0F172A;margin:20pt 0 6pt 0">À retenir</h2>
<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0"><tr>
  <td width="5" style="width:4pt;background-color:#7C3AED;border:none;padding:0;font-size:1pt">&nbsp;</td>
  <td style="background-color:#F3F0FF;border:none;padding:8pt 12pt">
    <ul style="margin:2pt 0 8pt 0;padding-left:18pt"><li style="margin:0 0 4pt 0">…</li></ul>
  </td></tr></table>

<h2 style="font-family:Arial,Helvetica,sans-serif;font-size:15pt;font-weight:bold;color:#0F172A;margin:20pt 0 6pt 0">Points à vérifier</h2>
<ul style="margin:2pt 0 8pt 0;padding-left:18pt"><li style="margin:0 0 4pt 0">…</li></ul>

</body></html>
```
