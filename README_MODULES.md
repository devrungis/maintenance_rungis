# Structure Modulaire - Application de Maintenance

## 📁 Structure des Fichiers

```
maintenance/
├── index.html              # Page principale (layout commun)
├── script.js              # Code JavaScript commun
├── styles.css            # Styles CSS communs
├── pages/                # Fichiers HTML de chaque page
│   ├── dashboard.html
│   ├── machines.html
│   ├── categories.html
│   ├── alerts.html
│   ├── repairs.html
│   ├── reports.html
│   ├── calendar.html
│   ├── inventory.html
│   ├── tickets.html
│   ├── users.html
│   └── enterprises.html
├── css/
│   └── pages/            # Styles spécifiques à chaque page
│       ├── dashboard.css
│       ├── machines.css
│       ├── categories.css
│       ├── alerts.css
│       ├── repairs.css
│       ├── reports.css
│       ├── calendar.css
│       ├── inventory.css
│       ├── tickets.css
│       ├── users.css
│       └── enterprises.css
└── js/
    ├── page-loader.js    # Système de chargement dynamique
    └── pages/            # JavaScript spécifique à chaque page
        ├── dashboard.js
        ├── machines.js
        ├── categories.js
        ├── alerts.js
        ├── repairs.js
        ├── reports.js
        ├── calendar.js
        ├── inventory.js
        ├── tickets.js
        ├── users.js
        └── enterprises.js
```

## 🎯 Comment ça fonctionne

### Chargement Automatique
- Chaque page est chargée dynamiquement depuis `pages/{pageName}.html`
- Le CSS spécifique est chargé depuis `css/pages/{pageName}.css`
- Le JS spécifique est chargé depuis `js/pages/{pageName}.js`

### Sans Modification du Code
- ✅ Tout le code HTML, CSS et JS existant reste identique
- ✅ La logique de navigation fonctionne comme avant
- ✅ Les modals et fonctions existantes continuent de fonctionner
- ✅ Seule la structure des fichiers a changé

## 📝 Utilisation

### Ajouter du code spécifique à une page

**Pour le HTML :** Éditez `pages/{pageName}.html`

**Pour le CSS :** Éditez `css/pages/{pageName}.css`

**Pour le JavaScript :** Éditez `js/pages/{pageName}.js`

### Code commun

**HTML commun :** Reste dans `index.html` (header, sidebar, modals)

**CSS commun :** Reste dans `styles.css`

**JS commun :** Reste dans `script.js`

## ⚙️ Système de Chargement

Le fichier `js/page-loader.js` gère automatiquement :
- Le chargement du HTML de chaque page
- L'injection du CSS spécifique
- L'injection du JavaScript spécifique
- L'appel des fonctions de rendu appropriées

Aucune modification nécessaire dans votre code existant !

