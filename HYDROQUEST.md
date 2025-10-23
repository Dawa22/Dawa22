# HydroQuest - Tracker d'Hydratation Gamifié

Application web interactive pour suivre votre consommation d'eau quotidienne avec des fonctionnalités de gamification et des rappels intelligents basés sur la météo et votre activité physique.

## Fonctionnalités Principales

### Tracker d'Hydratation
- Visualisation en temps réel avec une bouteille animée
- Objectif quotidien ajustable
- Boutons d'ajout rapide (100ml, 250ml, 500ml, 750ml)
- Saisie personnalisée pour des quantités spécifiques
- Affichage du pourcentage de progression

### Système de Gamification

#### Points et Niveaux
- Gagnez des points XP pour chaque consommation d'eau
- Système de niveaux progressifs
- Barre de progression XP avec animations

#### Badges à Débloquer
- **Première Goutte** (50 XP) - Boire votre premier verre
- **Mi-Journée** (100 XP) - Atteindre 50% de l'objectif
- **Héros du Jour** (200 XP) - Atteindre 100% de l'objectif
- **Guerrier de la Semaine** (500 XP) - 7 jours consécutifs
- **Maître de l'Hydratation** (2000 XP) - 30 jours consécutifs
- **Guerrier Météo** (150 XP) - S'adapter à toutes les météos

#### Système de Streak
- Compteur de jours consécutifs
- Maintien de la motivation à long terme

### Intégration Météo Intelligente

- Récupération automatique de la météo locale via géolocalisation
- Utilisation de l'API Open-Meteo (gratuite, sans clé requise)
- Affichage de la température et des conditions météorologiques
- Ajustement automatique de l'objectif d'hydratation selon la température :
  - Températures > 30°C : +40% d'eau
  - Températures > 25°C : +30% d'eau
  - Températures > 20°C : +10% d'eau
  - Températures < 10°C : +5% d'eau
- Conseils personnalisés selon les conditions météo

### Suivi d'Activité Physique

Trois niveaux d'intensité :
- **Légère** : +20% d'objectif (marche, activités quotidiennes)
- **Modérée** : +50% d'objectif (vélo, jogging)
- **Intense** : +100% d'objectif (sport intensif, musculation)

L'objectif est ajusté automatiquement en combinant l'activité et la météo.

### Rappels Intelligents

- Activation/désactivation des notifications
- Intervalles configurables (30min, 1h, 1h30, 2h)
- Ajustement automatique selon la météo (plus fréquent quand il fait chaud)
- Ajustement selon l'activité physique (plus fréquent pendant l'exercice)
- Notifications navigateur (si autorisées)
- Compte à rebours jusqu'au prochain rappel

### Historique et Statistiques

#### Trois vues temporelles
- **Aujourd'hui** : Progression heure par heure
- **Cette Semaine** : Vue sur 7 jours
- **Ce Mois** : Vue sur 4 semaines

#### Statistiques
- Moyenne journalière
- Nombre d'objectifs atteints
- Taux de réussite en pourcentage
- Graphiques interactifs avec barres animées

### Animations et Effets Visuels

- Effet de vague animé dans la bouteille
- Confettis lors des réussites importantes
- Animations de déblocage de badges
- Notifications toast élégantes
- Transitions fluides partout dans l'interface

### Sauvegarde Automatique

- Sauvegarde locale dans le navigateur (localStorage)
- Persistance des données entre les sessions
- Reset automatique quotidien à minuit
- Conservation du streak et de l'historique

## Technologies Utilisées

- **HTML5** - Structure sémantique
- **CSS3** - Design moderne avec animations
  - Variables CSS pour la cohérence des couleurs
  - Grille CSS et Flexbox pour la mise en page
  - Animations et transitions fluides
  - Design responsive (mobile-friendly)
- **JavaScript Vanilla** - Logique applicative
  - Aucune dépendance externe
  - API Geolocation
  - API Notifications
  - LocalStorage pour la persistance
  - Canvas pour les animations confetti

## Installation et Utilisation

### Méthode Rapide

1. Téléchargez les fichiers :
   - `index.html`
   - `styles.css`
   - `script.js`

2. Ouvrez `index.html` dans votre navigateur web

3. Autorisez la géolocalisation et les notifications pour une expérience complète

### Hébergement Web

Vous pouvez héberger l'application sur n'importe quel service d'hébergement statique :

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages

Il suffit de déployer les trois fichiers.

## Guide d'Utilisation

### Premier Lancement

1. **Autorisations** : Acceptez la géolocalisation et les notifications
2. **Objectif** : L'objectif de base est de 2000ml, il s'ajuste automatiquement selon la météo et votre activité
3. **Profil** : Vous commencez au niveau 1 avec 0 points

### Ajouter de l'Eau

- Utilisez les boutons rapides pour les quantités courantes
- Ou entrez une quantité personnalisée
- Vous gagnez 1 XP pour chaque 10ml bu

### Définir votre Activité

1. Cliquez sur le niveau d'intensité de votre activité
2. L'objectif s'ajuste automatiquement
3. Les rappels deviennent plus fréquents si l'activité est intense

