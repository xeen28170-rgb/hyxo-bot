# Changelog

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
