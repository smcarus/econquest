# EconQuest

**Une plateforme d'IA open source pour la recherche et l'analyse économiques et des politiques publiques.**

[English](./README.md) · [Español](./README.es.md) · **Français** · [Português](./README.pt.md)

EconQuest est une plateforme gratuite et open source pour étudier et analyser les économies et la
politique économique. Elle s'adresse aux étudiants, aux universitaires, aux professeurs, aux décideurs
publics, aux économistes et à tous ceux qui se situent entre les deux : toute personne qui veut
comprendre ce qui arrive à une économie, pourquoi, et quelles sont les options.

Elle rassemble des chiffres de sources publiques gratuites (le FMI, la Banque mondiale, la Banque des
règlements internationaux, les banques centrales, les instituts statistiques et d'autres) et affiche
chacun avec sa provenance et sa date. Vous pouvez poser des questions à un conseil d'agents d'IA
spécialisés qui ne répondent qu'à partir de ces chiffres, étudier un pays ou en comparer plusieurs,
mener une question de politique jusqu'à plusieurs options chiffrées et une note, mettre des prévisions à
l'épreuve en public et faire un cours sur des données réelles. L'IA tourne sur votre propre ordinateur
avec Ollama, ou avec votre propre clé Google Gemini ; tous les chiffres, graphiques et tests fonctionnent
aussi sans aucune IA.

L'application tourne sur votre propre ordinateur. Il n'y a pas de site EconQuest où s'inscrire ni de compte chez
nous : vos clés, vos recherches enregistrées et vos questions restent chez vous. Toute l'application
est en **anglais, espagnol, français et portugais du Brésil**.

![Page Recherche pour le Brésil : une note claire sur l'économie, avec la source de chaque chiffre, et « Manquant » là où aucune source n'a répondu](docs/images/04-research-summary.png)

*Recherche > Un pays, onglet Résumé (capture en anglais). Chaque chiffre indique sa source et sa date ;
un chiffre qu'aucune source n'a fourni s'affiche « Manquant », avec la raison.*

Ce logiciel sert à la recherche et à l'enseignement ; ce n'est pas un conseil en investissement.

Ceci est une traduction du [README anglais](./README.md), qui fait foi. Le détail de
chaque fonction est dans [Fonctions et détails](./docs/FEATURES.fr.md) ; les notes pour les développeurs
n'existent qu'en anglais.

## Sommaire

- [Pourquoi ce projet](#pourquoi-ce-projet)
- [Pour qui](#pour-qui)
- [Pourquoi utiliser EconQuest](#pourquoi-utiliser-econquest)
- [Gratuit, ouvert et indépendant](#gratuit-ouvert-et-indépendant)
- [La règle : uniquement des chiffres réels](#la-règle--uniquement-des-chiffres-réels)
- [Ce que vous pouvez en faire](#ce-que-vous-pouvez-en-faire)
- [Guide avec captures d'écran](#guide-avec-captures-décran)
- [Démarrage rapide](#démarrage-rapide)
- [Documentation](#documentation)
- [Licence](#licence)

---

## Pourquoi ce projet

Selon les mots du responsable du projet :

> "In 2026 we feel and see the economic effects of poor economic policies. I wanted to see if I could
> make a tool that could assist people in learning and understanding economics, finding multiple and
> optimal financial and policy options, and attempting to bring the best tools to the most
> underserved countries."
>
> (En 2026, nous ressentons et voyons les effets économiques de mauvaises politiques économiques. Je
> voulais voir si je pouvais créer un outil qui aide les gens à apprendre et à comprendre l'économie, à
> trouver des options financières et politiques multiples et optimales, et à apporter les meilleurs
> outils aux pays les moins bien servis.)

Les terminaux économiques professionnels coûtent des dizaines de milliers de dollars par an, ce qui les
met hors de portée de la plupart des étudiants, des journalistes, des petits ministères des finances et
banques centrales, et des analystes des pays qui ont le plus besoin d'une politique économique réfléchie.
EconQuest veut mettre des outils de niveau professionnel entre les mains de tous ceux qui étudient,
enseignent, décident ou interrogent la politique économique, à partir de données officielles gratuites,
avec chaque méthode écrite pour que chacun puisse la vérifier.

---

## Pour qui

- **Étudiants** : vous apprenez l'économie sur des chiffres réels. Chaque graphique dit ce qu'il mesure et
  comment le lire, quatre niveaux d'aide et un glossaire en langage clair expliquent les termes, cinq
  exemples guidés parcourent des cas réels, et les Quêtes vous permettent de faire une prévision et de la
  voir notée quand les données arrivent.
- **Professeurs et enseignants** : vous faites cours sur des données en direct : classes, devoirs,
  commentaires, évaluation par les pairs et carnet de notes (à activer dans Menu > Réglages > Activer ou
  désactiver), avec un guide pour les enseignants en anglais, espagnol et français
  ([docs/TEACHING.fr.md](docs/TEACHING.fr.md)).
- **Universitaires et chercheurs** : des séries sourcées et datées que vous pouvez citer (« Citer » sur
  chaque graphique, tableau et réponse), des carnets de recherche qui se téléchargent avec leurs données
  et des scripts R, Python et Stata, une note de méthode pour chaque modèle, et des tests préenregistrés
  dont chaque verdict reste consigné, réussi ou non.
- **Décideurs publics** dans les ministères des finances, les banques centrales et d'autres organismes
  publics : vous menez une question de politique du problème jusqu'à plusieurs options avec leurs coûts
  et leurs arbitrages, vous voyez comment d'autres pays s'en sont sortis après un changement du même type,
  et vous finissez par une note et une synthèse d'une page pour les non-économistes. Un service qui doit
  rester neutre peut désactiver les écrans de marchés et de trading, limiter l'IA à son propre
  ordinateur ou la désactiver, et remettre une note d'options sans recommandation, avec des citations
  complètes et un fichier de réplication que chacun peut vérifier.
- **Économistes et analystes** des banques centrales, des ministères, des institutions internationales
  et des marchés : des outils sur la soutenabilité de la dette, l'inflation, le change, le financement et
  les marchés, des prévisions avec des fourchettes, et un conseil d'agents qui raisonne à partir des
  chiffres et cite ses sources.
- **Tous ceux qui se situent entre les deux** : journalistes qui confrontent une affirmation aux données,
  personnes qui veulent savoir ce qu'une hausse des taux change à leur prêt ou quel est leur propre taux
  d'inflation, et toute personne curieuse de comprendre pourquoi une économie évolue comme elle le fait.
  Tout est expliqué en langage clair.

La plateforme couvre aussi bien le G20 que les économies à faible revenu, dont les 59 pays de la liste
des pays à faible revenu du FMI et de la Banque mondiale, parce que les pays les moins bien servis par les
outils payants sont souvent ceux où les choix de politique comptent le plus.

---

## Pourquoi utiliser EconQuest

- **Chaque nombre peut être retracé.** Chaque chiffre indique sa source et sa date ; un manque
  s'affiche comme « Manquant », jamais comme une estimation.
- **Des tests publics, échecs compris.** Chaque règle de signal et de prévision est écrite avant
  d'être testée, et chaque résultat reste consigné ([historique](docs/TRACK_RECORD.md), en anglais).
  Les prévisions de change du conseil lui-même et les prix de Polymarket sont notés aussi, et quand une
  prévision échoue à son test, l'application montre la règle simple qui a fait au moins aussi bien.
- **L'IA explique, elle ne fournit jamais de chiffres.** Les réponses sont vérifiées par rapport aux
  chiffres de l'application et étiquetées. Chaque chiffre, graphique et test fonctionne sans IA.
- **Prête pour les services de politique publique.** Un interrupteur masque les écrans de trading, un
  verrou d'IA garde les questions sur l'ordinateur du service ou désactive l'IA, et chaque note cite
  chaque chiffre en entier. Menu > À propos du projet dit qui fait et qui finance l'application, avec
  une déclaration de neutralité et un registre public des corrections.
- **Conçue aussi pour les pays à faible revenu.** Envois de fonds, aide, prix alimentaires,
  catastrophes et les 59 pays de la liste des pays à faible revenu du FMI et de la Banque mondiale, à
  côté du G20.
- **De la question à la note de politique.** Une revue de politique va du problème aux options, aux
  précédents, à une note et à un résumé d'une page pour les non-économistes.
- **À vous, sur votre ordinateur.** Pas de compte, pas de frais, pas de suivi. Vos clés et vos
  recherches restent chez vous.
- **Quatre langues, quatre niveaux d'aide.** Anglais, espagnol, français et portugais du Brésil, avec
  une aide en langage clair.

**Ce qu'elle ne fait pas.** Elle n'a pas de données de marché payantes, sauf si vous utilisez votre
propre compte ; les notations de crédit et le consensus des analystes s'affichent comme « Manquant ».
C'est un logiciel de recherche et d'enseignement, pas un conseil en investissement.

---

## Gratuit, ouvert et indépendant

- **L'application est gratuite**, sur tous les ordinateurs, et le restera. Pas d'offre payante ni de
  publicité.
- **Aucun suivi.** L'application n'envoie rien sur vous au projet : ni comptage d'usage, ni rapport
  de plantage, ni outil d'analyse. Ce qui quitte votre ordinateur, et quand, est listé dans
  [docs/PRIVACY.md](./docs/PRIVACY.md) (en anglais).
- **Open source.** Le code est sous licence Apache 2.0 ; la documentation, les notes de méthode et le
  contenu pédagogique sous CC BY 4.0 : chacun peut les utiliser, les modifier et les partager.
- **Dons, uniquement via le site du projet**, par GitHub Sponsors et Open Source Collective, une fois que
  le projet aura un hôte fiscal. D'ici là, aucun don n'est accepté ([GOVERNANCE.md](./GOVERNANCE.md)).
  Les donateurs n'ont aucun mot à dire sur les méthodes, les résultats ou les pays couverts.
- **Dépôt public :** [github.com/e-conquest/econquest](https://github.com/e-conquest/econquest), avec
  l'application prête à l'emploi sur `ghcr.io/e-conquest/econquest`.

---

## La règle : uniquement des chiffres réels

Un chiffre n'apparaît que s'il vient d'une source en direct, d'une série officielle ou de votre propre
fichier. Tout le reste s'affiche **Manquant**, avec la raison (« À configurer », « La source n'a pas
répondu », « Pas encore de source »). Il n'y a aucun chiffre intégré, d'exemple ou estimé par une IA dans
l'application. Si l'application ne connaît pas un chiffre, elle le dit au lieu de le deviner.

Les données payantes (par exemple les prix de CDS, LSEG, EPFR, les notations ou le consensus des
analystes) ne sont utilisées qu'à partir de votre propre compte ou fichier, derrière un interrupteur dans
les Réglages, et ne sont jamais transmises dans les téléchargements ou les copies partagées. Si vous
payez déjà Macrobond, Trading Economics ou EODHD, vous pouvez le connecter avec votre propre clé et
choisir les séries voulues ; ces chiffres restent sur votre ordinateur.

---

## Ce que vous pouvez en faire

- **Poser une question en langage courant** dans l'Espace de travail, dans le Chat du conseil. Des
  agents spécialisés répondent à partir des chiffres de l'application, chacun avec sa source, et les
  questions « et si » reçoivent une réponse en dix parties, dont qui gagne et qui perd et comment la mettre en œuvre.
- **Étudier un pays** dans Recherche > Un pays : un résumé clair, les marchés et les signaux, des
  graphiques sur de longues années, des prévisions avec leurs marges et des outils pour la dette,
  l'inflation, la monnaie, la météo et les catastrophes.
- **Comparer des pays** côte à côte, en commençant par le G20 ou par les 15 plus grands pays à faible
  revenu.
- **Tester un choix de politique** dans Revue de politique, du problème à une note et à un résumé
  d'une page pour les non-économistes, et voyez comment les pays ont évolué après le même type de
  changement. Une note d'options présente les options côte à côte, sans classement, et *Est-ce
  réalisable ?* montre combien l'État collecte d'impôts, s'il dépense son budget comme il a été
  approuvé et quelle part de l'emploi est informelle.
- **Vérifier n'importe quelle réponse** : un fichier de réplication sous chaque réponse et chaque revue
  de politique contient tous les chiffres utilisés, et `npm run replay` recalcule chaque nombre obtenu
  sans IA. Pour partager avec quelqu'un qui ne peut rien installer, enregistrez une revue de politique
  en une seule page hors ligne.
- **Rédiger un rapport** en Markdown ou en PDF, avec chaque source et chaque date.
- **Voir ce que cela signifie pour vous** : votre propre taux d'inflation selon vos dépenses, et l'effet
  d'une variation des taux sur la mensualité de votre prêt, conservé uniquement dans votre navigateur.
- **Apprendre en chemin** avec quatre niveaux d'aide, un glossaire en langage clair, cinq exemples
  guidés et trois études de cas de décisions passées (Indonésie, Kenya et Ghana), chaque chiffre cité
  de sa source.
- **S'exercer à la prévision avec les Quêtes** : des questions ouvertes réglées par des chiffres réels,
  un pack de départ de 25 problèmes et des classes pour les enseignants (à activer dans Menu > Réglages
  > Activer ou désactiver).
- **Ajouter des jeux de données que vous téléchargez vous-même** (règles budgétaires, catastrophes,
  prix alimentaires, anciennes prévisions du FMI et d'autres) dans Menu > Réglages > Fichiers de
  données, sans terminal ; l'application vérifie chaque fichier aussitôt.
- **Utiliser les chiffres dans R, Python, Stata ou Excel**, ou y connecter un autre programme.

Chaque chiffre, graphique et test fonctionne sans aucun modèle d'IA. La liste complète des tâches et
des outils est dans **[Fonctions et détails](docs/FEATURES.fr.md#ce-que-vous-pouvez-en-faire)**.

---

## Guide avec captures d'écran

Le guide complet, avec des étapes numérotées pour chaque tâche, se trouve dans
**[docs/GUIDE.fr.md](./docs/GUIDE.fr.md)**. Il couvre : le premier démarrage, interroger le conseil
(y compris ce que ferait un changement), étudier un pays et ses outils, comparer des pays, mener une revue de politique et rédiger un rapport, choisir un modèle
d'IA, les outils et la vérification des données, la langue et les niveaux d'aide, les outils météo et assurance,
l'usage sur téléphone et l'essai des Quêtes.

| | |
| --- | --- |
| ![Réponse du Chat du conseil avec une réponse courte selon les règles déclarées de l'application et ce que les agents ont trouvé](docs/images/02-council-answer.png) **Interrogez le conseil.** La réponse vient d'abord, chaque ligne avec ses chiffres ; le panneau des agents montre qui a répondu et pourquoi. | ![Historique et données : taux directeur du Brésil avec sa source et les boutons de téléchargement](docs/images/06-history.png) **Lisez l'historique.** Chaque graphique dit ce qu'il mesure, à qui est le chiffre et comment le lire. |
| ![Comparer des pays : pistes pour la liste du G20](docs/images/10-compare.png) **Comparez des pays.** Pistes et écarts entre marchés et données. | ![Page Revue de politique avec le formulaire de nouvelle revue](docs/images/12-policy-review.png) **Examinez une politique.** Du problème à la note. |
| ![Réglages > Modèle d'IA avec Ollama](docs/images/13-settings-ai.png) **Choisissez un modèle d'IA.** Modèle rapide pour les bureaux, grand modèle pour l'arbitre. | ![Page Recherche en français](docs/images/17-research-fr.png) **Changez de langue.** Bouton EN / ES / FR / PT dans l'en-tête. |

Les captures ont été prises le 24 novembre 2026 (le menu, les Quêtes et Réglages > Activer ou désactiver
le 28 novembre ; Pairs le 13 novembre)
sur une version locale de la branche principale, qui
rejouait des réponses enregistrées le 5 novembre 2026, uniquement des sources dont les conditions
permettent de transmettre les données. C'est pourquoi beaucoup de chiffres s'affichent « Manquant » ; sur
un ordinateur qui atteint les sources, davantage se remplissent. La plupart sont en anglais ; la dernière
montre l'application en français.

---

## Démarrage rapide

> **Pas encore public.** La copie publique sur github.com/e-conquest/econquest et l'application prête
> à l'emploi sur `ghcr.io/e-conquest/econquest` ne sont pas encore publiées : les liens de
> téléchargement et l'adresse `git clone` ci-dessous ne fonctionnent pas avant cela. Cette note sera
> retirée le jour de leur publication. D'ici là, les testeurs installent l'application à partir du code
> sur github.com/smcarus/econquest : les étapes sont dans [docs/TESTING.md](docs/TESTING.md) (en anglais).

**Vous débutez ?** [docs/INSTALL.md](docs/INSTALL.md) (en anglais) est un guide pas à pas : installez
Docker Desktop, téléchargez un fichier et lancez l'application prête à l'emploi. Rien à compiler ni à
programmer.

**Application prête à l'emploi.** Installez [Docker Desktop](https://www.docker.com/products/docker-desktop/)
et lancez-le. Ouvrez ensuite un terminal et tapez ces lignes.

Sur un Mac ou sous Linux, dans l'application **Terminal** :

```sh
mkdir econquest
cd econquest
curl -fsSLO https://raw.githubusercontent.com/e-conquest/econquest/main/deploy/quick-start/compose.yml
docker compose up -d
```

Sous Windows, dans **PowerShell** (cherchez-le dans le menu Démarrer) :

```powershell
mkdir econquest
cd econquest
Invoke-WebRequest -Uri https://raw.githubusercontent.com/e-conquest/econquest/main/deploy/quick-start/compose.yml -OutFile compose.yml
docker compose up -d
```

Ouvrez ensuite **http://localhost:3737** dans votre navigateur. Il vous faut macOS, Windows 10 ou 11, ou
Linux 64 bits, 8 Go de mémoire (4 Go en mode léger) et 5 Go d'espace disque libre ; toutes les tailles
sont dans [Fonctions et détails](docs/FEATURES.fr.md#configuration-requise-et-tailles).

**Ordinateur portable modeste** (4 Go de mémoire ou peu de disque) : mettez `LIGHT_MODE=on` dans un
fichier `.env` à côté de `compose.yml` avant de démarrer : dans le terminal, `echo LIGHT_MODE=on > .env` sur un Mac ou sous
Linux, ou `Set-Content .env LIGHT_MODE=on` dans PowerShell sous Windows. Le mode léger ne fait tourner aucun modèle
d'IA sur votre ordinateur (le conseil utilise votre propre clé Gemini, ou reste éteint), laisse de côté
les 3,4 Go de fichiers d'actualité GDELT et ne télécharge que les pays de votre liste. Depuis le code :
`scripts/start-mac.sh --light`, ou `scripts\start-windows-light.bat` sous Windows.

**Depuis le code** (Node.js 20.19 ou plus récent, ou 22.12 ou plus récent) :

```sh
git clone https://github.com/e-conquest/econquest.git
cd econquest
npm install
npm run go           # met à jour, installe, démarre l'application et lance le téléchargement quotidien
```

`npm run go` récupère le code le plus récent, installe les paquets, télécharge les modèles d'IA si vous
utilisez Ollama, reconstruit et démarre l'application Docker sur http://localhost:3737 et celle de
développement sur http://localhost:3000, et lance le téléchargement quotidien des données en arrière-plan.
Sur Mac, vous pouvez double-cliquer sur `econquest-mac.command` (Windows : `scripts/start-windows.bat`).

### Premier démarrage

Sous l'accueil du chat, une courte carte, **Nouveau ici ? Trois étapes**, indique par où commencer
(poser une question, ouvrir Recherche et, si vous le souhaitez, ajouter un modèle d'IA) jusqu'à ce que
vous appuyiez sur **Compris**. Ensuite :

1. **Voyez quelles sources répondent :** Menu > Outils > Connexions de données (ou `npm run check:data`).
2. **Ajoutez une clé FRED gratuite** dans Menu > Réglages > Clés de données gratuites. Elle fournit les
   rendements officiels à 10 ans de plusieurs pays.
3. **Choisissez un modèle d'IA** dans Menu > Réglages > Modèle d'IA ([Modèles d'IA](docs/FEATURES.fr.md#modèles-dia--lequel-choisir-tailles-et-réglages)).
4. **Choisissez vos pays** avec Modifier sur la carte de la liste de suivi.
5. **Choisissez la langue et le niveau d'aide** avec les boutons de l'en-tête.

Les clés sont enregistrées dans `data/local/settings.json` (jamais dans git, ni dans les sauvegardes, ni
dans le journal d'audit).

---

## Documentation

- [docs/FEATURES.fr.md](./docs/FEATURES.fr.md) : tout ce que fait l'application, en détail, en français
- [docs/GUIDE.fr.md](./docs/GUIDE.fr.md) : guide pas à pas avec captures, en français
- [docs/TEACHING.fr.md](./docs/TEACHING.fr.md) : enseigner avec les quêtes en classe, de l'installation au carnet de notes, en français
- En anglais : [INSTALL.md](./docs/INSTALL.md) (installation), [USER_MANUAL.md](./docs/USER_MANUAL.md)
  (manuel), [GLOSSARY.md](./docs/GLOSSARY.md) (glossaire ; aussi dans l'application en français),
  [METHODOLOGY.md](./docs/METHODOLOGY.md), [HOW_IT_WORKS.md](./docs/HOW_IT_WORKS.md), [METHODS.md](./docs/METHODS.md),
  [TRACK_RECORD.md](./docs/TRACK_RECORD.md), [DATA_SOURCES.md](./docs/DATA_SOURCES.md),
  [DATA_LICENCES.md](./docs/DATA_LICENCES.md), [DATA_API.md](./docs/DATA_API.md), [DEPLOYMENT.md](./docs/DEPLOYMENT.md),
  [POLICY_REVIEW.md](./docs/POLICY_REVIEW.md), [QUESTS.md](./docs/QUESTS.md),
  [ROADMAP.md](./docs/ROADMAP.md), [HOME_SERVER.md](./docs/HOME_SERVER.md),
  [PRIVACY.md](./docs/PRIVACY.md), [NEUTRALITY.md](./docs/NEUTRALITY.md), [CORRECTIONS.md](./docs/CORRECTIONS.md), [TESTING.md](./docs/TESTING.md), [ACCESSIBILITY.md](./docs/ACCESSIBILITY.md), [SECURITY.md](./docs/SECURITY.md), [ARCHITECTURE.md](./docs/ARCHITECTURE.md), [CONTRIBUTING.md](./CONTRIBUTING.md)
- Développeurs : [For developers, dans Fonctions et détails en anglais](./docs/FEATURES.md#for-developers)

---

## Licence

Code : [Apache License 2.0](./LICENSE). Documentation, notes de méthode, registres de validation, captures
d'écran et contenu des Quêtes : [CC BY 4.0](./LICENSE-docs.md). Les chiffres des sources externes gardent
leurs propres conditions ([docs/DATA_LICENCES.md](./docs/DATA_LICENCES.md)). Les contributions sont signées
selon le Developer Certificate of Origin (DCO). Pour citer le logiciel, utilisez
[CITATION.cff](./CITATION.cff).
