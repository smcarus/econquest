# Fonctions et détails

[English](./FEATURES.md) · [Español](./FEATURES.es.md) · **Français** · [Português](./FEATURES.pt.md)

Tout ce que fait EconQuest, la plateforme d'IA open source pour la recherche et l'analyse économiques
et des politiques publiques, en détail : chaque tâche et chaque outil, les tailles et la configuration
requise, les modèles d'IA et leurs réglages, les langues, les Quêtes, les sources de données, la façon
de vérifier les chiffres et la feuille de route. La courte présentation et les étapes d'installation
sont dans le [README](../README.fr.md). Ceci est une traduction de la [version
anglaise](./FEATURES.md), qui fait foi ; les commandes et les notes pour les développeurs n'existent
qu'en anglais.

## Sommaire

- [Ce que vous pouvez en faire](#ce-que-vous-pouvez-en-faire)
- [Configuration requise et tailles](#configuration-requise-et-tailles)
- [Modèles d'IA : lequel choisir, tailles et réglages](#modèles-dia--lequel-choisir-tailles-et-réglages)
- [Langues](#langues)
- [Quêtes : des solutions économiques à plusieurs](#quêtes--des-solutions-économiques-à-plusieurs)
- [D'où viennent les données](#doù-viennent-les-données)
- [Comment le vérifier](#comment-le-vérifier)
- [Feuille de route](#feuille-de-route)

---

## Ce que vous pouvez en faire

| Tâche | Où | Ce que vous obtenez |
| --- | --- | --- |
| Poser une question en langage courant | **Espace de travail** (Chat du conseil) | Des agents spécialisés répondent à partir des chiffres de l'application, chacun avec sa source ; sans modèle d'IA, une réponse courte selon les règles déclarées de l'application vient d'abord ; avec un modèle d'IA, un agent de synthèse rédige une courte note qui ne peut citer que leurs chiffres, et un contrôle signale tout chiffre impossible à retracer |
| Demander ce que ferait un changement | **Espace de travail** (Chat du conseil) | Demandez « que se passerait-il pour la Turquie si la Fed relevait ses taux d'un point ? ». L'application vous montre le changement qu'elle a compris (vous pouvez modifier les ampleurs et reposer la question), le Scenario Agent met les chiffres d'aujourd'hui à côté des chiffres après le changement, liste ce qui s'est passé lors d'épisodes passés du même type et ce qu'ont trouvé des études publiées, et la réponse arrive en dix parties (dont qui gagne et qui perd, et comment la mettre en œuvre), chacune marquée du type d'éléments sur lequel elle repose |
| Utiliser le modèle pays de la Banque mondiale elle-même | **Historique et données > Prévisions du FMI par édition**, et les questions « et si... ? » du Chat du conseil | Pour la Bolivie, la Croatie, l'Irak, le Népal, le Pakistan et la Turquie, une fois le service optionnel des modèles activé ([guide d'installation](./INSTALL.md#add-the-world-bank-country-models-optional), en anglais) : la trajectoire de base enregistrée dans le modèle public MFMod de la Banque mondiale, et *Essayez un choc dans le modèle* (prix mondiaux du pétrole ou des produits alimentaires, achats de l'État, ou taux directeur là où le modèle en a un), montré comme l'écart à la trajectoire propre du modèle, car les copies publiques ont des données anciennes. Le Scenario Agent ajoute la réponse du modèle aux questions sur le pétrole, l'alimentation et le taux directeur. Une vérification écrite avant le vrai calcul teste que l'application reproduit les résultats de la Banque mondiale elle-même |
| Étudier un pays | **Recherche > Un pays** | Résumé, Marchés et signaux, Historique et données, Sources. Historique et données montre le graphique de l'historique, puis un menu d'outils en huit groupes qui s'ouvrent un par un : graphiques sur des années, estimations du présent et prévisions avec intervalles, écart de production, soutenabilité de la dette, adéquation des réserves, règles de politique monétaire, alerte précoce de crise, courbe des taux, moteurs de l'inflation, comptabilité de la croissance, prévisions du FMI par édition, et vues « à une date passée ». Pour les pays à revenu plus faible : envois de fonds, aide reçue, inclusion financière, prix des matières premières et termes de l’échange, prix alimentaires et sécurité alimentaire, et catastrophes naturelles. Météo dans la capitale depuis 1981 et sur tout le pays depuis 1901, prix du riz, du blé, du maïs et du soja depuis 1960, un outil de conception d'assurance paramétrique (coût de sinistralité, prix équitable, périodes de retour, risque de base), un modèle de pertes dues aux catastrophes et les trajectoires des cyclones tropicaux. Comment la monnaie est gérée dans les faits, actifs de la banque centrale et tension sur le financement en dollars. Pour les administrations et les élus : crédibilité du budget (quelle part du budget voté a été dépensée, avec les bandes de note PEFA), un suivi de l'exécution du budget à partir de votre propre fichier, les projets de la Banque mondiale et leur rythme de décaissement, des chiffres régionaux et *Est-ce réalisable ?* (les recettes fiscales face aux pays de même niveau de revenu, la composition des impôts, l'exécution du budget et l'emploi informel, avant une mesure fiscale ou de dépense). Pour les économistes et les opérateurs de marché : fourchettes tirées des erreurs passées des prévisions, courbes de taux complètes des États-Unis et de la zone euro, et surprises dans les données avec un indice de surprises d'inflation |
| Comparer des pays | **Recherche > Comparer des pays** | Votre liste de suivi côte à côte (les 19 pays membres du G20 au départ, ou les 15 plus grands pays à faible revenu par région), des pistes d'articles et les écarts entre prix de marché et données |
| Suivre vos positions | **Recherche > Mes positions** | Une liste d'obligations ou de positions que vous chargez, face aux risques et aux signaux |
| Évaluer un choix de politique | **Revue de politique** (sa propre page dans l'en-tête) | Un dossier pas à pas : poser le problème, diagnostiquer, classer les options, examiner les preuves et les précédents (dont **Ce qui s'est passé ensuite** : le pays face à un jumeau de pays qui n'ont pas fait le même changement), rédiger une note de recommandation et une synthèse d'une page pour les non-économistes, puis suivre ce qui s'est passé. Comparez le diagnostic avec jusqu'à six pays pairs, recevez une alerte sur la page d'accueil quand un chiffre suivi franchit son seuil, et voyez ce qui a changé quand vous reprenez la même politique. Le conseil des politiques pèse une mesure (coûts et avantages aux taux d'actualisation officiels, qui gagne et qui perd, ce qui suit, scénarios) ou ce qu'un événement signifie pour un marché. **Pour les gens** transforme une revue en un résumé simple pour les citoyens : ce qui change, le coût par personne, qui gagne et qui paie, et les régions les plus en retard. Sous l'étape Options : une **note d'options** (les options côte à côte, sans classement ni recommandation, pour les services qui doivent rester neutres), une **page hors ligne** qui s'ouvre dans n'importe quel navigateur et un **fichier de réplication**. Chaque note se termine par des citations complètes (éditeur, période, code de série, lien, jour de lecture, licence) et indique si une IA a rédigé les options |
| Préparer l'application pour un service de politique publique | **Menu > Réglages > Activer ou désactiver**, **Menu > Réglages > Modèle d'IA**, **Menu > À propos du projet** | Désactivez les écrans de marchés et de trading pour que les idées de transactions ne côtoient pas le travail de politique publique ; limitez l'IA à cet ordinateur ou au réseau propre du service, ou désactivez-la ; et lisez qui fait et qui finance l'application, sa déclaration de neutralité et le registre public des corrections. Les deux réglages peuvent être fixés dans `.env` (`MARKETS_ENABLED`, `MARKETS_LOCK`, `AI_ALLOWED`) pour que personne ne les change dans l'application |
| Laisser d'autres vérifier une réponse | **Télécharger le fichier de réplication** sous chaque réponse du conseil ou « et si » et dans chaque revue de politique | Un zip avec chaque chiffre utilisé tel qu'il a été enregistré, les règles et le texte d'IA marqué avec son modèle ; `npm run replay -- fichier.zip` recalcule chaque nombre obtenu sans IA et répond Same (identique) ou Different (différent) |
| Tester une hypothèse budgétaire | **Historique et données**, ou depuis le Chat du conseil | Modifiez les dépenses publiques ou les impôts et voyez l'effet probable sur la croissance et la dette, avec des multiplicateurs et élasticités publiés et un intervalle |
| Rédiger un rapport | **Rapports** (onglets : Rédiger une note, Documents du conseil, Carnets, Enseignement) | Notes pays et émetteur, évaluations de soutenabilité, revues de portefeuille et synthèses du conseil, en Markdown ou PDF avec sources et dates |
| Rédiger un document de travail | Graphiques du **Chat du conseil**, **Rapports > Carnets** | Épinglez un graphique dans un carnet de recherche avec la date jusqu'à laquelle vont ses chiffres et une empreinte des chiffres ; téléchargez le carnet en un seul zip (brouillon, données, scripts Python, R et Stata, fichier de citation) ; plus tard, *Vérifier que cela tient* dit si chaque chiffre est identique, révisé ou disparu |
| Apprendre en chemin | Boutons de l'en-tête, **Menu > Manuel d'utilisation**, **Menu > Exemples guidés** | Quatre niveaux d'aide (Aide désactivée, Aide essentielle, Aide complète, Expert), un glossaire en langage clair, cinq cas guidés, trois études de cas de décisions passées (les subventions aux carburants en Indonésie, la loi de finances 2024 du Kenya, le défaut et le programme FMI du Ghana) avec chaque chiffre cité de son document et de sa page, des séquences pédagogiques et un mode examen |
| S'exercer à la prévision, animer une classe | **Menu > Quêtes**, **Menu > Réglages > Activer ou désactiver** | Des questions ouvertes réglées par des chiffres réels et notées face à l'hypothèse la plus simple, un Pack de départ de 25 problèmes, des rejeux de questions passées, une étude publiée à reproduire, et des classes avec heure de remise, commentaires et carnet de notes ([comment les essayer](./GUIDE.fr.md#12-essayer-les-quêtes), [guide de l'enseignant](./TEACHING.fr.md)). Désactivées tant que vous ne les activez pas |
| Voir ce que cela signifie pour vous | **Menu > Ce que cela signifie pour vous** | Votre propre taux d'inflation selon la répartition de vos dépenses entre les groupes de prix officiels (en partant des pondérations officielles du panier quand la source les publie), face au taux d'ensemble, et l'effet d'une variation des taux sur la mensualité de votre prêt, y compris le dernier mouvement de la banque centrale pour un prêt à taux variable. Ce que vous saisissez reste uniquement dans votre navigateur |
| Utiliser vos propres données et tests | **Menu > Vos données**, **Menu > Modèles et validation** | Chargez vos propres séries CSV ; enregistrez votre propre test de signal ou de modèle selon les mêmes règles strictes que ceux de l'application |
| Utiliser les chiffres dans R, Python ou Stata | [docs/DATA_API.md](./DATA_API.md) (en anglais) | Les mêmes séries, panels et tableaux qu'à l'écran, avec source et date pour chaque valeur |
| Connecter un système de portefeuille | **Menu > Réglages > Jetons d’API**, [docs/DATA_API.md](./DATA_API.md) (en anglais) | Un autre programme lit des instantanés de pays et des événements, envoie ses positions et lance des chocs et des rejeux de crises passées sur son portefeuille, chacun avec un jeton limité à ce que vous cochez. Les pays et titres de la liste **Noms masqués** n’apparaissent nulle part |

Le **Chat du conseil** est le cœur de l'application. Les agents sont Banque centrale, Budget et dette,
Politique et événements, Valeur relative, Change, Contagion mondiale, Calendrier, Timing et Finance
comportementale, plus un agent Documents qui lit les textes de politique que vous chargez, un agent graphique pour les
graphiques et les tests, et le **Scenario Agent** pour les questions « et si... ? ». Si vous faites
tourner votre propre serveur d'outils de recherche, le **desk quantitatif** peut apporter dans une
réponse du chat ses backtests et ses chiffres de volatilité et d'options, chacun avec son lien et
l'étiquette « hypothétique » du serveur ; il reste éteint si vous ne le configurez pas. **Lancer le
conseil complet** envoie un pays à neuf agents spécialisés sur trois bureaux (géopolitique, crédit
souverain et économie générale) ; ils débattent, et l'application attend votre accord avant de rédiger
le rapport final. Un modèle d'IA plus grand sert d'**arbitre** et juge si chaque réponse s'en tient aux
chiffres.

Pour l'instant, les agents comprennent mieux les questions posées en anglais ; l'application le signale
près de la zone de saisie.

**Chaque chiffre, graphique et test fonctionne sans aucun modèle d'IA.** L'IA ne sert qu'à la synthèse du
chat, aux débats et aux explications en langage clair, et chaque réponse qu'elle rédige est signalée
comme écrite par une IA.

---

## Configuration requise et tailles

| Élément | Minimum | Recommandé |
| --- | --- | --- |
| Système | macOS (les trois versions les plus récentes), Windows 10 ou 11 (64 bits, WSL 2 pour Docker Desktop) ou Linux 64 bits | Idem ; Apple Silicon, Intel et AMD fonctionnent |
| Mémoire | 8 Go (4 Go en mode léger, un objectif pas encore mesuré) | 16 Go ; 32 Go pour faire tourner le grand arbitre sur le même ordinateur |
| Disque libre | 5 Go | 10 Go, plus la place des modèles d'IA |
| Internet | N'importe quelle connexion | Une connexion sans petit plafond mensuel |
| Node.js (seulement depuis le code) | 20.19 ou plus, ou 22.12 ou plus | 22 |

### Tailles de téléchargement

Chaque chiffre dit comment il a été obtenu. « Mesuré » signifie mesuré à la date indiquée ; « estimation »
donne la méthode. Les mesures du 13 novembre 2026 portent sur la branche principale jusqu'à la demande
#510 ; l'application compilée et les fichiers de langue ont été mesurés à nouveau le 17 novembre 2026,
jusqu'à la demande #598.

| Quoi | Taille | Comment le chiffre a été obtenu |
| --- | --- | --- |
| Code source (`git clone`) | 70 Mo (29 Mo de fichiers et 41 Mo d'historique) | Mesuré, clone neuf, 13 novembre 2026 |
| Application prête à l'emploi (image Docker) | Environ 170 Mo à télécharger ; 798 Mo une fois décompressée | Mesuré : image construite avec le Dockerfile du dépôt le 13 novembre 2026 (798 Mo décompressée, 170 Mo compressée avec gzip). Le téléchargement depuis le registre est compressé de la même façon, la taille sera donc proche |
| Paquets installés, depuis le code (`npm install`) | 465 Mo | Mesuré, 13 novembre 2026 |
| Application web compilée | 7,75 Mo au total ; 481 Ko compressés au démarrage | Mesuré avec `npm run size:check`, 24 novembre 2026, jusqu'à la pull request #677 (limites 520 Ko et 9 Mo) |
| Chaque langue supplémentaire | Environ 0,85 Mo (environ 270 Ko compressés), seulement si elle est choisie | Mesuré sur la version compilée, 17 novembre 2026 |
| Premier téléchargement complet des données | Environ 3,6 à 3,8 Go, surtout des fichiers d'actualité GDELT | Estimation : GDELT environ 3,4 Go pour 8 semaines (d'après les tailles publiées par GDELT), anciennes éditions du FMI environ 100 Mo (mesuré), le reste comme le téléchargement quotidien |
| Premier téléchargement en mode léger | Objectif : bien moins de 1 Go | Pas encore mesuré ; attendu d'un essai sur le Mac du développeur avant la publication |
| Téléchargement quotidien | Environ 150 à 200 Mo (4,5 à 6 Go par mois) | Estimation à partir de réponses enregistrées et de tailles de fichiers. Le téléchargement quotidien enregistre désormais ce qu'il récupère ; le chiffre mesuré après une semaine (`npm run go -- status` sur le Mac du développeur) remplacera cette estimation |
| Modèles d'IA via Ollama (facultatif) | qwen2.5:7b 4,7 Go ; qwen2.5:14b 9 Go ; qwen2.5:32b 20 Go | Tailles publiées par Ollama |
| Historique long GDELT (facultatif) | Environ 25 Go depuis 2016 (35 Go depuis 1979) ; environ 5 Mo conservés sur disque | Tailles publiées par GDELT |

### Espace occupé en fonctionnement

| Configuration | Disque environ | Composition |
| --- | --- | --- |
| Mode léger, sans IA locale | Objectif 2 Go | Pas encore mesuré |
| Application prête à l'emploi, sans IA locale | Environ 1 Go, plus environ 40 Mo par an | Image 0,8 Go (mesuré) plus le dossier `data/`, environ 150 Mo après les premiers jours (mesuré sur le Mac du développeur le 9 novembre 2026, 22 pays) |
| Avec un arbitre 14B | Environ 15 Go | Ce qui précède plus qwen2.5:7b et qwen2.5:14b |
| Avec toute l'IA en local | Environ 26 Go | Ce qui précède plus qwen2.5:7b et qwen2.5:32b |
| Depuis le code au lieu de l'image | Ajoutez environ 0,5 Go | Code et historique 70 Mo, paquets 465 Mo, version compilée 7,75 Mo (mesuré) |

Docker Desktop demande en plus quelques Go (voir docker.com). Pour connaître la taille réelle sur votre
ordinateur, lancez `du -sh data data/*` dans le dossier EconQuest ou ouvrez Menu > Données hors ligne.

---

## Modèles d'IA : lequel choisir, tailles et réglages

L'IA rédige la synthèse du conseil, anime le débat, choisit les agents pour une question et explique les
chiffres. Elle ne fournit jamais un chiffre : chaque nombre vient d'une source, d'une série officielle ou
de votre fichier. Choisissez le fournisseur dans Menu > Réglages > Modèle d'IA.

| Fournisseur | Coût | Confidentialité | Remarques |
| --- | --- | --- | --- |
| **Sans IA** | Gratuit | Seules les demandes de chiffres publics sortent | Tout fonctionne ; les agents répondent sans synthèse rédigée |
| **Ollama** sur votre ordinateur | Gratuit | Tout reste sur votre ordinateur | Nécessite l'[application Ollama](https://ollama.com/download) et assez de mémoire |
| **Google Gemini** | Gratuit dans les limites quotidiennes de Google, puis facturé sur votre propre clé | Les questions et leurs chiffres partent chez Google | Nécessite une clé d'API Gemini ; le modèle par défaut est `gemini-3.8-flash`, modifiable avec `GEMINI_MODEL` dans `.env` |
| **Ollama, puis Gemini** | Comme ci-dessus | Comme ci-dessus | Ollama d'abord ; Gemini répond quand Ollama ne répond pas |
| Serveur local compatible OpenAI (comme LM Studio) | Gratuit | Reste sur votre ordinateur | Dans Configuration avancée de l'IA ; vous indiquez l'adresse et le modèle |

### Deux rôles : modèle rapide et arbitre

| Rôle | Ce qu'il fait | Par défaut | Règle |
| --- | --- | --- | --- |
| **Modèle rapide** | Choisit les agents et rédige les réponses des bureaux | `qwen2.5:7b` (`OLLAMA_QUICK_MODEL`) | Un modèle de 7 à 8B répond en moins d'une minute sur la plupart des Mac |
| **Arbitre** | Étape finale du conseil complet, synthèses et explications du chat, débat des agents, étape Options de la revue de politique et textes d'ouverture des débats de Quêtes | `qwen2.5:32b` (`OLLAMA_DEEP_MODEL`) | 30B ou plus compte comme arbitre complet. Un modèle de 8B ou moins n'est jamais utilisé comme arbitre. Un arbitre 14B n'est permis que si vous activez **Autoriser un arbitre de 14B** (désactivé par défaut), et chaque réponse qu'il juge porte la mention « Arbitre réduit » |

### Quelle configuration pour quel ordinateur

| Votre ordinateur | Configuration recommandée |
| --- | --- |
| Portable de 4 Go | Mode léger avec une clé Google Gemini, ou sans IA |
| 8 Go | Google Gemini, ou sans IA. Un modèle local laisse trop peu de mémoire à l'application, à Docker et au navigateur |
| 16 Go | Ollama `qwen2.5:7b` pour les bureaux, avec « Ollama, puis Gemini » pour que Gemini arbitre ; ou activez un arbitre `qwen2.5:14b`, signalé « Arbitre réduit » (il demande environ moitié moins de mémoire que le 32B) |
| 32 Go ou plus, ou une carte graphique de 24 Go | Tout en local : `qwen2.5:7b` et `qwen2.5:32b` |

Téléchargez les modèles une fois avec `ollama pull qwen2.5:7b` et `ollama pull qwen2.5:32b` (ou via
`npm run go`). Sur un ordinateur sans assez de mémoire ni puce graphique, le grand modèle peut prendre
10 minutes ou plus par rapport complet ; utilisez Gemini comme arbitre, ou Ollama sur une machine plus
puissante.

### Réglages utilisés par l'application

Valeurs actuelles du code ; celles marquées « modifiable » se trouvent dans Menu > Réglages > Modèle
d'IA > Configuration avancée de l'IA.

| Réglage | Valeur | Pourquoi |
| --- | --- | --- |
| Température, synthèse et explications du chat | 0, avec la graine 42 | Les mêmes chiffres donnent la même réponse, exactement avec le même modèle Ollama sur la même machine |
| Température, étapes de la revue de politique | 0 | Une reprise donne un résultat aussi proche que possible |
| Température, textes d'ouverture des débats de Quêtes | 0, avec la graine 42, sur l'arbitre | Rédigés une fois et enregistrés avec leurs réglages |
| Température, autres étapes (bureaux du conseil complet) | 0,2 (modifiable, de 0 à 1,5) | Un peu de variété entre bureaux |
| Fenêtre de contexte (`num_ctx` d'Ollama) | 8 192 jetons (modifiable, de 1 024 à 65 536) | Assez pour la question, les chiffres et les consignes |
| Longueur maximale sur les étapes longues (`num_predict` d'Ollama) | 2 048 jetons ; 4 096 pour les modèles de raisonnement | Arrête un modèle qui continue d'écrire du remplissage |
| Attente par appel | 16 secondes par étape de bureau et 25 par étape du conseil complet (modifiable, de 5 à 180) ; au moins 120 secondes pour les étapes de l'arbitre | Une adresse injoignable échoue vite ; l'arbitre a le temps |
| Modèle gardé en mémoire (`keep_alive` d'Ollama) | 30 minutes sur les étapes longues | La question suivante ne recharge pas un modèle de 20 Go |
| Format | JSON vérifié par un schéma ; niveau de réflexion de Gemini bas | L'application lit chaque champ et vérifie chaque chiffre avec sa source |

Dans `.env` : `DEFAULT_AI_PROVIDER` (`ollama` ou `gemini`), `OLLAMA_BASE_URL`, `OLLAMA_QUICK_MODEL`,
`OLLAMA_DEEP_MODEL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `LIGHT_MODE` et `AI_ALLOWED` (`any`, `local` ou
`none` : le verrou d'IA, qui sinon se choisit dans Menu > Réglages > Modèle d'IA).

---

## Langues

| Langue | État | Forme d'adresse |
| --- | --- | --- |
| Anglais | Complet ; langue source | |
| Espagnol | Toute l'application | *Usted* |
| Français | Toute l'application | *Vous* |
| Portugais du Brésil | Toute l'application | *Você* |
| Arabe, swahili | Prévus, pas commencés | |

Chaque écran, menu, texte d'aide, entrée du glossaire et exemple guidé est traduit ; la synthèse de
politique d'une page s'imprime dans les quatre langues. Changez avec le bouton **EN / ES / FR / PT** de
l'en-tête ; le choix est gardé dans votre navigateur. Une langue n'est téléchargée que lorsqu'elle est
choisie.

Certaines choses restent telles qu'écrites, et l'application le signale : les chiffres, les noms de
sources et de séries s'affichent comme la source les donne ; le Chat du conseil et le conseil rédigent
leurs réponses dans la langue choisie (les agents comprennent encore mieux les questions en anglais) ; les notes de méthode citent des articles en anglais ; certaines
phrases que les règles de l'application écrivent sur un pays sont encore en anglais. Aucune traduction
n'a encore été relue par un locuteur natif ; toute aide est la bienvenue : les étapes et la liste des fichiers sont dans
[docs/TRANSLATION_REVIEW.md](./TRANSLATION_REVIEW.md) (en anglais).

Ce README et le guide existent dans les quatre langues. Les autres documents sont en anglais.

---

## Quêtes : des solutions économiques à plusieurs

Les Quêtes transforment des questions économiques ouvertes en un jeu public avec score auquel chacun peut
participer, pour que beaucoup de personnes travaillent sur les problèmes d'un pays, confrontent leurs
raisonnements aux données et constituent un historique de qui prévoit bien. **Les Quêtes sont construites
mais désactivées.** Menu > Quêtes est grisé (« Pas encore disponible ») jusqu'à ce que chaque point de la
liste de [docs/QUESTS.md](./QUESTS.md) soit coché et que le projet soit public. Pour les essayer sur
votre ordinateur, activez-les dans Menu > Réglages > Activer ou désactiver, ou ajoutez `QUESTS_ENABLED=on`
à `.env` et redémarrez.

![Menu > Quêtes activées : le Pack de départ, avec le type, le niveau et la date de résultat de chaque Quête (capture en anglais)](./images/18-quests.png)

**Ce qu'est une Quête.** Un fichier dans `quests/` avec une question et une règle écrite qui dit comment
elle se règle à partir des sources de l'application. Il en existe quatre types :

| Type | Exemple | Comment elle se termine |
| --- | --- | --- |
| **Prévision** | « Le taux directeur de la Turquie sera-t-il plus bas le 30 juin 2027 qu'à la clôture des participations ? » | Réglée par la source selon sa règle ; chaque participation reçoit un score |
| **Débat** | « Qu'est-ce qui reconstituerait le plus sûrement les réserves de change de l'Égypte ? » | Jamais notée. On défend une position avec les chiffres de l'application ; Claim Check compare chaque chiffre cité à celui de l'application ; après la clôture, une carte des preuves montre les arguments à côté de ce que disaient les chiffres |
| **Réplication** | « Reproduisez l'estimation de réaction budgétaire de Bohn pour le Brésil » | Chaque participation donne le chiffre produit par un script public personnel ; elle reproduit le chiffre de l'application si elle est dans la tolérance. Une participation soignée qui trouve une erreur dans l'application résout la Quête |
| **Signal** | « Un positionnement très concentré sur les contrats à terme se résorbe-t-il en six semaines ? » | On propose un test préenregistré ; chacun est exécuté une seule fois après la clôture, compté dans la correction de Holm avec tous les autres et reçoit un badge comme ceux de l'application |

**Comment fonctionne le jeu.**

- **En privé ou en public.** Enregistrez une réponse en privé sur votre ordinateur, entraînez-vous sur des
  données passées (score immédiat, rien n'est gardé) ou participez publiquement par une demande de
  modification que l'application prépare pour vous. Les personnes dans un pays que GitHub bloque peuvent
  participer par e-mail via un responsable.
- **Score face à un taux de base.** Les prévisions sont notées avec le score de Brier face à la fréquence
  passée de l'événement, et les prévisions chiffrées face à « rien ne change » : la chance et la copie
  rapportent peu.
- **Classement.** Compétence avec un intervalle à 90 %, calibration, netteté, bilan face à la foule,
  points forts par domaine et région, séries, saisons par année civile et tableau historique. Une personne
  n'est classée qu'après 12 prévisions réglées et avec un compte GitHub d'au moins 90 jours ; personne
  n'est classé sur le nombre de Quêtes jouées. Débats, réplications et tests sont listés sur la page de
  chaque participant, sans classement.
- **Rien ne peut être modifié après coup.** Les Quêtes approuvées portent une empreinte ; les résultats
  sont écrits dans un registre chaîné par hachage qui échoue si une ligne est modifiée ; les contestations
  sont tranchées en public.
- **Ouvert à qui n'a pas l'application.** Une page publique statique (`npm run quests:board`) affiche les
  tableaux, les résultats et la foule face au taux de base, et un jeu de données ouvert annuel peut être
  déposé avec un DOI.
- **Des règles qui le gardent sain.** Aucun chiffre écrit dans un fichier de Quête ; les Quêtes de
  prévision ne se règlent que sur des sources dont les conditions permettent le partage avec attribution ;
  les questions sur les conflits, les troubles ou les victimes ne se posent qu'en Débats ; ni mises ni
  prix. Les Quêtes ne sont pas un marché de paris.
- **Par où commencer.** Le Pack de départ réunit 25 problèmes par thème, d'un tutoriel sur le pétrole
  Brent aux pays à faible revenu, chacun avec son niveau (initiation, intermédiaire ou avancé). Les
  Rejeux sont des questions sur le passé en packs de quatre semaines, notées dès que vous répondez. La
  Quête de réplication sur la réaction budgétaire de Bohn (1998) pour le Brésil est fournie avec un
  téléchargement des données, un guide en quatre langues et des programmes de départ en R, Python et
  Stata qui ne font que charger les données.
- **Là où vous êtes déjà.** Les pages pays et les réponses du chat du Conseil renvoient à trois Quêtes
  au plus sur ce pays, et les résultats enregistrés figurent à côté du bilan des résultats dans
  Menu > Modèles et validation. Les chercheurs peuvent lire les prévisions réglées et leurs scores
  depuis R, Python ou Stata ([DATA_API.md](./DATA_API.md)).
- **En classe.** Avec les classes activées (Menu > Réglages > Activer ou désactiver) et la connexion par
  compte en place, un enseignant crée une classe avec un code pour la rejoindre, pose des Quêtes avec
  une heure de remise dans le fuseau de la classe et une règle sur les outils d'IA, écrit des
  commentaires, organise une relecture anonyme entre élèves sur les débats et télécharge un carnet de
  notes pondéré. Les élèves qui travaillent sur leur propre copie remettent des fichiers scellés. Le
  [guide de l'enseignant](./TEACHING.fr.md) suit un trimestre entier ; un pilote d'un semestre avec
  deux professeurs est prévu.

118 Quêtes sont enregistrées, toutes approuvées : le Pack de départ, la réplication de Bohn, les débats
et 93 Quêtes de prévision pour un trimestre de janvier à mai 2027, chacune en français, anglais,
espagnol et portugais. Les règles complètes, les étapes du responsable et la liste de lancement sont
dans [docs/QUESTS.md](./QUESTS.md) (en anglais).

---

## D'où viennent les données

Toutes sont gratuites. Quelques-unes demandent une clé gratuite, à ajouter dans Menu > Réglages.

| Domaine | Sources |
| --- | --- |
| Croissance, dette, budgets, commerce | Banque mondiale (indicateurs et statistiques de dette), FMI (Perspectives de l'économie mondiale et éditions passées, réserves, balance des paiements, composition des réserves, dépenses publiques par fonction), OCDE (indicateurs avancés, prix, PIB trimestriel, via DBnomics), prix à la consommation mensuels du FMI, Eurostat, UN Comtrade et WITS |
| Taux et obligations | Courbe quotidienne des rendements au pair du Trésor américain et courbe des taux des emprunts d'État de la zone euro de la BCE (toutes les échéances, chaque jour), BRI (taux directeurs, titres de dette, taux de change réels, actifs totaux des banques centrales, crédit en dollars aux agents non bancaires), lignes de swap en dollars de la Fed de New York, taux directeurs mensuels du FMI (statistiques monétaires et financières) pour les pays que la BRI ne couvre pas, FRED (rendements officiels à 10 ans ; clé gratuite), Fed de New York, Trésor américain (détenteurs étrangers, adjudications), Trésor brésilien, banque centrale du Pérou (écarts EMBIG), et rendements à 10 ans de l’OCDE et taux de change H.10 de la Réserve fédérale, mensuels depuis 1990 via FRED, pour rejouer les crises passées |
| Change et matières premières | Taux de change au comptant (open.er-api.com), taux de référence de la BCE, taux de change mensuels du FMI pour les monnaies sans taux officiel quotidien (par exemple le naira, le shilling et le cedi), prix des matières premières de la Banque mondiale (Pink Sheet ; riz, blé, maïs et soja depuis 1960), prix du pétrole de l'EIA (clé gratuite), la classification des régimes de change d'Ilzetzki, Reinhart et Rogoff (un classeur que vous enregistrez ; les auteurs demandent une citation et n'indiquent pas de licence) |
| Enquêtes et anticipations | Enquêtes auprès des entreprises et des consommateurs de l'UE (Commission européenne, via Eurostat ; substitut gratuit des PMI payants, signalé comme tel), enquête de la BCE auprès des prévisionnistes professionnels, enquête Focus du Brésil, indice de tension des chaînes d'approvisionnement de la Fed de New York ; pour les surprises dans les données, les prix à la consommation américains du BLS et le marché de l'IPC de Kalshi tel qu'enregistré avant chaque publication |
| Budgets, projets et régions | Exécution budgétaire de la Banque mondiale tirée des évaluations PEFA (cible 16.6.1 de l'ONU), projets de la Banque mondiale et état des crédits de l'IDA, production par habitant par région de DOSE (Wenz et al. 2023, CC BY 4.0), chiffres d'Eurostat pour les régions de l'UE et indice de développement humain infranational de Global Data Lab (un fichier que vous enregistrez ; conditions non commerciales). Votre propre fichier de dépenses mensuelles pour le suivi de l'exécution du budget reste sur votre ordinateur |
| Banques centrales et calendrier | Banco Central do Brasil, Banco de México (jeton gratuit), dates officielles des décisions (désormais aussi Kenya, Ghana, Tanzanie et Inde) et cibles d'inflation, chacune lue sur la page de la banque elle-même, dates de publication de l'IPC et du PIB des instituts statistiques |
| Institutions et ouverture | Indicateurs de gouvernance de la Banque mondiale (WGI), indice d’ouverture du compte de capital de Chinn et Ito (téléchargé sur votre ordinateur au plus une fois par mois, cité comme Chinn et Ito 2006 et jamais retransmis) |
| Politique, conflits et transport maritime | Actualités GDELT, données de conflit UCDP et ACLED (ACLED se télécharge à la main), listes de sanctions de l'OFAC et de l'ONU, indice de risque géopolitique, IMF PortWatch |
| Marchés et positionnement | Marchés de prédiction Kalshi et Polymarket, rapport Commitments of Traders de la CFTC |
| Pays à revenu plus faible | Banque mondiale (envois de fonds et leur coût d'envoi, comptes Global Findex, aide reçue telle que republiée à partir de l'OCDE, sécurité alimentaire, part des matières premières dans les échanges et termes de l’échange) ; deux fichiers que vous enregistrez vous-même : les prix à la consommation de FAOSTAT pour l'inflation alimentaire, et les catastrophes naturelles d'EM-DAT, téléchargées avec votre propre compte EM-DAT gratuit (ses conditions ne permettent pas à l'application de les fournir) |
| Météo et aléas naturels | NASA POWER (température et pluie mensuelles dans chaque capitale depuis 1981), portail climatique de la Banque mondiale (moyennes par pays de CRU TS depuis 1901, CC BY 4.0), trajectoires des cyclones tropicaux IBTrACS de la NOAA depuis 1980 (téléchargées seulement quand vous appuyez sur le bouton, ou lues dans un fichier que vous enregistrez) |

**Payant, uniquement avec votre propre abonnement.** Si vous payez déjà Macrobond, Trading Economics
(196 pays, dont les rendements obligataires et indices boursiers des marchés frontières) ou EODHD
(cours quotidiens d'indices, de devises et de matières premières), Menu > Réglages > Vos abonnements
en connecte un avec votre propre clé. Vous choisissez les séries ; leurs chiffres restent sur votre
ordinateur et ne sont jamais envoyés au modèle d'IA.

**Les fichiers que vous téléchargez vous-même** (les douze jeux de données indiqués plus haut comme un
fichier que vous enregistrez, téléchargé à la main ou avec votre propre compte) s'ajoutent dans
**Menu > Réglages > Fichiers de données** : chaque carte dit ce que le jeu de données alimente, où
l'obtenir et sa licence, et **Ajouter un fichier** enregistre et vérifie le fichier aussitôt.

La liste complète est dans [docs/DATA_SOURCES.md](./DATA_SOURCES.md) et ce que permet chaque source
dans [docs/DATA_LICENCES.md](./DATA_LICENCES.md) (en anglais).

---

## Comment le vérifier

- **Chaque chiffre porte sa source et sa date**, et Menu > État des données montre si chaque source
  arrive toujours et si un chiffre a été révisé depuis son premier affichage.
- **Les signaux et les modèles sont testés avant qu'on s'y fie.** Chaque test est écrit et doté d'une
  empreinte *avant* d'être lancé (préenregistrement), n'utilise que des données disponibles à l'époque,
  compte les coûts de transaction et est vérifié par rééchantillonnage. Les résultats sont corrigés de la
  chance sur l'ensemble des tests (correction de Holm). Un test échoué est enregistré comme tel et n'est
  jamais réajusté.
- **Badges** : Validé, Provisoire, En cours d'examen, Retiré ou Revue due. La plupart des signaux n'ont
  pas réussi leur test, et l'application le dit.
- **Les règles réussies sont testées de nouveau face à des rivaux plus exigeants.** Le 29 novembre
  2026, trois règles réussies ont été testées de nouveau face à un rival qui contient déjà la part
  évidente de leur résultat. La règle des positions concentrées de la CFTC (v3) et l'agent Timing (v2)
  ont réussi de nouveau (gains de 9,3 et 25,5 points) ; l'horloge du cycle (v2) a échoué (gain de
  -0,6 point, p 0,62) et n'affiche plus Validé.
- **Le conseil et les marchés sont notés aussi.** Chaque prévision de change d'un rapport du conseil
  complet est notée par écrit puis évaluée après 91 jours face à la fréquence des cinq années
  précédentes, et les prix de Polymarket sont évalués quand chaque contrat est réglé. Quand une
  prévision de l'application a échoué à son test, le panneau montre la règle simple à laquelle elle a
  été comparée au lieu d'un blanc.
- **Chaque réponse peut être revérifiée.** Un fichier de réplication sous chaque réponse du conseil,
  chaque réponse « et si » et chaque revue de politique contient chaque chiffre utilisé, les règles et
  le texte d'IA marqué avec son modèle ; `npm run replay` recalcule chaque nombre obtenu sans IA.
- **Les erreurs sont consignées en public.** Chaque erreur confirmée, ce qui a changé et dans quelle
  version, figure dans [CORRECTIONS.md](./CORRECTIONS.md) ; [NEUTRALITY.md](./NEUTRALITY.md) dit à
  quoi le projet s'engage (tous deux en anglais).
- **Un journal d'audit** garde ce qui a été demandé, quels chiffres ont servi et qui a validé un rapport.
- **Outils de recherche externes** (facultatif, désactivé par défaut) : si vous avez votre propre serveur
  d'outils de recherche, vous pouvez saisir son adresse et sa clé dans **Menu > Réglages > Outils de
  recherche**. Dans le chat du Conseil, le **desk quantitatif** répond alors aux questions sur les
  backtests, prévisions, volatilité, nowcasts, prix d'options, baisses maximales ou ratios de Sharpe, et
  affiche chaque chiffre avec son lien, la date de ses données et l'étiquette du serveur (résultat
  hypothétique sur données passées, pas une recommandation). Chaque appel figure dans le journal d'audit,
  jamais la clé ([docs/RESEARCH_TOOLS.md](./RESEARCH_TOOLS.md), en anglais).

La méthode complète est dans [docs/METHODOLOGY.md](./METHODOLOGY.md) (en anglais).

---

## Feuille de route

Où en est le projet au 29 novembre 2026 (détail dans [docs/ROADMAP.md](./ROADMAP.md), en anglais) :

**Fait**

1. **Citations, maintenance et retours** : « Citer » sur chaque graphique, tableau et réponse, une revue
   de taille, un contrôle mensuel des sources et la confrontation des revues de politique passées avec
   ce qui s’est produit.
2. **Les chiffres dont un terminal complet a besoin** : inégalités, recettes fiscales et droits de
   douane, dette des pays à faible revenu, population, commerce et structure de la dette, climat,
   salaires et prix des logements, soldes sectoriels, activité mensuelle, et chiffres de la zone euro et
   du Royaume-Uni tels que publiés la première fois (les recettes par État sont une seconde étape qui
   attend un contrôle de couverture).
3. **Outils d’analyse et de politique** : alerte précoce de crise, soutenabilité extérieure, courbe des
   taux, moteurs de l’inflation, comptabilité de la croissance, un calculateur de restructuration, la
   finance comportementale et une revue de politique plus complète avec précédents, règles
   budgétaires, faisabilité politique, un graphique d’arbitrages et une note d’une page.
4. **Des données pour les pays à revenu plus faible** (avancées le 13 novembre) : envois de fonds,
   inclusion financière, prix des matières premières et termes de l’échange, aide reçue, prix
   alimentaires et catastrophes naturelles.
5. **Outils pour la revue de politique** (avancés le 13 novembre) : comparaison avec des pairs, alertes
   sur la page d’accueil et comparaison d’une revue avec la précédente.
6. **Connexion avec d’autres systèmes** (13 novembre) : jetons d’API, événements et webhooks,
   surveillances d’indicateurs, instantanés de pays, positions envoyées de l’extérieur, noms masqués,
   scénarios et rejeux de crises, un journal d’audit scellé, un guide de déploiement et la connexion
   par OpenID Connect.
7. **Langues et enseignement** : toute l’application en portugais et quatre exemples guidés.
8. **Données de marchés et de financement** (avancées le 14 novembre) : comment la monnaie est gérée
   dans les faits (régime de change), les bilans des banques centrales et la tension sur le
   financement en dollars (crédit en dollars de la BRI et lignes de swap de la Réserve fédérale). Les
   contrôles de capitaux sont couverts par l’indice de Chinn et Ito.
9. **Conseil des politiques** (14 novembre) : dans une revue de politique, peser une mesure avec ses
   coûts et avantages, qui gagne et qui perd, les effets de second ordre et des scénarios, ou peser ce
   qu’un événement signifie pour la monnaie ou les obligations d’État ; le conseil classe les options
   face à elle et la synthèse d’une page reprend le résultat.
10. **Météo et assurance** (14 novembre) : météo dans la capitale et sur tout le pays, prix
    alimentaires depuis 1960, un outil de conception de déclencheur d’assurance paramétrique avec coût
    de sinistralité, prix équitable, périodes de retour et risque de base, un modèle de pertes dues aux
    catastrophes à partir d’EM-DAT et les trajectoires des cyclones tropicaux.
11. **Questions depuis un autre programme et pages plus claires** (15 et 16 novembre) : un autre
    programme peut poser une question au Chat du conseil avec un jeton `ask:council` ; Rapports en
    onglets, et Historique et données sous forme de graphique suivi d'un menu d'outils, un par un.
12. **Questions « et si... ? »** (17 novembre) : le Chat du conseil lit le changement qu'énonce une
    question, le Scenario Agent met les chiffres d'aujourd'hui à côté des chiffres après le changement,
    avec ce que montrent l'histoire et la recherche publiée, la réponse arrive en huit parties et les
    ampleurs peuvent être modifiées pour reposer la question.
13. **Cinq profils d'utilisateur** (17 novembre) : pour les administrations, crédibilité et exécution du
    budget et projets de la Banque mondiale ; pour les élus, chiffres régionaux et un résumé simple pour
    les citoyens ; pour les chercheurs, un dossier de document de travail et une vérification de
    réplication ; pour les économistes, fourchettes tirées des erreurs passées des prévisions ; pour les
    opérateurs de marché, courbes de taux complètes, surprises dans les données et indice de surprises
    d'inflation.
14. **Outils de recherche externes** (17 novembre) : le Chat du conseil peut appeler un serveur d'outils
    de recherche que vous faites tourner, par le desk quantitatif ; éteint par défaut.
15. **Meilleure couverture des pays à faible revenu** (17 novembre) : les pays que vous ajoutez
    (Recherche > Un pays > Ajouter un pays) sont enregistrés par le téléchargement quotidien comme les
    pays intégrés, avec historique, vues « à une date » et alertes ; une liste de suivi **Pays à faible
    revenu** des 15 plus grands par région (Inde, Pakistan, Nigeria, Bangladesh, Éthiopie, Égypte,
    Philippines, RD Congo, Viêt Nam, Tanzanie, Kenya, Myanmar, Ouganda, Ghana et Bolivie) ; taux de
    change et taux directeurs mensuels du FMI là où il n'existe ni chiffre quotidien ni chiffre de la
    BRI, utilisés aussi par la prévision immédiate et les prévisions d'inflation et la prévision du
    taux directeur ; et cibles d'inflation et dates de décision lues sur les pages des banques
    elles-mêmes.
16. **Améliorations rapides issues de la comparaison avec d’autres plateformes** (23 novembre) : les
    feuilles de calcul se mettent à jour depuis l’application (un assistant Power Query pour Excel et
    un script pour Google Sheets) ; prévisions officielles côte à côte (le FMI, la Banque mondiale et
    l’OCDE, avec l’écart entre elles) dans Historique et données ; et jours de publication, où
    l’application relit chaque heure les sources d’IPC et d’activité mensuelle jusqu’à l’arrivée du
    nouveau mois, dans Aujourd’hui.

17. **Combler les écarts avec les plateformes de référence** (23 novembre) : des prévisions écrites
    avant que les chiffres existent et notées chaque mois ; une recherche dans tous les catalogues
    gratuits (Menu > Chercher des données) ; des VAR bayésiens et structurels dans l’Agent graphiques ;
    un petit modèle d’économie ouverte estimé et testé avant d’être affiché ; des chiffres en temps
    réel pour les 38 membres de l’OCDE ; documents officiels et discours de banquiers centraux par
    pays ; un rapport pays hors ligne, un laboratoire macro et un exemple guidé sur les matières
    premières ; commentaires et liens en lecture seule sur un serveur domestique ; cours en direct de
    votre propre compte Interactive Brokers, affichés à l’écran uniquement ; réponses du conseil en
    espagnol, français ou portugais ; cibles d’inflation et dates de décision pour davantage de pays à
    faible revenu ; une procédure de relecture des traductions par des locuteurs natifs ; et la
    propagation des chocs entre économies (un petit VAR global avec des pondérations commerciales du
    FMI). Le cadre de la dette des pays à faible revenu attend sa note d’orientation de 2027.
18. **Méthodes de prévision et bilan des signaux** (19 au 23 novembre) : volatilité des changes GARCH,
    estimations du trimestre en cours par ridge, lasso, forêt aléatoire et facteur dynamique, ARIMA,
    fourchettes de croissance par quantiles, le test KPSS, des tests sur les chiffres tels que publiés
    la première fois et le test de la fiche de risque pays. 39 tests sont au dossier : 11 réussis, dont
    8 tiennent encore une fois le nombre de tests pris en compte. Les verdicts sont copiés depuis de
    vraies exécutions avec `npm run track-record:import`, jamais à la main.
19. **Une première prise en main plus simple** (24 novembre) : une carte de démarrage en trois étapes ;
    une réponse courte en tête du Chat du conseil quand aucun modèle d'IA n'en rédige ; une liste des
    Manquant plus courte et plus de place pour la réponse ; Revue de politique comme page à part à côté
    de Rapports ; et le bouton d'aide présenté comme une liste des quatre niveaux.
20. **Se rétablir seule** (24 novembre) : des mises à jour qui ne s'arrêtent pas sur les fichiers que
    l'application écrit elle-même ; les sources lentes ou occupées interrogées de nouveau avant d'être
    comptées en échec ; un second essai pour les téléchargements échoués à la fin du passage quotidien
    et d'autres essais après deux heures ; et la dernière bonne réponse, avec ses propres dates, tant
    qu'une source ne répond pas.
21. **Fonctions habituelles d'une application** (24 novembre) : une page sur la confidentialité
    ([docs/PRIVACY.md](./PRIVACY.md), en anglais), un avis quand une nouvelle version sort, Copier
    les détails et Signaler un problème, une question avant de supprimer une liste de suivi, le suivi
    du mode clair ou sombre de l'ordinateur, les étapes pour retirer l'application et des raccourcis
    clavier.
22. **Vérification avant publication et pays les plus pauvres** (25 novembre) : une deuxième revue de
    sécurité et une politique de sécurité plus stricte pour les pages de l'application compilée ;
    Ajouter un pays propose tous les pays, pas seulement ceux de la carte du monde ; les 59 pays de la
    liste de dette des pays à faible revenu du FMI et de la Banque mondiale (Malawi, Sierra Leone,
    Haïti, Népal, les petits États insulaires et d'autres) figurent dans toutes les listes de pays, et
    le téléchargement quotidien les enregistre dès qu'ils sont dans une liste de suivi ; et la
    vérification automatique sous Windows passe.
23. **Les modèles pays de la Banque mondiale** (26 novembre) : les modèles macro-budgétaires que la
    Banque mondiale publie pour la Bolivie, la Croatie, l'Irak, le Népal, le Pakistan et la Turquie
    tournent sur votre ordinateur grâce à un service optionnel ; leur trajectoire de base et les
    calculs avec un choc dans Historique et données et dans les réponses « et si... ? » ; et une
    vérification préenregistrée que l'application reproduit les résultats de la Banque mondiale
    elle-même, réussie sur l'ordinateur du développeur le 26 novembre.
24. **Des compilations plus sûres et l'accessibilité** (26 novembre) : chaque étape de compilation et
    chaque image de base fixées à une version précise ; analyse du code et note des bonnes pratiques
    une fois le dépôt public ; listes des composants, sommes de contrôle et preuve de compilation
    signée avec chaque version ; accessibilité vérifiée selon WCAG 2.2, avec un passage au clavier ;
    respect du réglage « réduire les animations » de l'ordinateur ; et une déclaration
    d'accessibilité ([docs/ACCESSIBILITY.md](./ACCESSIBILITY.md), en anglais).
25. **Ce qui s'est passé ensuite** (27 novembre) : dans Revue de politique > Précédents, choisissez un
    changement qu'un pays a fait (un grand virage budgétaire, une dévaluation, un nouveau régime de
    change ou une règle budgétaire, ou un changement que vous ajoutez avec sa source) et voyez le pays
    face à un « jumeau » de pays qui ne l'ont pas fait, avec des contrôles sur le caractère inhabituel
    de l'écart ; gardez un résultat pour la note d'une page, citez-le, ou alignez tous les pays qui ont
    fait le même type de changement. Marqué Non validé tant que son test de fausses alertes, enregistré
    à l'avance, n'a pas tourné sur un ordinateur qui atteint le FMI et la Banque mondiale.

26. **Votre abonnement de données : deux services de plus** (27 novembre) : Trading Economics et EODHD
    rejoignent Macrobond dans Menu > Réglages > Vos abonnements, chacun uniquement avec votre propre
    clé, un à la fois ; les chiffres restent sur votre ordinateur, et une série qui nomme un CDS est
    refusée tant que les CDS sont masqués. Pas encore essayés avec une vraie clé.
27. **Ce que cela signifie pour vous** (27 novembre) : Menu > Ce que cela signifie pour vous montre
    votre propre taux d'inflation selon la répartition de vos dépenses entre les groupes de prix
    officiels (les grands groupes et les pondérations d'Eurostat pour les membres de l'UE ; alimentation,
    énergie et le reste ailleurs), face au taux d'ensemble, et l'effet d'une variation des taux sur la
    mensualité de votre prêt, fixe ou variable, avec le dernier mouvement de la banque centrale et sa
    date. Ce que vous saisissez reste uniquement dans votre navigateur.
28. **Les Quêtes prêtes à essayer dans l'application** (27 et 28 novembre) : toute la fenêtre des
    Quêtes et le texte de chaque Quête en espagnol, français et portugais ; un Pack de départ de 25
    problèmes par thème ; le défi de réplication de Bohn (1998) avec téléchargement des données, guide
    et programmes de départ en R, Python et Stata ; les prévisions réglées dans l'API de données pour
    chercheurs ; les résultats à côté du bilan des résultats ; des liens depuis les pages pays et le
    chat du Conseil ; un onglet Maintenance ; et les 118 Quêtes enregistrées approuvées, dont un
    trimestre de janvier à mai 2027. Toujours désactivées pour tous jusqu'à la publication ; activez-les
    sur votre propre copie dans Menu > Réglages > Activer ou désactiver.
29. **Les Quêtes en classe** (28 novembre) : des classes avec un code pour les rejoindre et des rôles
    d'enseignant, de correcteur et d'élève ; une installation en une commande (`npm run class:setup`) ;
    des Quêtes posées avec une heure de remise, une règle sur les outils d'IA et des délais
    supplémentaires ; des Quêtes de classe écrites par l'enseignant, avec niveaux ; des rejeux et des
    packs par trimestre ; des commentaires, une relecture anonyme entre élèves et une option pour les
    sujets sensibles ; le tableau de la classe, des équipes et un rapport d'une page par élève ; un
    carnet de notes pondéré ; des fichiers de remise scellés ; un contrôle d'accessibilité des écrans
    de classe à la largeur d'un téléphone ; un test de charge pour 40 élèves ; et un guide de
    l'enseignant en anglais, espagnol et français ([TEACHING.fr.md](./TEACHING.fr.md)). Les classes
    demandent la connexion par compte ; activez-les dans Menu > Réglages > Activer ou désactiver.
30. **Noter face aux règles simples et aux marchés** (28 et 29 novembre) : une prévision qui a échoué
    montre la règle simple à laquelle elle a été comparée ; l'éventail de la dette dit à quelle fréquence
    sa bande a contenu les résultats passés (66 % à 1 an, 48 % à 5 ans, contre environ 80 % si elle était
    juste) ; trois règles réussies ont des rivaux plus exigeants (résultats plus haut, dans Comment le
    vérifier) ; le conseil complet donne une prévision de change notée par rapport ; le marché de l'IPC
    de Kalshi est mis en concurrence avec le chiffre du mois précédent ; et les prix de Polymarket sont
    enregistrés chaque jour et notés quand les contrats sont réglés (384 contrats au premier passage,
    29 novembre).
31. **Page des fichiers de données** (29 novembre) : Menu > Réglages > Fichiers de données ajoute depuis
    le navigateur les douze jeux de données que vous téléchargez vous-même (règles budgétaires et base
    des investisseurs du FMI, régimes IRR, DPI2020, EM-DAT, prix à la consommation de FAOSTAT, anciennes
    éditions du WEO, ACLED, UCDP, AidData, Global Data Lab, Fed de Philadelphie), vérifie chaque fichier
    aussitôt et consigne chaque changement avec le SHA-256 du fichier. Ni terminal ni copie de dossier.
32. **Prête pour les services de politique publique** (29 novembre, #766 à #770) : un interrupteur
    Marchés et trading dans Réglages > Activer ou désactiver ; des citations complètes dans la synthèse
    et la note de politique ; une note d'options sans classement ; une déclaration de neutralité, un
    registre public des corrections, les conditions d'un conseil consultatif et *Qui est derrière*
    dans À propos du projet ; un verrou d'IA (toute IA, locale seulement ou aucune) dans Réglages >
    Modèle d'IA ou `AI_ALLOWED` dans `.env` ; *Est-ce réalisable ?* (recettes face au groupe de revenu,
    composition des impôts, exécution du budget, emploi informel) ; des réponses « et si » en dix
    parties avec *Qui gagne et qui perd* et *Comment le mettre en œuvre* ; des fichiers de réplication
    avec `npm run replay` ; une page hors ligne d'une revue de politique ; quatre graphiques pour
    commencer quand les marchés sont désactivés ; et trois études de cas de décisions passées.

**Ensuite**

- **D'abord les tests.** Un petit groupe de testeurs invités installe l'application à partir du code
  sur github.com/smcarus/econquest en mode léger et signale les problèmes avec Menu > Signaler un
  problème ou le bouton Signaler, qui ouvrent des tickets là-bas jusqu'à l'ouverture de la copie
  publique ([TESTING.md](./TESTING.md), en anglais).
- **La publication** sur e-conquest/econquest. Le mode léger, les deux revues de sécurité et la
  vérification automatique sous Windows sont faits ; il reste un premier démarrage par une personne
  sur un ordinateur Windows, une mesure du mode léger et un dernier export public.
- **Le point d’étape 1**, environ quatre semaines après la publication, est la seule revue avant de
  planifier d’autres travaux. L’usage réel décide de la suite ; aucune nouvelle fonction n’est ajoutée
  avant.

**En attente**

- **Les Quêtes en classe** : construites, sauf les liens avec la communauté sur GitHub, qui attendent
  le dépôt public. Vient ensuite un pilote d’un semestre avec deux professeurs.
- **Les Quêtes sur l'ordinateur du responsable** : `npm run quests:live-check` (les chiffres en direct
  et l'entraînement de chaque Quête, le téléchargement de Bohn et ses programmes de départ) attend sa
  première exécution là-bas.
- **Arabe et swahili** : prévus, mis en pause par le responsable du projet.
- **L’application mobile** : en pause jusqu’après la publication.
- **Vérifications sur l’ordinateur du responsable** : certaines sources (météo, trajectoires des
  tempêtes, actifs des banques centrales, financement en dollars, fichier des régimes de change) sont
  construites et testées sur des réponses enregistrées, mais n’ont pas pu être jointes depuis la
  machine de compilation ; `npm run check:data` sur un ordinateur qui les atteint confirme chacune. Les
  sources des cinq profils d'utilisateur y ont répondu le 17 novembre. Les taux de change, taux
  directeurs et taux du marché local mensuels du FMI y ont répondu les 18 et 19 novembre. Les
  prévisions officielles, les éditions en temps réel de l'OCDE et la recherche dans les catalogues
  (lignes `wb_gep`, `oecd_eo`, `oecd_rtd` et `catalogues`) y attendent leur premier contrôle. Ce qui s'est passé ensuite y attend
  son premier test de fausses alertes (`npm run synth:validate`). Ce que cela signifie pour vous attend la ligne `eurostat_hicp_groups`, et ses groupes de prix pour les pays hors UE attendent `npm run check:imf` avant d'être activés (`IMF_CPI_GROUPS=on`). Le desk quantitatif attend un
  premier essai avec un vrai serveur d'outils de recherche, et les surprises dans les données ont besoin
  de quelques semaines de téléchargements quotidiens pour s'accumuler.