### Activer les Rappels

1. Activez le switch "Activer les rappels"
2. Choisissez l'intervalle souhaité
3. Les options "Adapter selon la météo" et "Adapter selon l'activité" affinent automatiquement la fréquence

### Débloquer des Badges

Les badges se débloquent automatiquement quand vous remplissez leurs conditions. Vous recevez une notification et des points XP bonus !

### Consulter l'Historique

- Naviguez entre les onglets Aujourd'hui / Cette Semaine / Ce Mois
- Visualisez votre progression avec des graphiques
- Consultez vos statistiques de performance

## Structure du Code

### HTML (`index.html`)
- Structure sémantique avec sections organisées
- Intégration Font Awesome pour les icônes
- Canvas pour les animations confetti

### CSS (`styles.css`)
- Variables CSS pour faciliter la personnalisation
- Design responsive avec media queries
- Animations keyframes pour les effets visuels
- Dégradés et ombres pour un design moderne

### JavaScript (`script.js`)

#### État de l'Application
```javascript
state = {
    currentAmount, goalAmount, level, xp,
    totalPoints, streak, currentActivity,
    weather, unlockedBadges, history,
    remindersEnabled, reminderInterval
}
```

#### Fonctions Principales
- `addWater()` - Ajoute de l'eau et met à jour l'UI
- `addXP()` - Gère les points et les niveaux
- `checkBadges()` - Vérifie et débloque les badges
- `setActivity()` - Définit l'activité physique
- `fetchWeather()` - Récupère les données météo
- `scheduleNextReminder()` - Programme les rappels
- `celebrate()` - Déclenche les animations de célébration
- `saveState()` / `loadState()` - Gestion de la persistance

## Personnalisation

### Modifier les Couleurs

Dans `styles.css`, ajustez les variables CSS :

```css
:root {
    --primary-color: #00b4d8;
    --secondary-color: #0077b6;
    --accent-color: #48cae4;
    --success-color: #06d6a0;
    --warning-color: #ffd166;
    --danger-color: #ef476f;
}
```

### Modifier l'Objectif de Base

Dans `script.js`, changez :

```javascript
const state = {
    baseGoal: 2000, // Modifier cette valeur
    // ...
}
```

### Ajouter des Badges

Dans `script.js`, ajoutez dans l'objet `badges` :

```javascript
'mon-badge': {
    name: 'Mon Badge',
    description: 'Description du badge',
    condition: (state) => /* votre condition */,
    xp: 100
}
```

N'oubliez pas d'ajouter le badge dans le HTML également.

## API Météo

L'application utilise **Open-Meteo**, une API météo gratuite et open-source qui ne nécessite pas de clé d'API.

- **Documentation** : https://open-meteo.com/
- **Endpoint utilisé** : Current Weather API
- **Données récupérées** : Température, code météo

### Gestion de la Géolocalisation

1. L'application demande l'autorisation de géolocalisation
2. Si autorisée : récupère la météo de votre position
3. Si refusée : utilise Paris comme position par défaut
4. En cas d'erreur : affiche des valeurs par défaut (20°C, ciel dégagé)

## Compatibilité Navigateurs

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Fonctionnalités Requises

- LocalStorage
- Geolocation API
- Notifications API
- Fetch API
- Canvas API
- ES6+ JavaScript

## Données Stockées Localement

L'application stocke dans le localStorage :

```javascript
{
    currentAmount: number,
    goalAmount: number,
    level: number,
    xp: number,
    totalPoints: number,
    streak: number,
    currentActivity: string,
    weather: object,
    unlockedBadges: array,
    history: array,
    remindersEnabled: boolean,
    reminderInterval: number,
    lastSave: timestamp,
    date: string
}
```

**Taille approximative** : < 10 KB

## Fonctionnalités Futures (Idées)

- [ ] Graphiques plus détaillés avec Chart.js
- [ ] Exportation des données en CSV/JSON
- [ ] Objectifs personnalisables selon le poids/âge
- [ ] Intégration avec des trackers fitness (Fitbit, Apple Health)
- [ ] Mode sombre/clair
- [ ] Personnalisation de l'avatar
- [ ] Défis communautaires
- [ ] Rappels par heure de la journée (matin, midi, soir)
- [ ] Widget météo plus détaillé
- [ ] Historique sur plusieurs mois
- [ ] Statistiques avancées

## Contribution

Pour contribuer au projet :

1. Forkez le repository
2. Créez une branche (`git checkout -b feature/amelioration`)
3. Committez vos changements (`git commit -m 'Ajout fonctionnalité'`)
4. Pushez vers la branche (`git push origin feature/amelioration`)
5. Ouvrez une Pull Request

## Licence

Ce projet est libre d'utilisation pour un usage personnel ou éducatif.

## Crédits

- **Font Awesome** : Icônes
- **Open-Meteo** : API météo gratuite
- **Design** : Interface moderne et gamifiée

## Support

Pour toute question ou suggestion :
- Ouvrez une issue sur GitHub
- Consultez la documentation

---

Restez hydraté et atteignez vos objectifs avec HydroQuest !
