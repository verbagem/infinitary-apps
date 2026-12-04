---
source: bcd733c004f4e975
title: Abonnements et allocation
description: Comment ajouter vos abonnements d’IA, voir ce qui reste de l’allocation de votre forfait, et ce que fait votre équipage quand elle est épuisée.
---

Votre second et votre équipage travaillent avec les abonnements d’IA que vous avez déjà.
Vous les gérez dans les Réglages, sous **Intelligence**, dans la liste **Abonnements d’IA**.

## Ajouter un abonnement {#add-a-subscription}

1. Ouvrez les Réglages et choisissez **Intelligence**.
2. Au bas de **Abonnements d’IA**, sous **Ajouter un compte**, choisissez votre fournisseur : Codex, Grok, Claude, Kimi Code, Copilot, OpenCode Go, OpenRouter ou Amazon Bedrock.
3. Connectez-vous de la façon que demande le fournisseur.
   Certains ouvrent votre navigateur, d’autres affichent un code à saisir sur leur site, et d’autres demandent une clé que vous collez.
4. Une fois la connexion terminée, le nouveau compte apparaît dans la liste.

Vous pouvez ajouter plusieurs comptes du même fournisseur.
Son bouton indique alors par exemple **Ajouter un autre compte Codex**.

## Nommer vos comptes {#name-your-accounts}

Chaque compte a un libellé, pour distinguer un compte personnel d’un compte professionnel.
Quand la connexion ne nomme pas le compte, un champ s’ouvre pour que vous en tapiez un.
Pour le changer plus tard, ouvrez le menu du compte et choisissez **Renommer**.

Un compte Claude est différent.
Chacun se connecte avec la connexion de Claude Code dans votre navigateur, dans un dossier Claude Code à lui dans votre dossier de départ, à côté de celui de Claude Code, vous pouvez donc en ajouter plusieurs.
Sa ligne affiche la personne connectée et son forfait, et il n’a pas de **Renommer**.
Sa ligne indique aussi quelle connexion il utilise : une connexion pour Infinitary uniquement, ou la connexion Claude de votre terminal.
Les limites d’un abonnement supposent un usage ordinaire par une seule personne.
Chacun doit être votre propre abonnement Claude, et le même compte Claude ne peut pas être ajouté deux fois.
Un compte Claude ajouté avant cela continue d’utiliser la connexion Claude de votre Terminal jusqu’à ce qu’il se reconnecte ; une carte vous le demande, et la connexion de votre Terminal reste telle quelle.
Votre propre configuration de Claude Code, comme vos instructions, vos skills et vos plugins, vient toujours de votre dossier Claude Code.

Quand un compte Claude épuise son allocation, les tâches qui l’utilisent passent d’elles-mêmes, entre deux tours, au compte Claude du même type qui a le plus d’allocation, et chaque conversation continue là-bas.
Votre second fait de même, et Activité le signale à chaque fois ; rien ne revient en arrière quand le premier compte est réinitialisé.
Si seul un compte Claude de l’autre type a de l’allocation, le travail attend la réinitialisation, et votre second vous propose sur une carte de l’y déplacer.
Un poste professionnel, comme un forfait Claude Team ou Enterprise, et un forfait personnel restent séparés : votre équipage ne passe jamais de l’un à l’autre de lui-même.

## Plus d’un abonnement Claude {#more-than-one-claude-subscription}

Sur cet ordinateur, ajoutez un compte Claude pour chaque abonnement Claude que vous avez : chacun se connecte dans un dossier qui lui est propre, comme ci-dessus, pour que votre équipage puisse les utiliser côte à côte.

