# Changelog

## Rappel de bump Disboard

- `+bump <on/off> [#salon] [@rôle]` : détecte les bumps réussis et prévient 2 h après, quand le suivant est possible.

## Plus de mini-jeux et bot insolent

- `+jeux` : 13 nouveaux mini-jeux (22 au total) : pays, mot à l'envers, voyelles disparues, code secret, intrus, vrai ou faux, chiffres romains, nombres à ranger, conversion, contraire, devinette, proverbe et bébé animal.
- Le bot a du caractère : une pique au hasard sous ses réponses aux commandes et à la fin des mini-jeux. Phrases et interrupteur (`ENABLED`) dans `src/config/insultes.js`.
- Piques composées au hasard et tirées sans remise, et répartie quand un membre insulte le bot (mention, réponse ou « Hyxo »).

## GIF de bienvenue

- `+welcomegif <lien ou GIF joint> | on | off | test`, et un bouton dans `+join-settings`.

## Salons, rôles, embeds, jeux, tickets, giveaways, logs, invitations et gestion du bot

- 173 nouvelles commandes et une catégorie Amusant dans l'aide.
- Rôles : rôles protégés, limités, par réaction, menu de rôles, rôle pour le tag du serveur, sauvegarde des rôles d'un membre.
- Modmail complet : un message privé au bot ouvre un salon pour le staff, qui répond depuis ce salon.
- Tickets : convocations, réouverture, fermeture automatique, messages importants, raison de fermeture.
- Suivi des invitations, conditions et blacklist de giveaway, bingo, embeds et containers enregistrés.
- Paliers de permissions (`+setperm <1-9|gs|gp|ga> <@rôle>`), restrictions par membre, buyers.
- Logs d'emojis, d'invitations, de réactions et de commandes utilisées.
- Corrections : statut et activité du bot remplacés après 30 secondes, `+theme` en erreur, `+piconly off` supprimé dans son propre salon.


## Antiraid, modération, vocal et informations

- 14 nouvelles protections : admin, emojis, stickers, sons, timeouts, rétrogradations, actions rapides, déconnexions et déplacements vocaux, invitations, fils, transfert de propriété.
- Réglage direct de chaque protection : `+antiban on|off|max|limit|window|sanction`, et `+bypass` par protection.
- 84 nouvelles commandes (informations, modération, vocal, gestion) et une catégorie Vocal dans l'aide.
- Corrections : sanctions supprimées encore affichées, suggestions et formulaires impossibles à configurer, `+unmute` en mode timeout, limite d'ancienneté des comptes inactive sans autre protection, listes trop longues refusées par Discord.
- Tests automatiques (`npm test`).

## Protect security cleanup

- Suppression des références à l'ancien panneau web.
- Fusion de la configuration sécurité dans `+secur`.
- Ajout d'une console Discord avec embeds, boutons, menus de sélection, whitelist, owners bot, sanctions et logs.
- Renforcement de l'antiraid: seuls le bot, les owners bot et la whitelist bypassent les sanctions.
- Ajout de protections de secours sur créations/modifications/suppressions de salons et rôles.
- Déduplication des audit logs et logs sécurité détaillés.
- Correction des logs boost pour produire un log par boost réel.
