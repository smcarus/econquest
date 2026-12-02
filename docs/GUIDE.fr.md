# Guide pas à pas

[English](./GUIDE.md) · [Español](./GUIDE.es.md) · **Français** · [Português](./GUIDE.pt.md)

EconQuest est une plateforme open source pour la recherche et l'analyse économiques et des politiques
publiques, pour les étudiants, les universitaires, les professeurs, les décideurs publics, les
économistes et tous ceux qui se situent entre les deux. Ce guide montre comment l'utiliser, tâche par tâche, avec une capture pour chaque étape. Il
suppose que l'application est installée et ouverte dans votre navigateur (voir [INSTALL.md](./INSTALL.md),
en anglais). Pour chaque page et panneau en détail, voir le [manuel d'utilisation](./USER_MANUAL.md) (en
anglais) ; pour tout terme inconnu, le glossaire dans l'application (Menu > Manuel d'utilisation).

À propos des captures : elles ont été prises le 24 novembre 2026 (deux, Quêtes et Pairs, datent du
13 novembre) sur une version locale de la branche principale, qui rejouait des réponses enregistrées le 5 novembre 2026 depuis les sources dont les
conditions permettent de transmettre les données, sans modèle d'IA configuré. C'est pourquoi beaucoup de
chiffres s'affichent **Manquant** et le conseil n'y rédige pas de synthèse. Sur votre ordinateur, avec les
sources accessibles et un modèle d'IA choisi, davantage de chiffres se remplissent et le conseil rédige sa
synthèse. Les captures sont en anglais sauf celle de la section 10 ; les noms des boutons sont donnés ici
tels qu'ils apparaissent avec l'application en français.

## Sommaire

