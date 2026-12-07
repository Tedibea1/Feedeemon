# Feedeemon

RPG solo d'exploration 3D et de collection de Feedees, dérivé de BELIMON. Développement indépendant : le dépôt BELIMON reste intact.

## Décisions validées

- Une illustration permanente par Feedee ; aucune évolution de corpulence ni rang E à S.
- Progression à partir du niveau 1, sans plafond de jeu prédéfini. Les statistiques sont multipliées par le coefficient `0.60 + 0.20 * (niveau - 1)`, soit `(niveau + 2) / 5`.
- Six classes : Assassin, Guerrier, Tank, Mage, Sorcière, Soigneuse. Les Feedees d'une même classe au même niveau partagent leurs statistiques ; leur spécial les distingue. Aucun système élémentaire.
- Réutiliser les combats, la collection, la boutique, l'hôpital et l'audio de BELIMON autant que possible.
- Capture par orbes ; les PV faibles augmentent les chances. Détails des orbes à définir.
- FeedeeDex et menu latéral ; accès à la boutique et à l'hôpital dans leurs bâtiments.
- Exploration : reprendre le prototype validé V0.3.1 (maison, village, laboratoire, transitions, choix de départ, respiration).

## État

Initialisation du dépôt, pas encore une version jouable. La V1 de référence est l'archive originale de BELIMON fournie par le créateur. Les composants seront adaptés progressivement et testés avant fusion avec l'exploration. Les illustrations et les paramètres des captures ne sont pas finalisés. La courbe de niveau est définie dans `src/class-profiles.mjs`.