Un ordinateur qui exécute le travail pour vous garde ses comptes Claude de la même façon.
Sous cet ordinateur dans **Réglages → Intelligence**, appuyez sur **Claude** sous **Ajouter un compte**, ouvrez le lien, connectez-vous à Claude dans votre navigateur et collez dans la case le code que Claude affiche : il part une seule fois vers cet ordinateur.
Chaque compte garde sa connexion dans un dossier qui lui est propre sur cet ordinateur, si bien que la connexion Claude d’un terminal sur cet ordinateur reste telle quelle.
Pour y ajouter un autre abonnement Claude, appuyez sur **Ajouter un autre compte Claude** et connectez-vous de la même façon.
Le travail qui s’exécute sur cet ordinateur utilise ses propres comptes Claude : d’abord le compte réglé sur **Privilégier pour le travail de l’équipage**, puis celui qui a le plus d’allocation à dépenser.
Un poste professionnel et un forfait personnel restent aussi séparés sur cet ordinateur : le travail d’un projet démarre sur un compte du même côté que le reste du travail du projet.
Quand un compte de cet ordinateur épuise son allocation au milieu d’une tâche, les tâches qui l’utilisent passent d’elles-mêmes, entre deux tours, à un autre compte Claude du même type sur cet ordinateur à qui il reste de l’allocation, et le travail reste sur cet ordinateur.
Quand seul un compte de l’autre type sur cet ordinateur a de l’allocation, votre second vous propose sur une carte d’y déplacer le travail en attente.
Cela comprend le travail qui n’a pas encore démarré parce que son côté n’a plus d’allocation.
**Déconnecter** déconnecte le dossier de ce compte sur cet ordinateur.