1. [L'écran en un coup d'œil](#1-lécran-en-un-coup-dœil)
2. [Premier démarrage : que configurer](#2-premier-démarrage--que-configurer)
3. [Poser une question au conseil](#3-poser-une-question-au-conseil)
4. [Étudier un pays](#4-étudier-un-pays)
5. [Remonter dans le temps](#5-remonter-dans-le-temps)
6. [Comparer des pays](#6-comparer-des-pays)
7. [Examiner une politique et rédiger un rapport](#7-examiner-une-politique-et-rédiger-un-rapport)
8. [Choisir un modèle d'IA](#8-choisir-un-modèle-dia)
9. [Outils, vérification des données et menu](#9-outils-vérification-des-données-et-menu)
10. [Changer la langue et le niveau d'aide](#10-changer-la-langue-et-le-niveau-daide)
11. [L'utiliser sur un téléphone](#11-lutiliser-sur-un-téléphone)
12. [Essayer les Quêtes](#12-essayer-les-quêtes)

---

## 1. L'écran en un coup d'œil

![Espace de travail au premier démarrage : Chat du conseil avec des questions d'exemple, la carte Nouveau ici ? Trois étapes, les quatre boutons de page et le lien Point du jour](images/01-workspace.png)

- **En-tête, au centre :** les quatre pages. **Espace de travail** (Chat du conseil), **Recherche** (pays
  et positions), **Revue de politique** (dossiers pas à pas) et **Rapports** (notes, synthèses et
  supports d'enseignement).
- **En-tête, à droite :** **Chat du conseil** (ouvre le chat à côté de Recherche ou Rapports), le bouton
  du **niveau d'aide** (ici *Aide essentielle*), le bouton de **langue** (*FR*), le passage clair et
  sombre (tant que vous n'y touchez pas, l'application suit le réglage de votre ordinateur), et
  **Menu**.
- **Espace de travail, en haut à droite :** **Agents** montre quels agents ont travaillé sur la dernière
  réponse ; **Point du jour** ouvre vos données de départ, la liste de suivi, ce qui a bougé et ce qui
  arrive. « 1 à configurer » compte les étapes de configuration restantes.
- **Nouveau ici ? Trois étapes** (au premier démarrage seulement) : posez une question, ouvrez Recherche
  pour étudier un pays et, si vous le souhaitez, ajoutez un modèle d'IA. **Choisir un modèle d'IA**
  ouvre les réglages ; **Compris** masque la carte pour de bon dans ce navigateur. Tant qu'aucun modèle
  d'IA ne fonctionne, les réglages n'en montrent aucun choisi et le Menu indique *IA : non configurée* :
  l'application fonctionne sans.

## 2. Premier démarrage : que configurer

![Panneau Point du jour : vos données de départ (liste de suivi, pays ouvert, sources de données, clés gratuites, modèle d'IA, positions, recherches enregistrées) et la liste de suivi](images/03-briefing.png)

1. Dans **Espace de travail**, appuyez sur **Point du jour**.
2. Lisez vos données de départ. Chaque ligne dit ce que l'application utilise : la liste de suivi (19 pays
   du G20 au départ), le pays ouvert, le nombre de sources qui ont répondu, le nombre de clés gratuites,
   le modèle d'IA, vos positions et vos recherches enregistrées. Appuyez sur une ligne pour la modifier.
3. Ajoutez d'abord la clé gratuite **FRED** (Menu > Réglages > Clés de données gratuites). Elle fournit
   les rendements officiels des obligations d'État à 10 ans de plusieurs pays.
4. Appuyez sur **Modifier** sur la carte de la liste de suivi pour ajouter ou retirer des pays. Pour
   suivre les économies plus pauvres, choisissez la liste **Pays à faible revenu** : les 15 plus grands
   par région, de l'Inde et du Nigeria au Ghana et à la Bolivie. Les 59 pays de la liste de dette des
   pays à faible revenu du FMI et de la Banque mondiale (Malawi, Sierra Leone, Haïti, Rwanda, Népal,
   Cambodge, les petits États insulaires et d'autres) figurent aussi dans toutes les listes de pays ;
   le téléchargement quotidien en enregistre un dès qu'il est dans une liste de suivi, sinon ses
   chiffres sont demandés quand vous l'ouvrez. Un pays absent de la liste de l'application s'ajoute
   avec **Ajouter un pays** (dans **Recherche > Un pays**, ou dans l'éditeur de la liste), qui propose
   tous les pays avec leur nom dans la langue de la page ; dès le téléchargement quotidien suivant,
   il est enregistré comme les autres, avec historique, vues « à une date » et alertes (jusqu'à 25
   pays ajoutés ; les autres sont nommés dans **Menu > Données hors ligne** avec la raison).
5. Choisissez un modèle d'IA si vous voulez des synthèses rédigées ([section 8](#8-choisir-un-modèle-dia)).
   Tout le reste fonctionne sans.
6. Facultatif : certains jeux de données demandent un fichier que vous téléchargez vous-même (prix
   alimentaires, catastrophes, règles budgétaires, anciennes prévisions du FMI et d'autres).
   Ajoutez-les plus tard dans **Menu > Réglages > Fichiers de données**
   ([section 9](#9-outils-vérification-des-données-et-menu)).

Une installation neuve affiche des tirets jusqu'à la fin du premier téléchargement, ce qui peut prendre
quelques minutes.

## 3. Poser une question au conseil

![Chat du conseil après « Which central banks look behind the curve? » sans modèle d'IA : la note indiquant qu'aucune synthèse d'IA n'a été rédigée, la réponse courte selon les règles déclarées de l'application pour le Japon, l'Afrique du Sud et l'Indonésie, puis ce que les agents ont trouvé](images/02-council-answer.png)

1. Dans **Espace de travail**, tapez une question dans la zone du bas ou appuyez sur une question
   d'exemple. Pour l'instant, les agents comprennent mieux les questions en anglais, par exemple « Which
   central banks look behind the curve? ».
2. Appuyez sur **Envoyer**. La réponse vient d'abord. Appuyez sur **Agents** (en haut à droite) pour
   ouvrir le panneau qui montre le travail :
   - le **planificateur** choisit les agents qui couvrent votre question (par des règles écrites si aucun
     modèle d'IA n'est configuré) ;
   - les **agents de bureau** répondent à partir des chiffres de l'application. Ici, l'agent Banque
     centrale a couvert 6 pays ;
   - l'**agent de synthèse** rédige une courte note qui ne peut citer que les chiffres des agents. Sans
     modèle d'IA, il est sauté et dit pourquoi, comme sur la capture.

   Quand tous les agents ont été interrogés pour la même raison, le panneau le dit une seule fois.
3. **Sans modèle d'IA**, une **Réponse courte, selon les règles déclarées de l'application (pas d'IA)**
   vient en tête. À une question sur une banque centrale en retard sur la courbe, elle répond *Non*,
   *Peut-être* ou *Pas clairement* pour chaque pays, d'après l'orientation que l'agent Banque centrale
   prête à la politique et l'écart à une règle de Taylor simple. Les autres questions reçoivent en une
   ligne l'orientation et la trajectoire de la dette de chaque pays. Dessous, **Ce que les agents ont
   trouvé** donne les lignes de chaque agent avec leurs chiffres.
4. La liste des **Manquant** sous la réponse reste courte : les répétitions sont retirées, les chiffres
   seulement plus anciens que d'habitude ont leur propre titre (*Plus anciennes que d'habitude : lisez-les
   avec leur date*), et ce qu'aucune source lue par l'application ne publie pour le pays tient en une
   ligne. Le compte ne montre que ce qui pourrait être complété. Si vous avez déjà posé la même
   question, **Ce qui a changé** tient en une ligne quand rien n'a bougé, et se replie avec son compte
   quand quelque chose a bougé.
5. Ouvrez **Sources et actions** sous la réponse pour voir le document de chaque agent, avec la source et
   la date de chaque chiffre, et l'enregistrer dans Rapports.
6. Posez une question de suivi dans la même zone, ou appuyez sur une suggestion sous la réponse. Si vous
   ne nommez aucun pays, la question couvre toute votre liste de suivi.
7. **Options**, sous la zone, permet de choisir des pays, de joindre un document de politique pour l'agent
   Documents ou de **lancer le conseil complet** : neuf agents sur trois bureaux débattent d'un pays, et
   l'application demande votre accord avant le rapport final. Le conseil complet est masqué quand
   Marchés et trading est désactivé (section 9).
8. Quand un modèle d'IA rédige le rapport du conseil complet, le rapport se termine par une prévision
   que l'on peut vérifier ensuite : la probabilité, de 0 à 100 %, que la monnaie du pays soit plus
   faible face au dollar américain 91 jours plus tard. L'application note chaque prévision (une par
   pays et par jour) et la note quand les 91 jours sont passés, face à la fréquence à laquelle la
   monnaie s'est affaiblie au cours des cinq années précédentes. Sous le rapport, une ligne donne le
   bilan du conseil à ce jour ; **Menu > Modèles et validation > Track record** donne le tableau
   complet.
9. Pour qu'une autre personne vérifie une réponse, ouvrez la ligne **Instantané** sous la réponse et
   appuyez sur **Télécharger le fichier de réplication**. Le zip contient chaque chiffre utilisé tel
   qu'il a été enregistré (source, période, jour de lecture), les règles appliquées et le texte d'IA
   marqué avec son modèle. Toute personne qui a une copie de l'application peut lancer
   `npm run replay -- fichier.zip` : il recalcule chaque nombre obtenu sans IA et répond *Same*
   (identique) ou *Different* (différent). Le texte d'IA n'est pas recalculé ; c'est le rôle de
   **Relancer sur cet instantané**.

**Demander ce que ferait un changement.** Le Chat du conseil répond aussi aux questions « et si... ? ».

![Chat du conseil après une question « et si... ? » : l'encadré Scénario lu dans votre question avec le taux de la Fed, le dollar et leurs ampleurs, la réponse courte et les constats des agents, et le panneau des agents ouvert avec le Scenario Agent en tête](images/22-what-if.png)

1. Formulez le changement avec vos mots et avec son ampleur : « What would happen to Brazil if the Fed
   raised rates by 1 point and the dollar strengthened 5%? ». Vous pouvez nommer le taux d'une banque
   centrale ou de la Fed, le coût d'emprunt de l'État, le dollar, la devise, les prix du pétrole, des
   denrées ou des matières premières, les tensions financières, la pression sur les chaînes
   d'approvisionnement, la croissance ou l'inflation.
2. **Scénario lu dans votre question** montre chaque changement que l'application a compris, avec son
   ampleur. Si vous n'avez pas donné d'ampleur, elle vous la demande ; elle n'en choisit jamais une à
   votre place.
3. Le **Scenario Agent** (agent de scénarios) met les chiffres d'aujourd'hui à côté des chiffres après le
   changement, pour quatre pays au plus, et ajoute ce qui s'est passé lors d'épisodes passés du même type
   et ce qu'ont trouvé des études publiées (chaque étude avec sa page et son DOI ; le chiffre d'une étude
   est une moyenne sur de nombreux pays). Les parties sans chiffres affichent **Manquant** avec la
   raison. Pour la Bolivie, la Croatie, l'Irak, le Népal, le Pakistan ou la Turquie, un changement du
   pétrole, des prix alimentaires ou du taux directeur reçoit aussi des chiffres du **modèle de la
   Banque mondiale**, si les modèles pays de la Banque mondiale sont activés (voir la section 5).
4. Avec un modèle d'IA configuré, la réponse arrive en dix parties, de *Où en sont les choses
   aujourd’hui* à *Ce qui changerait la réponse* (dont *Qui gagne et qui perd* et *Comment le mettre
   en œuvre*), chacune marquée du type d'éléments sur lequel elle
   repose : *Données*, *Calcul de l’application*, *Passé*, *Étude publiée* ou *Interprétation*.
5. Appuyez sur **Modifier les ampleurs**, changez une ampleur ou retirez un changement, puis appuyez sur
   **Reposer la question avec ces changements**. La nouvelle réponse arrive comme une question de suivi,
   pour comparer les deux. Une trajectoire de dette propose **Garder pour le graphique des arbitrages**,
   qui la place sur le graphique de Soutenabilité de la dette.

Si vous avez votre propre serveur d'outils de recherche et que vous le configurez (Menu > Réglages >
Outils de recherche), un **desk quantitatif** répond aussi aux questions sur les backtests, les
prévisions, la volatilité, les nowcasts, les prix d'options, les baisses maximales ou les ratios de
Sharpe, avec le lien de chaque chiffre, la date de ses données et l'étiquette du serveur (résultat
hypothétique sur des données passées, pas une recommandation). Il reste éteint tant que vous ne le
configurez pas ([RESEARCH_TOOLS.md](./RESEARCH_TOOLS.md), en anglais).

## 4. Étudier un pays

Ouvrez **Recherche**. Le choix du pays est en haut à gauche ; la bande à côté affiche la dette, l'écart de
taux des obligations, le rendement à 10 ans, le taux directeur et les réserves, et les étiquettes vertes
indiquent la fraîcheur des données. **Actualiser maintenant** récupère de nouveau les chiffres du pays.

### Résumé

![Recherche > Un pays : Brésil, onglet Résumé, avec la note de l'économiste et les tableaux Croissance et inflation et Activité mensuelle](images/04-research-summary.png)

1. **Résumé** s'ouvre en premier. La **note de l'économiste** donne les points principaux en langage
   clair, chacun avec « Ce que cela signifie » au quotidien. *Économie*, *Dette et financement* et *Soutenabilité*
   changent l'angle.
2. L'encadré jaune dit combien de chiffres manquent et pourquoi. Appuyez sur **Pourquoi manquant ?** à côté
   de l'un d'eux pour la raison et ce qui le fournirait.
3. **Qu'est-ce que c'est ?** sous un chiffre l'explique. **Expliquer** demande au conseil ce qu'il signifie
   pour ce pays.
4. Les chiffres s'affichent par groupe : choisissez un groupe dans la rangée de boutons, ou **Tout
   afficher**. **Sources** et **Mes positions** fonctionnent de la même façon.
5. **Rédiger la note pays** transforme la page en brouillon de rapport.

### Marchés et signaux

![Marchés et signaux : synthèse MarketEdge, panneau d'actualité GDELT, tableau taux directeur et cible d'inflation, et l'agent Banque centrale avec son badge Non validé](images/05-markets-signals.png)

1. Appuyez sur **Marchés et signaux**. **MarketEdge** compare ce que fait l'économie avec ce que les
   marchés anticipent, et là où les deux divergent.
2. Chaque agent et signal porte un badge : *Validé*, *Provisoire*, *Non validé*, etc. Le badge dit où en
   est son test. La plupart des signaux n'ont pas encore réussi de test, et le badge le dit.
3. Les probabilités des marchés de prédiction (Kalshi, Polymarket), les écarts de taux et les changes
   apparaissent ici quand leurs sources répondent.
4. La page est en trois parties : **Économie et politique**, **Marchés et positionnement** et **Risques
   et liens**.

### Historique et données

![Historique et données : graphique du taux directeur du Brésil avec sa définition, comment le lire et les boutons Télécharger, Citer et Signaler ; à droite, la liste des chiffres avec un historique](images/06-history.png)

1. Appuyez sur **Historique et données**. Choisissez un chiffre dans **Chiffres avec un historique**, à
   droite, pour le tracer.
2. Au-dessus de chaque graphique : ce qu'il mesure, à qui est le chiffre, à quelle fréquence il paraît,
   comment lire le graphique et ce que cela signifie dans la vie réelle.
3. En dessous : **Télécharger cette série** (CSV ou Excel), **Télécharger toutes les séries** du pays,
   **Citer** (texte, BibTeX ou RIS), **Signaler** (un problème) et **Publier le graphique** (PNG ou SVG).
4. Quand Marchés et trading est désactivé (section 9), une ligne **Commencer ici** vient en premier :
   quatre boutons, **Croissance**, **Inflation**, **Dette publique** et **Taux de change**, chacun
   ouvrant ce graphique avec sa source, et le menu des outils est replié sous **Tous les outils**.
   Sous le graphique, **Outils pour <pays>** liste tous les outils d'analyse en huit groupes : Dette et
   budget, Taux et prix, Extérieur et devise, Croissance et prévisions, Population et développement,
   Risques et chocs, Regard en arrière, et Apprendre et convertir. Appuyez sur un outil : il s'ouvre sous
   le graphique. Pour en changer, choisissez-en un autre dans la liste **Outil**, ou appuyez sur **Tous
   les outils** pour revenir au menu. Les chiffres qui n'ont pas encore d'historique sont regroupés sur
   une ligne (**Pas encore d'historique**) dans la liste de droite. Sous le graphique en éventail de
   **Soutenabilité de la dette**, une phrase dit à quelle fréquence sa bande du 10e au 90e centile a
   contenu le résultat réel quand l'éventail a été refait sur d'anciennes éditions du FMI : de 66 % à
   1 an à 48 % à 5 ans dans le test publié, contre environ 80 % si la bande était juste, la plupart des
   écarts étant au-dessus. Lisez la bande comme trop étroite.

   ![Outils pour le Brésil : le menu des outils d'Historique et données en huit groupes, de Dette et budget à Apprendre et convertir](images/21-history-tools.png)

   On y trouve notamment : estimations du présent et prévisions avec intervalles à 50, 70 et 90 %,
   écart de production, soutenabilité de la dette, besoin de financement brut, adéquation des réserves,
   soutenabilité extérieure, alerte précoce de crise, courbe des taux, moteurs de l'inflation,
   comptabilité de la croissance, règles de politique, « et si » budgétaires et un petit modèle d'écarts
   que vous remplissez vous-même.

   **Est-ce réalisable ?** (dans Dette et budget) sert à qui pèse une mesure fiscale ou de dépense. Il
   montre combien l'administration centrale collecte d'impôts en % du PIB à côté du chiffre publié par
   la Banque mondiale pour les pays de même niveau de revenu, sur quoi portent les impôts (revenus et
   bénéfices, biens et services, commerce), si l'État dépense le budget qu'il approuve (PEFA) et
   quelle part des travailleurs est informelle (ILOSTAT), donc difficile à imposer ou à atteindre par
   la paie. Chaque ligne a sa source et son année, ou « Manquant » avec la raison. Il décrit le pays ;
   il n'estime pas combien d'impôts de plus pourraient être collectés.
5. Outils pour les pays à revenu plus faible, dans Population et développement et dans Risques et chocs :
   **Envois de fonds** (à côté des
   exportations, des investissements et de l'aide, et le coût d'envoi de 200 $ US face à l'objectif de
   3 % de l'ONU), **Inclusion financière** (qui a un compte, par sexe et par revenu), **Prix des matières
   premières et termes de l’échange** (ce que les derniers mouvements des prix mondiaux signifient pour
   le pays, en % du PIB), **Aide reçue**, **Prix alimentaires et sécurité alimentaire** et
   **Catastrophes naturelles**. L'inflation alimentaire et les catastrophes sont lues dans des fichiers
   que vous téléchargez vous-même et ajoutez dans **Menu > Réglages > Fichiers de données** (prix à la
   consommation de FAOSTAT et EM-DAT) ; d'ici là, ces
   parties affichent Manquant et disent où obtenir le fichier
   ([INSTALL.md](./INSTALL.md#files-you-save-yourself), en anglais). Sous Catastrophes naturelles,
   **Modèle de pertes** sépare les dégâts de chaque année entre le nombre d'événements dommageables
   par an et la taille de chacun, et simule 20 000 années pour donner la perte annuelle moyenne et la
   perte dépassée 1 année sur 10, 50 et 100, aussi en % du PIB.
6. **Chiffres avec un historique** montre aussi comment la monnaie et le financement en dollars
   fonctionnent en pratique : le **régime de change** (comment la monnaie est gérée dans les faits,
   mois par mois, d'après le classeur d'Ilzetzki, Reinhart et Rogoff que vous ajoutez dans
   **Menu > Réglages > Fichiers de données**), les **actifs de la banque centrale** (son bilan en % du PIB, de la BRI) et la
   **tension sur le financement en dollars** (prêts et obligations en dollars dus par les agents non
   bancaires du pays, de la BRI, et les lignes de swap en dollars de la Réserve fédérale, de la Fed de
   New York).
7. La même liste montre la **météo** : température et pluie mensuelles dans la capitale depuis 1981
   (NASA POWER) et en moyenne sur tout le pays depuis 1901 (portail climatique de la Banque mondiale),
   chaque mois face à sa moyenne 1991-2020. Les prix mondiaux du riz, du blé, du maïs et du soja
   remontent à 1960, pour placer une sécheresse à côté d'une flambée des prix.
8. **Assurance paramétrique** vous permet d'esquisser une couverture qui paie selon un chiffre mesuré
   (pluie, température ou prix alimentaire) et non selon une perte évaluée :
   1. Choisissez l'indice, la saison, si elle paie quand l'indice est bas ou haut, le déclencheur où le
      paiement commence, la sortie où la couverture entière est payée, et le montant couvert. Le
      panneau s'ouvre sur une conception tirée de l'historique (déclencheur dépassé environ 1 année sur
      5, sortie environ 1 sur 20).
   2. L'analyse de sinistralité rejoue la conception sur chaque saison passée : les années où elle a
      payé et le paiement annuel moyen (le coût de sinistralité).
   3. **Prix équitable** ajoute un chargement que vous choisissez (un % du paiement attendu, ou k
      écarts-types du paiement annuel) et donne le prix en % de la couverture par an.
   4. **Quelle rareté ?** dit à quelle fréquence le déclencheur et la sortie sont dépassés, d'après
      l'historique et d'après une courbe de valeurs extrêmes ajustée, avec une fourchette à 90 %.
   5. **Risque de base** compare la couverture avec l'autre série météo (capitale face au pays
      entier) : combien de mauvaises années elle a payées, et combien elle a manquées.
9. **Cyclones tropicaux** liste les ouragans, typhons et cyclones passés à moins de 50, 100 ou 200 km
   du pays depuis 1980, d'après les trajectoires IBTrACS de la NOAA. Rien n'est téléchargé avant que
   vous appuyiez sur **Télécharger les trajectoires des tempêtes depuis la NOAA** ; vous pouvez aussi
   enregistrer un fichier IBTrACS dans `data/local/ibtracs/`.
10. Outils pour ceux qui gèrent ou évaluent un budget, dans **Dette et budget** et **Population et
    développement** :
    - **Crédibilité du budget** : quelle part du budget voté en début d'année l'État a réellement
      dépensée, avec la bande PEFA de chaque année (A à moins de 5 % du budget, B à moins de 10 %, C à
      moins de 15 %, D au-delà) et une note calculée par l'application (pas la note officielle PEFA).
    - **Exécution du budget (votre fichier)** : appuyez sur **Télécharger le modèle**, remplissez votre
      budget voté et les dépenses mensuelles par ministère ou programme, indiquez le mois où commence
      l'exercice, l'unité et la source, puis chargez le fichier. Chaque ligne montre sa dépense face à la
      part de l'année écoulée ; les lignes en retard ou en avance de plus de 10 points sont signalées, et
      les mois sans chiffre sont listés, jamais remplis. Le fichier reste sur votre ordinateur.
    - **Projets de la Banque mondiale** : les projets en cours dans le pays, du plus grand au plus petit,
      avec le montant engagé, la part de la durée prévue déjà écoulée et, pour les crédits et dons de
      l'IDA, la part décaissée. Un projet qui décaisse lentement pour son âge est signalé comme une
      raison de regarder de plus près.
    - **Chiffres régionaux** : la production par habitant de chaque région, l'écart au chiffre national
      et si les régions se sont rapprochées en dix ans ; pour les pays de l'UE et de l'AELE, le PIB par
      habitant et le chômage par région ; et l'indice de développement humain par région si vous
      ajoutez le fichier de Global Data Lab dans **Menu > Réglages > Fichiers de données**.
11. Outils pour les économistes et les opérateurs de marché, dans **Taux et prix** et **Croissance et
    prévisions** :
    - **Courbes de taux complètes (États-Unis, zone euro)** : chaque échéance des courbes du Trésor
      américain et de la zone euro chaque jour, une courbe ajustée, le niveau, la pente et la courbure
      avec leurs variations sur un jour et sur un mois, et le portage et le roll-down à trois mois de
      chaque échéance.
    - **Surprises dans les données** : chaque publication face à ce qui était attendu juste avant
      (l'enquête Focus du Brésil, l'enquête des prévisionnistes de la BCE, le marché de l'IPC de Kalshi
      pour les États-Unis ou le nowcast du PIB de l'application), et l'**Indice de surprises
      d'inflation**, qui résume les surprises récentes d'inflation (aussi une carte dans Aujourd'hui pour
      le Brésil, la zone euro et les États-Unis). Une description, pas un signal. Pour les États-Unis,
      le panneau met aussi en concurrence le marché de l'IPC de Kalshi et la règle la plus simple,
      reprendre le chiffre du mois précédent : l'erreur moyenne de chacun et la fréquence à laquelle le
      marché a été plus proche. Avec moins de 12 mois notés, il dit que c'est trop peu pour s'y fier.
    - **Nowcast et prévisions** ajoute **Fourchettes tirées des erreurs passées** : une fourchette à 70 %
      et à 90 % pour chaque étape testée, selon l'ampleur des erreurs de la prévision pour ce pays lors
      de son test. Avec moins de 8 cas passés, elle affiche **Manquant**.
    - Quand la prévision de l'application a **échoué** à son test enregistré à l'avance, le panneau ne
      reste plus vide : il montre le chiffre de la règle simple à laquelle elle a été comparée (la
      dernière valeur reprise, ou la moyenne de tous les chiffres passés pour la croissance du PIB),
      calculé sur les mêmes données, en ligne verte pointillée avec une phrase. Un nowcast d'inflation
      qui a échoué dit que le dernier chiffre publié a fait au moins aussi bien. Le Chat du conseil
      donne le même chiffre à côté d'une prévision qui a échoué.
12. La **Fiche de risque pays** met côte à côte la gouvernance, les conflits armés, les troubles, le
    risque géopolitique, l’ouverture du compte de capital (l’indice de Chinn et Ito, cité comme Chinn et
    Ito 2006) et l’économie, chaque donnée avec sa source et son année. Elle ne donne pas de note
    globale. Un test pour savoir si une gouvernance faible précède un défaut a été fixé à l’avance le
    13 novembre 2026 et réussi à sa première exécution (23 novembre 2026). Tel que le test a été
    enregistré, une réussite ne transforme pas les lectures en note : la fiche indique donc toujours
    Non validé.

13. D’autres outils dans Historique et données : **Comment les chocs se propagent entre économies**
    (un petit VAR global : choisissez d’où part la surprise, croissance ou inflation, et sa taille ; la
    réponse de chaque économie sur cinq ans avec une bande à 90 % et la pondération commerciale qui
    l’explique), le **Modèle d’écarts estimé** dans le petit modèle d’écarts (affiché seulement s’il a
    réussi son test enregistré à l’avance), **Documents officiels** (rapports de la Banque mondiale et
    discours de banquiers centraux de la BRI sur le pays, chacun relié à la page de l’éditeur) et le
    **Laboratoire macro** pour l’enseignement (demande et offre agrégées, et une trajectoire de dette,
    avec des curseurs qui partent de zéro). **Télécharger le rapport hors ligne** enregistre un fichier
    HTML d’une page avec les chiffres du pays, chacun avec sa citation complète, qui s’ouvre sans
    l’application.

![Écart de production du Brésil : le milieu de trois estimations avec une bande qui montre leur dispersion, en pointillés pour les années de projection du FMI](images/07-output-gap.png)

Exemple : l'**écart de production** montre de combien l'économie tourne au-dessus ou en dessous de sa
capacité normale. La ligne est le milieu de trois estimations standard, la bande leur dispersion, et les
années en pointillés reposent sur des projections du FMI.

### Sources

![Onglet Sources : ce qui est en direct pour le Brésil, chiffres plus anciens que d'habitude, tableaux par source pour le FMI et la Banque mondiale, et le calendrier officiel à venir](images/09-sources.png)

1. Appuyez sur **Sources**. L'onglet liste chaque chiffre des pages du pays avec sa source, ou la raison
   de son absence, sans rien d'intégré.
2. **Plus anciens que d'habitude** signale les chiffres dont la source est en retard.
3. **À venir** liste les dates officielles (décisions de banques centrales, publications de données) des
   120 prochains jours.
4. Vous pouvez télécharger toute la liste en CSV ou Excel ; **Licences des données** dit ce que chaque
   source permet de partager.

## 5. Remonter dans le temps

![À une date passée : choisissez une date pour voir les chiffres que l'application avait alors, à côté de ceux d'aujourd'hui](images/08-as-of-past-day.png)

1. Dans **Historique et données**, ouvrez **À une date passée** depuis le menu des outils (dans Regard en
   arrière).
2. Choisissez une date. Le tableau montre chaque chiffre tel que l'application l'avait ce jour-là, à côté
   du chiffre actuel et de l'écart. Chaque téléchargement quotidien est archivé : rien ne se perd.
3. **Prévisions du FMI par édition** (un autre outil de Regard en arrière) montre comment la vue du FMI
   sur le pays a changé d'une édition à l'autre, une fois les éditions passées enregistrées. Sous son
   tableau, **Fourchette tirée des erreurs passées du FMI** place une fourchette à 70 % et à 90 % autour
   des projections de la dernière édition, selon l'ampleur des erreurs des éditions passées pour ce pays.
   **Prévisions officielles côte à côte** place ensemble les prévisions de croissance et d'inflation du
   FMI, de la Banque mondiale (Global Economic Prospects) et de l'OCDE (Economic Outlook) pour cette
   année et les deux suivantes, avec l'écart entre elles ; pour les États-Unis, elle ajoute l'enquête
   des prévisionnistes professionnels de la Réserve fédérale de Philadelphie à partir d'un fichier que
   vous enregistrez. Ce sont des prévisions officielles, pas un consensus de marché payant.
4. Pour la Bolivie, la Croatie, l'Irak, le Népal, le Pakistan et la Turquie, **Modèle pays de la
   Banque mondiale** vient ensuite dans le même outil, une fois le service optionnel des modèles
   activé ([guide d'installation](./INSTALL.md#add-the-world-bank-country-models-optional), en
   anglais). Il montre les chiffres enregistrés dans le modèle public de la Banque mondiale pour le
   pays : croissance, inflation, solde budgétaire, dette, balance courante et taux directeur. Ces
   copies publiques sont des versions d'enseignement aux données anciennes : lisez-les comme la
   trajectoire du modèle, pas comme une prévision. En dessous, **Essayez un choc dans le modèle** :
   choisissez le prix mondial du pétrole, les prix alimentaires mondiaux, les achats de l'État ou
   (Pakistan, Turquie et Irak seulement) le taux directeur, indiquez une ampleur et appuyez sur
   **Calculer**. Le tableau montre de combien le choc écarte chaque chiffre de la trajectoire propre au
   modèle, année par année à partir de l'année où le choc commence.

## 6. Comparer des pays

![Comparer des pays : membres du G20 côte à côte avec des pistes d'articles et les écarts entre données et prix](images/10-compare.png)

1. Dans **Recherche**, appuyez sur **Comparer des pays**. Votre liste de suivi s'affiche côte à côte, avec
   les mêmes quatre onglets qu'un pays.
2. **Pistes d'articles** signale les records, les grands mouvements et les révisions des chiffres
   officiels.
3. **Là où données et prix divergent** classe les pays où marchés et données vont dans des directions
   différentes, avec les chiffres à l'appui.
4. MarketEdge, l'exposition aux scénarios et le bilan de la Fed sont des parties séparées ; **Là où
   données et prix divergent** montre quatre pays jusqu'à ce que vous appuyiez sur **Tout afficher**.
5. Appuyez sur le nom d'un pays pour l'ouvrir seul.

Pour les pays à faible revenu, certains chiffres viennent de sources plus lentes et le disent sur leur
étiquette. Là où il n'existe pas de taux de change quotidien d'une banque centrale ou de la BCE (par
exemple le naira, le shilling kényan ou le cedi), le graphique historique montre le taux moyen mensuel
du FMI par dollar américain. Là où la BRI ne publie pas le taux directeur d'un pays (par exemple
l'Égypte, le Nigeria, le Kenya ou le Pakistan), la liste de suivi et la page du pays montrent le chiffre
mensuel du FMI, étiqueté « FMI, mensuel » avec son mois ; il s'affiche Missing s'il date de plus de
quatre mois. La prévision immédiate et la prévision d'inflation ainsi que la prévision du taux
directeur (Historique et données) utilisent les mêmes chiffres mensuels du FMI pour ces pays, avec la
mention qu'ils viennent du FMI ; un taux directeur de plus de quatre mois ne donne pas de prévision. Les cibles d'inflation et les dates de décision des banques centrales n'apparaissent que
là où la page de la banque elle-même les indique, si bien que beaucoup de ces pays
n'affichent aucune date.

**Mes positions**, la troisième vue, fait de même pour une liste d'obligations ou de positions que vous
chargez depuis un fichier CSV.

## 7. Examiner une politique et rédiger un rapport

![Page Rapports : l'onglet Rédiger une note avec le générateur de rapports et un aperçu de note pays, et les onglets Documents du conseil, Carnets et Enseignement](images/11-reports.png)

**Rapports** a quatre onglets, chacun affiché seul : **Rédiger une note** (le générateur de rapports),
**Documents du conseil** (les documents enregistrés depuis le Chat du conseil), **Carnets** et
**Enseignement**. Les revues de politique ont leur propre page, **Revue de politique**, dans l'en-tête.

Pour rédiger un rapport :

1. Dans **Rédiger une note**, choisissez un type : Note pays, Note dette et financement, Évaluation de la soutenabilité, Revue de portefeuille,
   Revue du portefeuille client ou Synthèse du conseil.
2. Cochez les sections voulues. Le brouillon se met à jour et l'aperçu montre le résultat.
3. Modifiez le texte, puis **Copier**, téléchargez en **Markdown** ou **Imprimer ou enregistrer en PDF**.
   Chaque chiffre garde sa source et sa date.

Pour examiner une politique :

![Page Revue de politique avec le formulaire de nouvelle revue : pays, date de référence, problème, indicateur visé, sens, cible, contraintes, destinataire et l'interrupteur de question au conseil de politique](images/12-policy-review.png)

1. Appuyez sur **Revue de politique** dans l'en-tête, puis sur **Nouvelle revue de politique**.
   **Lancer une revue de politique** sous une réponse du Chat du conseil, et les liens de revue de
   politique dans Outils, ouvrent la même page.
2. Choisissez le pays et la date de référence (chaque étape suivante lit les données telles qu'elles
   étaient ce jour-là).
3. Décrivez le problème en une ou deux phrases, par exemple « L'inflation est bien au-dessus de la cible
   alors que la croissance ralentit et que la dette augmente ».
4. Choisissez l'indicateur à améliorer, le sens et, si vous le souhaitez, une cible et une date. Indiquez
   les contraintes, une par ligne (un change fixe, peu de marge budgétaire, une élection), et à qui
   s'adresse la revue.
5. Appuyez sur **Commencer la revue**. Les étapes suivent : cadrage, diagnostic, options (classées par le
   modèle arbitre), preuves et précédents (les années-pays passées les plus proches et ce qui a suivi), un
   contrôle comportemental, règles budgétaires et faisabilité politique, la note de recommandation, une
   **synthèse d'une page** en PDF pour les non-économistes, et le suivi des résultats, qui compare la revue
   à ce qui s'est passé à 12 et 24 mois. Chaque étape est enregistrée avec son empreinte.
   Dans les précédents, **Ce qui s'est passé ensuite** choisit un changement fait par le pays (un grand
   virage budgétaire, une dévaluation, un nouveau régime de change ou une règle budgétaire, ou un
   changement que vous ajoutez avec sa source) et compare le pays à un « jumeau » : un mélange d'autres
   pays qui ont évolué comme lui pendant les dix années précédentes sans faire ce changement. Il indique
   l'écart trois ans après, à quel point c'est inhabituel parmi les pays sans changement, et peut montrer
   tous les pays qui ont fait le même type de changement. Un résultat peut être gardé pour la synthèse
   d'une page. Il est marqué non validé tant que son test enregistré à l'avance n'est pas passé.

![Pairs dans une revue de politique : les chiffres du diagnostic du Brésil à côté du Mexique, de l'Inde, de l'Indonésie, de l'Afrique du Sud et de la Turquie, avec la médiane des pairs et le rang](images/20-peers.png)

6. Après le diagnostic, **Pairs** place les chiffres du diagnostic à côté de jusqu'à six pays de votre
   liste de suivi (ou appuyez sur **Même région**, puis **Comparer**), chacun tel qu'enregistré à la
   date de la revue ou avant, avec la médiane des pairs et le rang de ce pays.
7. Dans la note, donnez à un chiffre suivi un seuil que l'application sait lire, comme « au-dessus de
   8 », « en dessous de 3 », « cible 4 », « monte » ou « baisse ». **Suivi des revues de politique**,
   sous les alertes de suivi dans le Briefing de l'espace de travail, indique alors pour chacun s'il est
   franchi ou non face aux derniers chiffres enregistrés ; **Ouvrir la revue** ramène à la revue.
8. À la date prévue, **Revoir** lance une nouvelle revue avec le même cadrage sur les données du jour.
   La nouvelle revue ouvre **Ce qui a changé depuis la revue précédente** : le cadrage, l'option
   recommandée par chaque note, chaque chiffre alors et maintenant, et si l'indicateur visé a évolué
   dans le bon sens.
9. Pour peser une mesure (un changement d'impôt, une réforme d'une subvention, un programme de
   dépenses), cochez **Question pour le conseil de politique** dans le cadrage et choisissez **Une
   mesure**. Sous la revue, remplissez **Coûts et avantages** (les chiffres de chaque année avec leur
   source, à des taux d'actualisation officiels ou aux vôtres : l'application donne la valeur actuelle et
   l'année où la mesure se rembourse), **Qui gagne et qui perd**, **Ce qui suit** (effets de second
   ordre, chacun fondé sur un chiffre, une source ou une hypothèse) et **Ce qui pourrait se passer
   autrement** (deux à cinq cas, avec des probabilités si vous le souhaitez). L'étape des options classe
   alors des solutions de rechange par rapport à la mesure. Choisissez plutôt **Ce qu'un événement
   signifie pour un marché** pour peser un événement pour la monnaie ou les obligations d'État :
   **Reprendre les relevés de marché** prend les chiffres de l'application tels qu'ils étaient à la date
   de référence, et vos cas sont la variation de valeur pour un détenteur. La synthèse d'une page se
   termine par ces parties, et à 12 et 24 mois les cas d'une revue sur la monnaie sont comparés à
   l'évolution du taux de change.

10. Dans la note, **Pour les gens** donne un résumé simple pour les citoyens : ce qui change, le coût
    par personne, qui gagne et qui paie, les régions les plus en retard et ce qu'ont connu ensuite trois
    pays dans une situation proche. Il est rédigé à partir de phrases fixes remplies avec les chiffres,
    pas par l'IA, et il est ajouté à la synthèse d'une page.

11. Une fois l'étape Options terminée, trois boutons apparaissent dessous :
    - **Note d'options (PDF)** : une page avec jusqu'à quatre options côte à côte, les mêmes lignes
      pour chacune, dans l'ordre alphabétique et sans classement ni recommandation, pour les services
      qui doivent rester neutres. Aucune IA ne la rédige. Elle existe en anglais, espagnol, français et
      portugais.
    - **Page hors ligne (HTML)** : la note d'options et tous les chiffres du pays dans un seul fichier
      qui s'ouvre dans n'importe quel navigateur, sans scripts et sans rien installer. Envoyez-la à qui
      ne peut pas utiliser l'application.
    - **Télécharger le fichier de réplication** : chaque chiffre, étape et règle de la revue dans un
      zip, vérifié avec `npm run replay -- fichier.zip` (voir la section 3, étape 9). Quand
      l'application tourne, il relit aussi les chiffres et répond *Same* (identique), *Revised*
      (révisé) ou *No longer answers* (ne répond plus).

    La synthèse d'une page et la note d'options se terminent par une liste de **Sources** : l'éditeur
    de chaque chiffre, la période, le code de la série quand l'application lit un code exact, un lien
    vers la page de l'éditeur, le jour où l'application l'a lu et sa licence. Chaque note indique
    aussi si une IA a rédigé les options, et si cette IA tournait sur cet ordinateur ou en ligne. Les
    références de la note de politique donnent la même citation après « Cite as: ».

Pour rédiger un document de travail que vous pourrez vérifier plus tard :

1. Dans le Chat du conseil, demandez un graphique (« chart Brazil's policy rate since 2015 »). Sous le
   graphique de l'agent graphique, appuyez sur **Épingler au carnet** et choisissez un carnet.
   L'application garde la date jusqu'à laquelle vont les chiffres et une empreinte des chiffres (un code
   court qui change si un chiffre change).
2. Ouvrez **Rapports > Carnets**. **Dossier de document de travail (.zip)** télécharge un seul zip : un
   brouillon en Markdown avec vos notes, un dossier par chiffre épinglé avec ses données et les scripts
   Python, R et Stata, un fichier de citation et la liste de l'empreinte de chaque fichier.
3. Plus tard, appuyez sur **Vérifier que cela tient** sur un chiffre épinglé. La réponse est *Identique*,
   *Révisé* (avec les anciennes et les nouvelles valeurs) ou *La source ne répond plus*.
   `npm run notebook:check` vérifie tous les chiffres épinglés d'un coup.

## 8. Choisir un modèle d'IA

![Réglages > Modèle d'IA avec Ollama : où tourne Ollama, le modèle rapide qwen2.5:7b, le modèle arbitre qwen2.5:32b et l'interrupteur Autoriser un arbitre de 14B](images/13-settings-ai.png)

1. Ouvrez **Menu > Réglages > Modèle d'IA** (ou ⌘, sur Mac, Ctrl+, ailleurs).
2. Choisissez un fournisseur :
   - **Ollama sur votre ordinateur** : gratuit et privé ; Ollama doit tourner avec les modèles
     téléchargés ;
   - **Google Gemini** : demande votre propre clé Gemini ; les questions sont envoyées à Google ;
   - **Ollama, puis Gemini** : Ollama d'abord, Gemini quand Ollama ne répond pas.
3. Pour Ollama, indiquez **où tourne Ollama** et appuyez sur **Trouver Ollama** pour choisir parmi vos
   modèles.
4. Réglez le **modèle rapide** (choix des agents et réponses des bureaux ; `qwen2.5:7b` par défaut) et le
   **modèle arbitre** (synthèses, explications, débat et options de politique ; `qwen2.5:32b` par
   défaut). Utilisez votre plus grand modèle comme arbitre.
5. Laissez **Autoriser un arbitre de 14B** désactivé, sauf si votre ordinateur ne peut pas faire tourner le
   32B. Activé, chaque réponse jugée par un arbitre 14B porte la mention « Arbitre réduit ». Un modèle de
   8B ou moins n'est jamais un bon arbitre.
6. Appuyez sur **Tester le modèle**. Il envoie une courte question comme le fait le Chat du conseil.
7. **Verrou d'IA pour cette copie de l'application**, pour les bureaux qui ont des règles sur les
   outils d'IA. Choisissez *Tout fournisseur d'IA choisi ci-dessous*, *Uniquement l'IA sur cet
   ordinateur ou sur le réseau propre du bureau* (Google Gemini et la recherche web du conseil sont
   refusés) ou *Pas d'IA* (toutes les réponses viennent des règles déclarées de l'application). Il
   s'applique à toutes les personnes qui utilisent cette copie, et chaque note indique si l'IA a été
   utilisée. Seul l'ordinateur qui fait tourner l'application, ou un administrateur quand la
   connexion est activée, peut le changer, et chaque changement est inscrit au journal d'audit. Si
   `AI_ALLOWED` figure dans le fichier `.env`, c'est lui qui décide, et ce réglage l'affiche sans
   pouvoir le changer.

Quel modèle pour quel ordinateur, et les réglages utilisés par l'application, sont dans Fonctions et détails :
[Modèles d'IA](./FEATURES.fr.md#modèles-dia--lequel-choisir-tailles-et-réglages).

## 9. Outils, vérification des données et menu

![Menu ouvert en trois groupes : Configurer (Réglages avec IA : non configurée, Compte, Données hors ligne, Vos données, Mode partage, Mode examen, Chercher des données), Vérifier les données (État des données, Modèles et validation, Journal d'audit, Journal d'idées) et Apprendre (Ce que cela signifie pour vous, Manuel d'utilisation, Exemples guidés, À propos et licences des données, Signaler un problème, Quêtes grisé)](images/16-menu.png)

Le **Menu** rassemble tout ce qui n'est pas une page, en trois groupes après **Outils** : *Configurer*,
*Vérifier les données* et *Apprendre*. À connaître d'abord :

- **Outils** : tous les outils regroupés selon ce que vous voulez faire, et **Connexions de données**.
- **Données hors ligne** : téléchargez les données de tous les pays pour un usage sans internet et voyez
  la place qu'elles prennent.
- **Réglages > Fichiers de données** : douze jeux de données que l'application ne peut ni télécharger
  ni fournir (la base des règles budgétaires et la base des investisseurs du FMI, le classeur des
  régimes de change, DPI2020, EM-DAT, les prix à la consommation de FAOSTAT, d'anciennes éditions du
  WEO du FMI, ACLED, une version plus récente de l'UCDP, AidData, la table de l'IDH de Global Data Lab
  et les prévisions de la Fed de Philadelphie). Chaque carte dit ce que le jeu de données alimente, où
  l'obtenir et sa licence. Appuyez sur **Ajouter un fichier**, choisissez le fichier téléchargé, et la
  carte dit s'il a été lu et ce qu'elle y a trouvé, ou pourquoi il ne s'est pas lu. **Retirer** enlève
  un fichier. Ni terminal ni copie de dossier ne sont nécessaires.
- **Réglages > Activer ou désactiver** : les Quêtes, les Classes et **Marchés et trading**, chacun
  *Activé*, *Désactivé* ou *Suivre .env*, pour toutes les personnes qui utilisent cette copie, sans
  redémarrage. Désactivez Marchés et trading pour le travail de politique publique, afin que les idées
  de transactions ne côtoient pas l'analyse : cela masque le conseil complet et son verdict de
  transaction (le Chat du conseil continue de fonctionner), Marchés et signaux, Mes positions, les
  modèles de note pour investisseurs et clients, les surprises de données et les outils de trading.
  Rien n'est effacé, et les historiques de résultats restent. `MARKETS_LOCK=on` dans `.env` le fixe à
  la valeur de `.env` pour que personne ne puisse le changer dans l'application.
- **Réglages > Outils de recherche** : l'adresse et le jeton d'un serveur d'outils de recherche que vous
  faites tourner vous-même, pour le desk quantitatif du Chat du conseil. Éteint tant que les deux ne sont
  pas renseignés ; **Tester la connexion** liste les outils que le jeton peut voir, et chaque appel est
  inscrit au journal d'audit, jamais le jeton.
- **État des données** : quelles sources arrivent, lesquelles échouent et quels chiffres ont été révisés.
  Tant qu'une source ne répond pas, certains chiffres montrent la dernière bonne réponse avec ses
  propres dates au lieu de Manquant ; l'onglet **Sources** indique quelles sources affichent des
  chiffres enregistrés et quand chacune sera interrogée de nouveau. L'onglet **Calendar** (en anglais)
  porte la carte **Jours de publication** (aussi sur Aujourd'hui) : les publications officielles d'IPC
  et d'activité mensuelle d'hier à dans une semaine, et « New today » dès que le nouveau mois est
  arrivé (un jour de publication, l'application interroge de nouveau cette source environ toutes les
  heures). Le téléchargement quotidien donne aux étapes échouées un second essai en fin de passage,
  puis d'autres essais après deux heures.
  Son onglet **Daily download** (en anglais) suit le téléchargement quotidien pendant qu'il tourne :
  chaque partie, ce qui a échoué et pourquoi, les sources qui demandent une clé ou un fichier, et ce
  qu'il faut télécharger à la main.
- **Modèles et validation** : le registre des modèles, les résultats des tests, le **Bilan des
  signaux** (43 tests au dossier le 29 novembre 2026 : 13 réussis, 27 échoués et 3 avec trop peu de
  cas ; chacun avec son p et s'il tient encore une fois le nombre de tests pris en compte, et un tableau
  mois par mois des prévisions notées avant la sortie du chiffre puis notées après) et **Vos tests**.
  Le bilan note aussi deux choses qui ne sont pas des règles de l'application :
  - **Les prévisions du conseil lui-même** : chaque prévision de change que donne le rapport du conseil
    complet (section 3), avec un score de Brier face à la fréquence des cinq années précédentes une fois
    ses 91 jours passés.
  - **Les marchés de prédiction** : le téléchargement quotidien enregistre un prix par jour pour chaque
    contrat Polymarket ouvert de la liste des événements (384 contrats au premier passage sur
    l'ordinateur du responsable, le 29 novembre 2026). Quand un contrat est réglé, il est noté sur son
    prix d'au moins une semaine plus tôt, avec un score de Brier face à un 50 % fixe et un tableau des
    tranches de prix face à la part des événements qui se sont produits.

  Trois règles réussies ont été testées de nouveau le 29 novembre 2026 face à un rival plus exigeant
  que « après n'importe quelle période ». La règle des positions concentrées de la CFTC (v3, face aux
  semaines loin du milieu mais sans concentration) a réussi avec un gain de 9,3 points (p 0,0005), et
  l'agent Timing (v2, face aux semaines qui ont tourné dans le même sens sans concentration) avec
  25,5 points (p 0,00025). L'horloge du cycle (v2, face à un prévisionniste qui s'attend à ce que le
  dernier mouvement de taux se répète) a échoué, avec un gain de -0,6 point (p 0,62) : elle n'affiche
  donc plus Validé, car elle traduit la persistance des taux sans rien y ajouter.
- **Vos données** : chargez vos propres séries depuis un fichier CSV.
- **Chercher des données** : une recherche dans les catalogues gratuits (DBnomics, le FMI, la Banque
  mondiale et Eurostat), chaque résultat avec son fournisseur et un lien.
- **Réglages > Vos abonnements > Votre abonnement de données** : si vous payez déjà Macrobond,
  Trading Economics ou EODHD, activez-le, saisissez votre propre clé et associez les séries voulues
  (le code du service, le pays, ce que c'est). Elles apparaissent dans Historique et données avec l'étiquette
  « Votre abonnement » et ne quittent jamais votre ordinateur : les téléchargements, les sauvegardes
  et les copies partagées indiquent « Retenu ». Désactivé par défaut.
- **Réglages > Vos abonnements > Vos cours du courtier** : cours en direct des contrats que vous
  indiquez, depuis votre propre compte Interactive Brokers, via l’IBKR Client Portal Gateway que vous
  lancez et auquel vous vous connectez sur votre ordinateur. Désactivé par défaut ; affichés à l’écran
  uniquement et jamais enregistrés.
- **Mode examen** : désactive toutes les étapes d'IA pour un examen.
- **Exemples guidés** : cinq cas, d'une question à une note, et dessous **Études de cas de décisions
  passées** : la réforme des subventions aux carburants en Indonésie (2014-15), la loi de finances
  2024 du Kenya et le défaut de paiement du Ghana suivi de son programme avec le FMI (2022-23).
  Chaque cas raconte ce qui s'est passé, puis donne les chiffres de l'époque, chacun cité mot pour
  mot d'un document du FMI, de la Banque mondiale ou du gouvernement, avec sa page et un lien.
  **Ouvrir Ghana sur cet écran** (et de même pour les deux autres) ouvre les chiffres d'aujourd'hui
  du même pays. **Télécharger (.md)** enregistre le cas avec toutes les citations. Les citations
  restent en anglais, telles que publiées.
- **Ce que cela signifie pour vous** : votre propre taux d'inflation selon la répartition de vos
  dépenses entre les groupes de prix officiels, face au taux d'ensemble, et l'effet d'une variation des
  taux sur la mensualité de votre prêt. Ce que vous saisissez reste uniquement dans votre navigateur.
- **À propos et licences des données** : la version, une courte note sur la confidentialité
  ([PRIVACY.md](PRIVACY.md), en anglais), l'existence d'une version plus récente, avec les étapes de
  mise à jour, et **Qui est derrière** : qui fait l'application, qui la finance (personne pour
  l'instant), qu'elle est neutre, et comment une erreur est signalée et corrigée, avec des liens vers
  [NEUTRALITY.md](NEUTRALITY.md), [CORRECTIONS.md](CORRECTIONS.md) (le registre public de chaque
  erreur confirmée), [GOVERNANCE.md](../GOVERNANCE.md) et [ADVISORY_BOARD.md](ADVISORY_BOARD.md), en
  anglais. Quand il y en a une, le Menu affiche **Nouvelle version** à côté d'À propos.
- **Signaler un problème** : ouvre un nouveau ticket GitHub avec la version de l'application déjà
  remplie. Vous le lisez et l'envoyez vous-même. Si un écran ne peut pas s'afficher, sa note propose
  aussi **Copier les détails** et **Signaler ce problème**. Jusqu'à l'ouverture de la copie publique,
  les tickets vont sur github.com/smcarus/econquest ; pour en envoyer un, il vous faut un compte GitHub
  gratuit.
- **Raccourcis clavier** : appuyez sur **?** pour la liste. **/** va à la zone de question du conseil,
  **Cmd+K** (Ctrl+K sous Windows) cherche dans les outils, **Cmd+,** ouvre les réglages et **Échap**
  ferme une fenêtre. / et ? ne font rien pendant que vous écrivez dans une zone.
- **Quêtes** : grisé, « Pas encore disponible », tant que vous ne les activez pas dans **Réglages >
  Activer ou désactiver** ([section 12](#12-essayer-les-quêtes)).
- **Compte** : créez ici le premier compte administrateur quand vous partagez l'application ou animez
  une classe ; ensuite, tout le monde se connecte.

![Menu > Outils : outils regroupés par tâche, puis Configurer, avec Connexions de données et son nombre de sources](images/14-data-connections.png)

Pour vérifier quelles sources répondent :

1. Ouvrez **Menu > Outils**.
2. Descendez jusqu'à **Connexions de données** et appuyez sur **Afficher toutes les sources**, ou **Vérifier de
   nouveau** pour interroger toutes les sources maintenant. Chaque source s'affiche connectée (avec un
   chiffre renvoyé), à configurer, éteinte, ou avec la raison de l'échec.
3. La même vérification se lance dans un terminal avec `npm run check:data`.

### Laisser un autre programme utiliser EconQuest

Si vous utilisez un outil de portefeuille ou un autre programme qui doit lire les chiffres
d’EconQuest, vous pouvez lui donner accès sans partager votre mot de passe.

1. Ouvrez **Menu > Réglages > Jetons d’API**.
2. Donnez un nom au jeton (par exemple « Console de portefeuille ») et cochez seulement ce qu’il peut
   faire : lire les chiffres et les séries, lire les séances du conseil, poser des questions au chat du
   Conseil, recevoir les événements et définir des surveillances, envoyer des positions, définir les noms
   masqués ou lancer des scénarios sur un portefeuille.
3. Appuyez sur **Créer le jeton** et copiez-le tout de suite : il n’est affiché qu’une fois, et l’application n’en garde
   qu’une empreinte. Chaque usage est inscrit au journal d’audit ; **Révoquer** l’arrête aussitôt.
4. Les positions envoyées par l’autre programme apparaissent dans **Recherche > Mes positions**, marquées
   « Envoyée par » suivi du nom du jeton.
5. Un jeton autorisé à poser des questions au chat du Conseil reçoit la même réponse que vous
   obtiendriez dans le chat pour la même question : les mêmes agents, chiffres et contrôles. Chaque
   question utilise votre modèle d’IA et compte dans la même limite de requêtes d’IA que vos propres
   questions. Les noms masqués n’apparaissent jamais dans ses réponses, et seuls les chiffres dont les
   sources permettent le partage sont utilisés. Chaque question est inscrite au journal d’audit avec le
   nom du jeton.

Pour qu’un pays ou un titre n’apparaisse sur aucun écran, dans aucune réponse ni aucun événement,
ajoutez-le dans **Menu > Réglages > Noms masqués** (par code ISO du pays, ticker ou votre propre
identifiant). Les écrans n’indiquent alors que le nombre d’éléments masqués, et l’application garde une
empreinte de chaque nom, pas le nom lui-même.

Sur un serveur partagé par plusieurs personnes, un administrateur peut les laisser se connecter avec un
compte qu’elles ont déjà chez Google, Microsoft, Okta, Keycloak ou un autre fournisseur OpenID Connect ;
la page de connexion affiche alors **Se connecter avec** et le nom du fournisseur
([SECURITY.md](./SECURITY.md), en anglais). Ce dont un programmeur a besoin pour se connecter se trouve
dans [DATA_API.md](./DATA_API.md) et [DEPLOYMENT.md](./DEPLOYMENT.md) (en anglais).

## 10. Changer la langue et le niveau d'aide

![Page Recherche en français](images/17-research-fr.png)

1. Appuyez sur le bouton de **langue** de l'en-tête. Chaque appui passe à la suivante : English, Español,
   Français, Português. Le choix est gardé dans ce navigateur.
2. Appuyez sur le bouton d'**aide** à côté. Il ouvre les quatre niveaux, chacun avec une ligne sur ce
   qu'il explique ; appuyez sur l'un d'eux pour le choisir :
   - **Aide essentielle** (par défaut) : comment lire chaque graphique, ce que cela signifie dans la vie
     réelle et *Qu'est-ce que c'est ?* sur les principaux chiffres ;
   - **Aide complète** : *Qu'est-ce que c'est ?* sur chaque chiffre et terme, et pourquoi chaque chiffre
     absent manque ;
   - **Aide désactivée** : chiffres, sources et observations seulement, sans intervalles de prévision ;
   - **Expert** : chiffres, sources et intervalles de prévision, sans explications en langage courant.

Les chiffres et les noms de sources et de séries restent tels que la source les écrit. Certaines phrases
que l'application écrit sur un pays sont encore en anglais, comme le montre la capture ; le Chat du
conseil et le conseil répondent dans la langue choisie ; leurs agents comprennent encore mieux les questions en anglais.

**Clavier, lecteur d'écran et réduction des animations.** Chaque page s'utilise avec le clavier
seul : Tab passe d'une commande à la suivante, et celle qui a le focus est entourée d'un cadre. Quand
le réglage « réduire les animations » de l'ordinateur est activé, les indicateurs qui tournent et les
transitions s'arrêtent. Ce qui a été vérifié, et ce qui ne fonctionne pas encore, est dans
[ACCESSIBILITY.md](./ACCESSIBILITY.md) (en anglais).

## 11. L'utiliser sur un téléphone

<img src="images/19-phone.png" alt="Page Recherche sur un écran de téléphone" width="300">

L'application fonctionne à la largeur d'un téléphone dans le navigateur. Les panneaux s'empilent sur une
colonne et l'en-tête garde les boutons des pages, avec des boutons-icônes pour le Chat du conseil, l'aide,
la langue, le clair et sombre, et le Menu. Pour l'ouvrir depuis un téléphone sur le même réseau domestique,
l'ordinateur qui fait tourner EconQuest doit l'autoriser (`HOST="0.0.0.0"` et `ALLOWED_HOSTS` dans `.env` ;
voir [HOME_SERVER.md](./HOME_SERVER.md), et activez d'abord la connexion par compte).

## 12. Essayer les Quêtes

![Fenêtre des Quêtes : onglets Quêtes, Rejeux, Mes réponses, Tableau de la classe, Résultats, Classement, Positions, Santé, Maintenance, Classes et Remettre, avec le Pack de départ choisi (capture en anglais)](images/18-quests.png)

Les Quêtes sont des questions ouvertes sur les économies, auxquelles vous répondez et que vous
vérifiez avec des chiffres réels, par exemple « Le taux directeur du Brésil sera-t-il plus bas le
31 mars ? ». Elles sont désactivées pour tous tant que la liste de lancement de [QUESTS.md](./QUESTS.md)
n'est pas terminée, mais vous pouvez les activer sur votre propre copie quand vous voulez :

1. Ouvrez **Menu > Réglages > Activer ou désactiver** et choisissez *Activé* pour les quêtes. Le
   changement est immédiat, sans redémarrage. (L'ancienne méthode fonctionne toujours : ajoutez
   `QUESTS_ENABLED=on` au fichier `.env` de votre dossier EconQuest et redémarrez.) Seul l'ordinateur
   qui fait tourner l'application, ou un administrateur quand la connexion est activée, peut le changer.

   ![Réglages > Activer ou désactiver : Activé, Désactivé ou Suivre .env pour les quêtes et pour les classes (capture en anglais)](images/23-settings-quests.png)

2. Ouvrez **Menu > Quêtes**. La fenêtre est en français, en anglais, en espagnol et en portugais,
   comme le reste de l'application. Chaque ligne montre la question, son type (Prévision, Débat,
   Réplication ou Signal), son niveau (initiation, intermédiaire ou avancé) et la date attendue de son
   résultat. Filtrez par type, niveau, date ou pack.
3. Vous débutez ? Choisissez le **Pack de départ** sous *Pack* : 25 problèmes classés par thème, d'un
   court tutoriel sur le pétrole Brent à l'inflation, la dette, les monnaies, l'emploi, le commerce et
   les pays à faible revenu. Les lignes marquées *Entraînement possible* se font tout de suite sur des
   chiffres passés.
4. Ouvrez une Quête pour lire sa règle en mots, le dernier chiffre de chaque série sur laquelle elle
   sera réglée (ou « Manquant » avec la raison) et ce qu'elle ne peut pas vous dire.
5. Répondez de l'une de trois façons :
   - **S'entraîner sur le passé** vous donne une période passée de même durée, réponse cachée, et vous
     note tout de suite. Rien n'est enregistré.
   - **Enregistrer en privé** garde votre prévision sur cet ordinateur seulement, scellée par une
     empreinte pour qu'elle ne puisse plus être changée. **Mes réponses** l'affiche, avec son score une
     fois le résultat connu.
   - **Participer en public** prépare une réponse pour le dépôt public. Il faut un compte GitHub
     gratuit, et elle comptera quand les Quêtes seront publiques.
6. Les **Rejeux** sont des questions sur le passé, en packs de quatre semaines. Appuyez sur *Essayer*,
   répondez et voyez tout de suite ce qui s'est passé et comment vous vous situez face à l'hypothèse la
   plus simple.
7. **Résultats** liste chaque résultat enregistré et vérifie que le registre n'a pas été modifié. La
   même vue se trouve à côté du bilan des résultats dans **Menu > Modèles et validation**.
   **Classement**, **Positions** et **Santé** montrent les statistiques des participants, les questions
   facultatives de positionnement économique et si le système des Quêtes fonctionne.

Les Quêtes viennent aussi à vous : la page d'un pays et chaque réponse du chat du Conseil montrent
jusqu'à trois *Quêtes sur ce pays*, et un lien ouvre cette Quête.

**Reproduire une étude publiée.** La Quête de réplication *Reproduisez l'estimation de réaction
budgétaire de Bohn pour le Brésil* vous demande de refaire, avec votre propre programme, l'estimation
de l'application sur la façon dont le budget du Brésil réagit à sa dette (Bohn, 1998). La page de la Quête renvoie au téléchargement des données, à un guide en quatre langues et à des
programmes de départ pour R, Python et Stata dans `quests/replications/bohn/`. Les programmes ne font
que charger les données ; le calcul vous revient.

**Animer une classe.** Un enseignant peut utiliser les Quêtes avec une classe sur un seul ordinateur
que les élèves ouvrent dans leur navigateur. Les classes demandent des comptes, pour que chacun ait
son propre rôle :

1. Sur l'ordinateur qui fait tourner l'application, ouvrez **Menu > Compte** et créez le premier compte
   administrateur. Le mot de passe doit compter au moins 12 caractères (une courte phrase est le plus
   facile à retenir) et ne peut pas contenir le nom d'utilisateur. Ensuite, tout le monde se connecte.
2. Dans **Menu > Réglages > Activer ou désactiver**, choisissez *Activé* pour les classes.
3. Dans **Menu > Quêtes > Classes**, donnez à la classe un nom, un fuseau horaire et les dates du
   trimestre, puis appuyez sur *Créer la classe*. La carte de la classe montre un code pour la
   rejoindre ; collez une liste de pseudonymes sous *Créer des comptes étudiants* pour créer tous leurs
   comptes d'un coup.

`npm run class:setup` fait les étapes 1 et 2 en une seule commande et ouvre l'application au réseau de
l'établissement. Le trimestre entier, de la pose de Quêtes avec une heure de remise aux commentaires,
au tableau de la classe et au carnet de notes, est dans le [guide de l'enseignant](./TEACHING.fr.md).
La page Fonctions et détails explique [comment fonctionne le jeu](./FEATURES.fr.md#quêtes--des-solutions-économiques-à-plusieurs).