Un compte Claude connecté sur cet ordinateur avant cela garde la connexion du terminal, avec **connexion Claude de** et le nom de cet ordinateur sous son nom.
Votre second vous demande une fois sur une carte de le connecter à nouveau : appuyez sur **Se connecter**, ouvrez le lien et collez le code, et le compte passe dans un dossier qui lui est propre sur cet ordinateur.
La carte nomme l’organisation sous laquelle le compte s’est connecté la dernière fois, et redemande si une connexion laisse le compte sur la connexion du terminal.
Voir [Un ordinateur qui exécute le travail](/fr/your-other-computers/#a-computer-that-runs-work).

Chaque compte Claude doit être votre propre abonnement.
Les conditions d’Anthropic n’autorisent pas le partage d’une connexion, et les limites de ses forfaits supposent un usage ordinaire et individuel.

## Votre forfait Google AI via Antigravity {#your-google-ai-plan-through-antigravity}

Si Antigravity de Google est installé sur votre ordinateur, **Ajouter un compte** propose aussi **Antigravity**, pour que vos équipiers travaillent avec les modèles Gemini de votre forfait Google AI.
Votre second peut aussi l’utiliser : choisissez un modèle Gemini sous **Modèle du second**.
Tant qu’il fonctionne avec Antigravity, votre second ne lit pas lui-même Gmail, Agenda ni d’autres contenus Google, car Antigravity garde sa propre copie de la conversation, que **Supprimer le contenu Google** n’atteint pas ; vos équipiers continuent de les lire.
Avant la connexion, Infinitary affiche ce que disent les conditions de Google : elles permettent à une autre app d’exécuter Antigravity sans modification, et si Google estime qu’un usage enfreint ses conditions, il peut suspendre votre accès à Antigravity, ce dont vous pouvez faire appel.
La connexion Google propre à Antigravity vous connecte, donc Infinitary ne voit jamais votre mot de passe ni vos jetons, et vous pouvez connecter un seul compte Antigravity.
Si Antigravity est déjà connecté sur votre ordinateur, **Se connecter avec Google** utilise cette connexion sans ouvrir la page de Google, et le compte affiche votre forfait, par exemple Antigravity Starter Quota.
Infinitary demande à Antigravity quels modèles Gemini votre forfait propose au démarrage, toutes les quelques heures et quand vous ouvrez **Intelligence** dans les Réglages, sans envoyer de message, donc un modèle que Google ajoute à votre forfait apparaît tout seul.
Pour utiliser un autre compte Google, choisissez **Se connecter avec un autre compte Google** dans le menu du compte ; cela change aussi le compte qu’utilise Antigravity dans votre terminal.
Son allocation est lue toutes les cinq minutes pendant que votre équipage ou votre second y travaille, et quand vous ouvrez **Intelligence**.

## Lire l’allocation de votre forfait {#read-your-plans-allowance}

<img class="picture-dark" src="/pictures/subscriptions-dark.webp" alt="Réglages, section Intelligence : deux comptes dans Abonnements d’IA, Codex et Claude, chacun avec une jauge de session et une jauge hebdomadaire, et une réinitialisation enregistrée sur le compte Codex, puis les boutons Ajouter un compte, la ligne Fichier de connexions et Modèle du second." width="1048" height="524" />
<img class="picture-light" src="/pictures/subscriptions-light.webp" alt="Réglages, section Intelligence : deux comptes dans Abonnements d’IA, Codex et Claude, chacun avec une jauge de session et une jauge hebdomadaire, et une réinitialisation enregistrée sur le compte Codex, puis les boutons Ajouter un compte, la ligne Fichier de connexions et Modèle du second." width="1048" height="524" />

Chaque compte affiche une petite jauge pour chaque allocation de son fournisseur, comme une session et une semaine.
Le nombre indique ce qui reste.
Laissez le pointeur sur une jauge pour voir quand elle se réinitialise.

- La barre devient orange quand vous êtes en avance sur l’horloge : vous dépensez plus vite qu’un rythme régulier qui durerait jusqu’à la réinitialisation.
- Le nombre devient orange sous la moitié, et rouge sous un cinquième.
- À côté des jauges, un mot résume le compte : **dans le rythme**, **épuisée dans** suivi d’une durée, ou **épuisée**.
- **il y a 3 h** signifie que la dernière lecture est ancienne, donc ses nombres sont estompés.
  Une lecture de Claude reste ancienne tant que Claude refuse la connexion enregistrée ou demande à Infinitary d’attendre, car Infinitary cesse alors de la lire.
  Elle est relue dès que la connexion change ou qu’un travail s’exécute sur ce compte, après l’attente de Claude, ou quand vous appuyez sur **Actualiser**.
  Tant que Claude refuse la connexion, Infinitary demande aussi à Claude Code de la renouveler toutes les 30 minutes, et relit dès que c’est fait.
- Un tiret signifie que cette allocation n’a pas été lue.
- Un compte Codex qui détient des [réinitialisations enregistrées](#saved-codex-resets) en indique le nombre sous ses jauges.

**Actualiser**, en haut de la liste, relit chaque allocation.
Infinitary ne lit pas d’allocation pour OpenRouter ni pour une API personnalisée, et la ligne le dit.
Amazon Bedrock est facturé à l’usage sur votre compte AWS ; sa ligne affiche l’estimation de ce mois-ci d’après le travail qu’Infinitary a enregistré.

## Amazon Bedrock via votre organisation {#amazon-bedrock-through-your-organization}

Quand vous ajoutez Amazon Bedrock, Infinitary demande où ses requêtes doivent aller : **Directement à AWS** ou **L’adresse de mon organisation**.
Saisissez l’adresse de votre organisation, et Infinitary affiche son hôte et le réseau où elle se trouve : cet ordinateur, le réseau de votre organisation ou l’internet public.
Appuyez sur **Envoyer les requêtes là-bas** pour l’approuver.
Les requêtes vont alors uniquement à cette adresse, seulement tant que son nom pointe vers ce réseau, et seulement si votre ordinateur fait confiance à son certificat.
Les requêtes Amazon Bedrock, y compris celles envoyées directement à AWS, ne passent plus par un proxy défini dans l'environnement de votre ordinateur.
Si l’adresse de votre organisation signe elle-même les requêtes, choisissez **Sans clé : l’adresse de mon organisation signe les requêtes** au lieu d’un profil ou d’une clé.
Quand Claude Code utilise déjà Amazon Bedrock sur votre ordinateur, la connexion commence avec son adresse, sa région et son profil déjà remplis, et indique d’où ils viennent.
La ligne du compte indique alors par quelle adresse ses requêtes sont **envoyées**.

## Choisir quel compte fait quoi {#choose-which-account-does-what}

Ouvrez le menu d’un compte, les trois points sur sa ligne, pour ces choix.
Ses réglages viennent en premier, chacun avec un interrupteur qui montre s’il est activé ; en choisir un l’active ou le désactive, et le menu reste ouvert.

- **Privilégier pour le travail de l’équipage** fait utiliser ce compte en premier par votre équipage.
  Un ✱ le signale.
- **En pause** arrête tout travail sur ce compte tant que son interrupteur est activé.
- **Déconnecter** retire le compte d’Infinitary.

Quand vous avez au moins deux comptes du fournisseur qu’utilise votre second, les Réglages vous laissent choisir celui sur lequel votre second répond.
Une étiquette **second** signale ce compte.

## Nouveaux modèles {#new-models}

Quand un fournisseur propose un nouveau modèle à l’un de vos comptes, il apparaît sous **Inutilisés** dans **Modèles**, et une ligne de votre fil vous le signale.
Infinitary vérifie les modèles de chaque compte au démarrage, environ toutes les quatre heures, peu après un changement de votre forfait, et quand vous ouvrez **Intelligence**.
Une vérification n’envoie aucun prompt, elle ne consomme donc rien de votre allocation.
Les connexions Amazon Bedrock et d’API personnalisée ne sont pas vérifiées ainsi.
Pour vérifier un compte tout de suite, ouvrez son menu **⋯** et choisissez **Rechercher de nouveaux modèles**.
Cela n’utilise pas l’allocation, et la ligne indique ensuite **Vérifié à l’instant** ou pourquoi la vérification n’a pas pu se faire.

## Quand une allocation est épuisée {#when-an-allowance-runs-out}

Votre équipage continue de lui-même.
Le nouveau travail va à un modèle qui a encore de l’allocation.
S’il n’en reste plus à ce niveau, le travail de l’équipage passe à un modèle moins puissant ou attend que l’allocation se réinitialise.

Quand le compte de votre second est lui-même épuisé, il passe d’abord à un autre compte du même fournisseur qui en a encore.
S’il n’y en a aucun, une carte indique **Votre second a épuisé son allocation**.
Vos mots attendent, et rien n’est perdu.
Sur la carte, vous pouvez choisir **Revérifier l’allocation**, faire passer votre second à un autre fournisseur, ou **Ouvrir les Réglages**.
Si la revérification ne trouve aucun changement, la carte propose aussi de réessayer votre fournisseur, par exemple **Try Claude again**, pour le cas où votre second l’atteint avec une autre connexion ; si l’allocation est toujours épuisée, il se met de nouveau en pause.

Certains fournisseurs peuvent continuer à répondre avec des crédits que vous avez configurés chez eux.
Pour un compte Claude ou Codex, le menu propose **Continuer avec les crédits**.
Votre équipage ne dépense alors des crédits qu’après toutes les allocations incluses.
Infinitary n’achète jamais de crédits et ne fixe pas leur limite ; c’est le site du fournisseur qui le fait.

### Réinitialisations enregistrées de Codex {#saved-codex-resets}

ChatGPT peut donner à un compte Codex des réinitialisations enregistrées.
Chacune renouvelle une allocation avant qu’elle ne se réinitialise d’elle-même.
La ligne du compte indique combien il en détient et où en utiliser une, comme « 1 réinitialisation enregistrée · à utiliser sur chatgpt.com ».

Tant que l’une d’elles peut être utilisée maintenant, le menu du compte propose **Utiliser une réinitialisation enregistrée**.
La carte qui indique qu’une allocation est épuisée le dit aussi, avec le même bouton et un lien vers la page d’utilisation sur chatgpt.com.
Infinitary fait alors utiliser par Codex, sur votre ordinateur, la réinitialisation qui expire en premier.
Il faut pour cela Codex 0.143 ou plus récent, et la première fois, Codex vous demande de vous connecter à ce compte ChatGPT.
Une réinitialisation utilisée ne peut pas être rendue.
Activité indique ce qui s’est passé, et combien il en reste.

Infinitary peut aussi les utiliser sans que vous cliquiez.
Activez **Utiliser les réinitialisations enregistrées d’office** dans le menu du compte, ou sur cette carte ; ce réglage est désactivé jusqu’à ce que vous l’activiez.
Infinitary en utilise alors une seulement quand du travail attend et qu’aucun compte n’a d’allocation, et seulement si attendre le renouvellement de l’allocation prendrait longtemps.
Les comptes qui ont encore de l’allocation passent toujours en premier.
Activité le signale chaque fois qu’il en utilise une.

## Se reconnecter {#sign-in-again}

Une connexion peut expirer.
Dans ce cas, la ligne du compte indique **à reconnecter** et affiche un bouton **Se connecter**.
Choisissez-le et connectez-vous comme la première fois.
Cela renouvelle le même compte, en gardant son libellé et ses choix.
Votre second vous le demande aussi sur une carte, qui nomme l’ordinateur quand le compte est sur un autre ordinateur qui exécute le travail.

## API personnalisée {#custom-api}

Si votre organisation fait tourner son propre serveur d’IA, choisissez **API personnalisée** sous **Ajouter un compte**.
Donnez-lui un nom, l’adresse du serveur, une clé si elle en demande une, et les modèles à utiliser.
**Récupérer depuis le serveur** liste les modèles du serveur : tapez dans **Filtrer les modèles** pour réduire la liste, appuyez sur un modèle pour l’ajouter ou appuyez de nouveau pour le retirer, ou appuyez sur **Ajouter les N affichés** pour ajouter chaque modèle de chat que la liste affiche.
**Enregistrer** vérifie chaque modèle avant que votre équipage puisse l’utiliser.
Vous choisissez ensuite sur le tableau **Modèles** si votre équipage utilise ces modèles.

### Le raisonnement sur votre propre serveur {#reasoning-on-your-own-server}

Si aucun **Profil de raisonnement** ne convient, laissez **Détecter lors de la vérification** sélectionné pour rechercher un réglage que le serveur respecte.
L’enregistrement ne garde un réglage qu’après avoir observé un changement dans le raisonnement et vérifié les niveaux proposés. Il peut envoyer jusqu’à quatre courtes requêtes de détection par modèle, que le serveur peut facturer.
S’il trouve un réglage, la ligne indique **Suit votre niveau de raisonnement** ou **Raisonnement actif à tous les niveaux** si le serveur n’a qu’un interrupteur.
Choisissez **Celui du modèle · rien n’est envoyé** pour ignorer la détection. Avec ce choix ou si rien n’est trouvé, Infinitary n’envoie aucun réglage.
Le tableau **Modèles** affiche alors son raisonnement comme **Celui du modèle** : le modèle raisonne, ou non, selon son serveur.
Si **Enregistrer** voit le modèle raisonner malgré tout, sa ligne affiche **Raisonne de lui-même**.

### Connexions depuis un fichier {#connections-from-a-file}

Si vous gardez déjà vos connexions dans un fichier au format `models.json` de Pi, Infinitary peut les lire depuis ce fichier.
Sur la ligne **Fichier de connexions** sous **Abonnements d’IA**, appuyez sur **Choisir un fichier** et sélectionnez le fichier.
Infinitary ne fait que lire le fichier : il ne le modifie jamais, et il n’utilise jamais une clé qui y est écrite.

Chaque connexion que définit le fichier apparaît avec les mentions **Depuis votre fichier** et **Pas encore approuvée**.
Appuyez sur **Approuver**, saisissez la clé propre à cet ordinateur et toute taille de modèle que le fichier omet, puis appuyez sur **Enregistrer**, qui vérifie chaque modèle.

Infinitary suit ensuite le fichier.
Un nouveau nom ou un nouveau prix s’applique aussitôt, et un changement de limite fait revérifier ce modèle.
Un changement d’adresse, de protocole ou d’en-tête met la connexion en pause jusqu’à ce que vous appuyiez sur **Approuver à nouveau**.
Une connexion qui disparaît du fichier est mise en pause, jamais supprimée.
**Arrêter la lecture** cesse de suivre le fichier, et les connexions que vous avez approuvées restent.

### Sur vos autres ordinateurs {#on-your-other-computers}

Quand un autre ordinateur exécute du travail pour vous, la ligne d’une connexion personnalisée propose **Utiliser**, qui nomme cet ordinateur.
Vous saisissez la clé propre à cet autre ordinateur, et il garde lui-même la clé ; cet ordinateur-ci n’en garde aucune copie.
Avec cette clé, il vérifie le premier modèle que cet ordinateur-ci a déjà vérifié, puis reprend les vérifications de cet ordinateur-ci pour les autres modèles que nomme sa propre liste de modèles ; il vérifie lui-même tout autre modèle.
Les changements apportés ensuite à la connexion la suivent là-bas.
Voir [Vos autres ordinateurs](/fr/your-other-computers/).

## Utilisation {#usage}

Réglages → **Utilisation** montre ce qu’ont utilisé votre second et votre équipage, dans tous les projets.
Elle s’ouvre en **$ estimés** ; sous **Afficher l’utilisation en**, vous pouvez passer à **Jetons**.
Choisissez une **Période** et le type de **Travail** à compter.
Les dollars estimés donnent une idée de la valeur, ce n’est pas une facture.

**Coût par tâche** montre sur un graphique ce que coûte une tâche terminée, revues comprises.
Chaque point est la médiane des tâches terminées dans les sept jours qui le précèdent, et la bande contient leur moitié centrale.
Une ligne qui monte signifie que les tâches demandent plus de travail qu’avant.
**Projets** et **Types** le restreignent au travail que vous voulez comparer.

**Tâches récentes** liste ce qu’a utilisé chaque tâche.

Sous **Intelligence**, **Demander avant qu’une tâche dépense plus de** fixe un montant.
Une tâche qui le dépasse s’arrête à un point sûr et vous demande sur une carte avant de dépenser davantage.

## Longues conversations {#long-conversations}

Quand une conversation s’allonge, votre second et votre équipage la résument et continuent à partir du résumé, pour que chaque message coûte moins et tienne encore dans le modèle.
Sous **Intelligence**, **Résumer les longues conversations à** fixe le moment où cela se produit.

- **Automatique** résume à 300 000 jetons, ou plus tôt quand un modèle facture davantage au-delà d’un seuil plus bas.
- **150 000 jetons**, **200 000 jetons**, **300 000 jetons** ou **500 000 jetons** résume à ce nombre, ou à la limite propre du modèle si elle est plus petite.
- **La limite de chaque modèle** ne résume que près de la limite propre de chaque modèle, qui peut atteindre un million de jetons.

Un nombre plus bas coûte moins ; un nombre plus haut garde une plus grande part de la conversation en entier.
Quand le nombre choisi laisse un modèle dépasser un seuil où ses requêtes coûtent plus cher, la ligne nomme ce modèle et ce seuil.
Une conversation déjà ouverte suit un changement à son message suivant, sur vos autres ordinateurs aussi ; une conversation avec Claude le suit à son prochain démarrage.
