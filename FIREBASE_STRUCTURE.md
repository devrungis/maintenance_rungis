# 🗄️ Structure Firebase - Application de Maintenance

## 📊 Structure Complète (Version Optimisée)

```
utilisateurs/
  └── {userId}/
      ├── nom: string
      ├── email: string
      ├── nomUtilisateur: string
      ├── motDePasse: string (hashé)
      ├── role: string (administrateur, responsable, technicien, utilisateur)
      ├── statut: string (actif, inactif)
      ├── telephone: string
      ├── departement: string
      ├── specialite: string (si technicien) - optionnel
      ├── niveau: string (si technicien) - optionnel
      ├── disponibilite: string (si technicien) - optionnel
      ├── dateCreation: timestamp
      │
      ├── horairesTravail: object          // Simplifié en un seul objet
      │   └── { lundi: {debut, fin, actif}, mardi: {...}, ... }
      │
      ├── planning/                        // Événements exceptionnels (congés, absences)
      │   └── {planningId}/
      │       ├── date: string
      │       ├── type: string (vacation, sick, training, meeting, autre)
      │       ├── heureDebut: string (optionnel)
      │       ├── heureFin: string (optionnel)
      │       ├── journeeComplete: boolean
      │       ├── description: string
      │       ├── machineId: string (optionnel)  // Si lié à une intervention spécifique
      │       └── dateCreation: timestamp
      │
      └── entreprises/
          └── {entrepriseId}/
              ├── nom: string
              ├── adresse: string
              ├── ville: string
              ├── codePostal: string
              ├── telephone: string
              ├── email: string
              ├── dateCreation: timestamp
              │
              ├── machines/
              │   └── {machineId}/
              │       ├── nom: string
              │       ├── emplacement: string
              │       ├── numeroSerie: string
              │       ├── categorieId: string
              │       ├── sousCategorieId: string
              │       ├── statut: string (en_fonction, en_panne, maintenance, arrete)
              │       ├── images: array                  // Tableau d'URLs des images de la machine
              │       ├── champsPersonnalises: object
              │       ├── derniereMaintenance: timestamp (optionnel)
              │       ├── prochaineMaintenance: timestamp (optionnel)
              │       ├── dateCreation: timestamp
              │       └── stock: object (optionnel)       // ⚡ STOCK SPÉCIFIQUE À CETTE MACHINE
              │           └── {
              │               "SKF-6205": {
              │                   nom: "Roulement SKF 6205",
              │                   numeroPiece: "SKF-6205",
              │                   quantite: number,
              │                   stockMinimum: number,
              │                   fournisseur: string (optionnel),
              │                   emplacement: string (optionnel),  // Où est stocké physiquement
              │                   dateDerniereUtilisation: timestamp (optionnel)
              │               },
              │               "Joint-123": { ... },
              │               ...
              │           }
              │
              ├── categories/
              │   └── {categorieId}/
              │       ├── nom: string
              │       ├── description: string (optionnel)
              │       ├── dateCreation: timestamp
              │       └── sousCategories: object  // Simplifié : objet au lieu de sous-collection
              │           └── {sousCategorieId}: { nom, description, dateCreation }
              │
              ├── interventions/              // ⚡ FUSION : Réparations + Maintenances + Tickets
              │   └── {interventionId}/
              │       ├── machineId: string        // Référence vers la machine (optionnel pour tickets généraux)
              │       ├── type: string             // 🔑 Type d'intervention (voir valeurs ci-dessous)
              │       ├── titre: string
              │       ├── description: string
              │       ├── statut: string (en_attente, en_cours, terminee, annulee)
              │       ├── priorite: string (faible, moyenne, haute, urgente)
              │       ├── categorie: string (optionnel) // Pour tickets : maintenance, repair, inspection, upgrade, other
              │       ├── technicienId: string      // Technicien assigné (optionnel si pas encore assigné)
              │       ├── dateDebut: timestamp      // Date de début effective
              │       ├── dateFin: timestamp (optionnel) // Date de fin effective
              │       ├── datePlanifiee: timestamp  // Date planifiée (pour maintenances préventives)
              │       ├── dureeEstimee: number      // Durée estimée en heures
              │       ├── dureeReelle: number (optionnel) // Durée réelle en heures
              │       ├── frequence: string (optionnel)   // Pour maintenances récurrentes : mensuelle, trimestrielle, annuelle, personnalise
              │       ├── prochaineOccurrence: timestamp (optionnel) // Pour maintenances récurrentes
              │       └── dateCreation: timestamp
              │
              └── stock/ (OPTIONNEL - Utilisez SI vous avez un entrepôt commun avec pièces partagées)
                  └── {stockId}/
                      ├── nom: string
                      ├── numeroPiece: string
                      ├── categorie: string (electrique, mecanique, hydraulique, pneumatique, consommable)
                      ├── quantite: number
                      ├── stockMinimum: number
                      ├── fournisseur: string (optionnel)
                      ├── emplacement: string            // Emplacement physique dans l'entrepôt
                      ├── machinesCompatibles: array     // IDs des machines qui peuvent utiliser cette pièce
                      ├── dateCreation: timestamp
                      └── dateDerniereUtilisation: timestamp (optionnel)
```

---

## 🔑 Types d'Interventions (Champ `type`)

Le champ `type` dans `interventions/` peut avoir les valeurs suivantes :

- **`reparation`** : Réparation corrective après une panne
- **`maintenance_preventive`** : Maintenance préventive planifiée
- **`maintenance_corrective`** : Maintenance corrective (panne nécessitant maintenance)
- **`maintenance_predictive`** : Maintenance prédictive (basée sur l'analyse de données)
- **`maintenance_urgence`** : Maintenance d'urgence
- **`inspection`** : Inspection générale ou contrôle
- **`autre`** : Autre type d'intervention

**Note :** Les anciens "tickets" peuvent être des interventions avec `type: "autre"` ou selon leur nature spécifique.

---

## 📋 IMPORTANT : Création de l'arborescence

### ❌ NON - Ne pas créer l'arborescence complète à la création d'un utilisateur

**Raison :** Les machines n'appartiennent pas à un utilisateur spécifique, elles appartiennent à l'entreprise. Si plusieurs utilisateurs travaillent pour la même entreprise, ils doivent partager les mêmes machines.

### ✅ OUI - Créer uniquement le document utilisateur de base

**Lors de l'inscription :**
```javascript
// Créer SEULEMENT le document utilisateur
await db.collection('utilisateurs').doc(userId).set({
  nom: userInfo.nom,
  email: userInfo.email,
  nomUtilisateur: userInfo.nomUtilisateur,
  motDePasse: hashPassword(userInfo.motDePasse),
  role: userInfo.role,
  statut: 'actif',
  telephone: userInfo.telephone || '',
  departement: userInfo.departement || '',
  specialite: userInfo.role === 'technicien' ? userInfo.specialite : null,
  niveau: userInfo.role === 'technicien' ? userInfo.niveau : null,
  disponibilite: userInfo.role === 'technicien' ? userInfo.disponibilite : null,
  dateCreation: firebase.firestore.FieldValue.serverTimestamp(),
  horairesTravail: userInfo.horairesTravail || {}  // Optionnel, peut être vide
  // NE PAS créer planning/ ni entreprises/ ici !
});
```

### ✅ Créer l'arborescence "au besoin" (Lazy Creation)

**Les collections seront créées automatiquement lors de la première utilisation :**

1. **Premier ajout d'entreprise :** La collection `entreprises/` sera créée automatiquement
   ```javascript
   // Premier utilisateur qui crée une entreprise
   await db.collection('utilisateurs')
     .doc(userId)
     .collection('entreprises')
     .add({ nom: "Mon Entreprise", ... });
   // ✅ Firestore crée automatiquement la collection entreprises/
   ```

2. **Premier ajout de machine :** La collection `machines/` sera créée automatiquement
   ```javascript
   await db.collection('utilisateurs')
     .doc(userId)
     .collection('entreprises')
     .doc(entrepriseId)
     .collection('machines')
     .add({ nom: "Machine 1", ... });
   // ✅ Firestore crée automatiquement machines/
   ```

3. **Premier événement planning :** La collection `planning/` sera créée automatiquement
   ```javascript
   await db.collection('utilisateurs')
     .doc(userId)
     .collection('planning')
     .add({ date: "2024-01-15", ... });
   // ✅ Firestore crée automatiquement planning/
   ```

4. **Première intervention :** La collection `interventions/` sera créée automatiquement
   ```javascript
   await db.collection('utilisateurs')
     .doc(userId)
     .collection('entreprises')
     .doc(entrepriseId)
     .collection('interventions')
     .add({ type: "reparation", titre: "Panne machine A", ... });
   // ✅ Firestore crée automatiquement interventions/
   ```

### 🔑 Points clés

- ✅ **Créer à la création d'utilisateur :** Seulement le document `utilisateurs/{userId}` avec les infos de base
- ❌ **Ne pas créer :** `planning/`, `entreprises/` (créés automatiquement au besoin)
- ✅ **Firestore crée automatiquement :** Les collections sont créées à la première insertion
- ✅ **Machines partagées :** Les machines appartiennent à l'entreprise, pas à l'utilisateur

### 📝 Exemple de workflow complet

```javascript
// 1. Inscription - Créer seulement l'utilisateur
async function inscrireUtilisateur(userInfo) {
  const userId = firebase.firestore().collection('utilisateurs').doc().id;
  
  await db.collection('utilisateurs').doc(userId).set({
    nom: userInfo.nom,
    email: userInfo.email,
    // ... autres champs de base
    dateCreation: firebase.firestore.FieldValue.serverTimestamp()
    // PAS de entreprises/, PAS de planning/
  });
  
  return userId;
}

// 2. Plus tard - L'utilisateur crée une entreprise (collection créée auto)
async function creerEntreprise(userId, entrepriseInfo) {
  const entrepriseRef = await db.collection('utilisateurs')
    .doc(userId)
    .collection('entreprises')
    .add(entrepriseInfo);  // ✅ Crée entreprises/ automatiquement
  
  return entrepriseRef.id;
}

// 3. Plus tard - Ajouter une machine (collection créée auto)
async function ajouterMachine(userId, entrepriseId, machineInfo) {
  await db.collection('utilisateurs')
    .doc(userId)
    .collection('entreprises')
    .doc(entrepriseId)
    .collection('machines')
    .add(machineInfo);  // ✅ Crée machines/ automatiquement
}

// 4. Plus tard - Créer une intervention (collection créée auto)
async function creerIntervention(userId, entrepriseId, interventionInfo) {
  await db.collection('utilisateurs')
    .doc(userId)
    .collection('entreprises')
    .doc(entrepriseId)
    .collection('interventions')
    .add({
      type: interventionInfo.type,  // "reparation", "maintenance_preventive", etc.
      titre: interventionInfo.titre,
      machineId: interventionInfo.machineId,
      statut: "en_attente",
      // ... autres champs
      dateCreation: firebase.firestore.FieldValue.serverTimestamp()
    });  // ✅ Crée interventions/ automatiquement
}
```

**Conclusion :** Firebase crée les collections "à la volée", pas besoin de créer toute l'arborescence manuellement !

---

## ⚡ Fusion des Collections : Réparations + Maintenances + Tickets

### 🎯 Pourquoi cette fusion ?

**Ancienne structure (3 collections) :**
```
reparations/      → Réparations correctives
maintenances/     → Maintenances préventives/correctives
tickets/          → Système de tickets/demandes
```

**Nouvelle structure (1 collection unifiée) :**
```
interventions/    → Toutes les interventions (fusion des 3)
```

### ✅ Avantages de la fusion

1. **Source unique de vérité** : Toutes les interventions au même endroit
2. **Requêtes simplifiées** : Une seule collection à interroger
3. **Rapports consolidés** : Facile de comparer réparations vs maintenances
4. **Moins de duplication** : Pas besoin de synchroniser 3 collections
5. **Évolutivité** : Facile d'ajouter de nouveaux types d'interventions
6. **Cohérence** : Logique métier unifiée (assignation, suivi, clôture)

### 📊 Exemples de Requêtes

```javascript
// ✅ Toutes les interventions en cours
const interventionsEnCours = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('interventions')
  .where('statut', '==', 'en_cours')
  .get();

// ✅ Réparations urgentes seulement
const reparationsUrgentes = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('interventions')
  .where('type', '==', 'reparation')
  .where('priorite', '==', 'urgente')
  .get();

// ✅ Maintenances préventives du mois
const maintenancesMois = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('interventions')
  .where('type', '==', 'maintenance_preventive')
  .where('datePlanifiee', '>=', debutMois)
  .where('datePlanifiee', '<=', finMois)
  .get();

// ✅ Interventions d'une machine spécifique
const interventionsMachine = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('interventions')
  .where('machineId', '==', machineId)
  .orderBy('dateCreation', 'desc')
  .get();

// ✅ Toutes les interventions non assignées (anciens "tickets")
const ticketsNonAssignes = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('interventions')
  .where('technicienId', '==', null)
  .where('statut', '==', 'en_attente')
  .get();
```

### 🔄 Migration depuis l'ancienne structure

Si vous avez déjà des données dans `reparations/`, `maintenances/` et `tickets/`, voici comment migrer :

```javascript
// Migration des réparations
const reparations = await db.collection('reparations').get();
for (const doc of reparations.docs) {
  const data = doc.data();
  await db.collection('interventions').add({
    ...data,
    type: 'reparation',
    dateCreation: data.dateCreation || firebase.firestore.FieldValue.serverTimestamp()
  });
}

// Migration des maintenances
const maintenances = await db.collection('maintenances').get();
for (const doc of maintenances.docs) {
  const data = doc.data();
  await db.collection('interventions').add({
    ...data,
    type: data.type || 'maintenance_preventive', // Mapper selon votre logique
    datePlanifiee: data.date || data.datePlanifiee,
    dateCreation: data.dateCreation || firebase.firestore.FieldValue.serverTimestamp()
  });
}

// Migration des tickets
const tickets = await db.collection('tickets').get();
for (const doc of tickets.docs) {
  const data = doc.data();
  await db.collection('interventions').add({
    machineId: data.machineId || null,
    titre: data.titre,
    description: data.description,
    statut: data.statut || 'en_attente',
    priorite: data.priorite || 'moyenne',
    categorie: data.categorie,
    technicienId: data.assigneId || null, // Renommer assigneId → technicienId
    datePlanifiee: data.dateAttendue || null,
    type: 'autre', // Ou mapper selon la catégorie du ticket
    dateCreation: data.dateCreation || firebase.firestore.FieldValue.serverTimestamp()
  });
}
```

---

## 📦 Stock : Deux Approches Possibles (Selon Votre Contexte)

### 🤔 Question : Stock dans `/machines/` ou Stock Centralisé `/stock/` ?

**Il existe DEUX réalités différentes selon votre contexte :**

---

### 📌 **OPTION 1 : Stock dans `/machines/{machineId}/stock/`** (Si stock spécifique par machine)

**Utilisez cette option SI :**
- ✅ Chaque machine a ses **propres pièces dédiées** (jamais partagées)
- ✅ Les pièces sont **spécifiques à un modèle de machine**
- ✅ Vous n'avez pas besoin de **rapports globaux** de stock
- ✅ Chaque machine gère son propre stock indépendamment

**Structure :**
```
machines/{machineId}/
  ├── nom: string
  ├── emplacement: string
  ├── numeroSerie: string
  ├── categorieId: string
  ├── sousCategorieId: string
  ├── statut: string
  ├── images: array
  ├── champsPersonnalises: object
  ├── derniereMaintenance: timestamp
  ├── prochaineMaintenance: timestamp
  ├── dateCreation: timestamp
  └── stock: object                    // ⚡ STOCK SPÉCIFIQUE À CETTE MACHINE
      └── {
          "SKF-6205": {
            nom: "Roulement SKF 6205",
            numeroPiece: "SKF-6205",
            quantite: number,
            stockMinimum: number,
            fournisseur: string (optionnel),
            emplacement: string (optionnel),  // Où est stocké physiquement
            dateDerniereUtilisation: timestamp (optionnel)
          },
          "Joint-123": { ... },
          ...
        }
```

**✅ Avantages :**
- ✅ **Simple** : Tout est au même endroit, pas besoin de `machineId` dans le stock
- ✅ **Rapide** : Voir le stock d'une machine = lire la machine (pas de requête supplémentaire)
- ✅ **Logique** : "Machine A a ses propres pièces"
- ✅ **Pas de duplication** : Puisque les pièces ne sont pas partagées

**❌ Inconvénients :**
- ❌ **Rapports globaux complexes** : Pour voir TOUT le stock, il faut parcourir toutes les machines
- ❌ **Alertes globales difficiles** : Pas facile de faire "toutes les pièces en rupture"

**Exemples de requêtes :**
```javascript
// ✅ Voir le stock d'une machine spécifique (INSTANTANÉ)
const machine = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('machines')
  .doc(machineId)
  .get();

const stock = machine.data().stock;  // Direct, pas de requête supplémentaire !

// ✅ Machines avec stock faible
const machines = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('machines')
  .get();

const machinesStockFaible = machines.docs.filter(machine => {
  const stock = machine.data().stock || {};
  return Object.values(stock).some(piece => 
    piece.quantite < piece.stockMinimum
  );
});
```

---

### 📌 **OPTION 2 : Stock Centralisé `/stock/`** (Si stock partagé)

**Utilisez cette option SI :**
- ✅ Vous avez un **entrepôt commun**
- ✅ Les mêmes pièces peuvent être utilisées par **plusieurs machines**
- ✅ Vous faites des **rapports globaux** de stock
- ✅ Vous avez besoin de **gérer les fournisseurs centralement**

**Structure :**
```
entreprises/{entrepriseId}/
  └── stock/
      └── {stockId}/
          ├── nom: string
          ├── numeroPiece: string
          ├── categorie: string
          ├── quantite: number
          ├── stockMinimum: number
          ├── fournisseur: string (optionnel)
          ├── emplacement: string            // Emplacement physique dans l'entrepôt
          ├── machinesCompatibles: array     // IDs des machines qui peuvent utiliser cette pièce
          ├── dateCreation: timestamp
          └── dateDerniereUtilisation: timestamp (optionnel)
```

**✅ Avantages :**
- ✅ **Source unique de vérité** : Stock réel de l'entrepôt
- ✅ **Requêtes globales faciles** : "Toutes les pièces en rupture" = 1 requête
- ✅ **Réapprovisionnement simple** : Livraison de 10 pièces = 1 mise à jour

**❌ Inconvénients :**
- ❌ **Plus complexe** : Nécessite une requête séparée pour voir le stock d'une machine
- ❌ **Besoin de `machinesCompatibles`** : Pour savoir quelles pièces vont avec quelle machine

---

## 🎯 Recommandation : Quelle Approche Choisir ?

### ✅ **Si chaque machine a son propre stock (NON partagé) :**

**→ Utilisez OPTION 1 : Stock dans `/machines/{machineId}/stock/`**

**Pourquoi ?**
- Vous avez raison de dire qu'il n'y a pas besoin de `machineId` si le stock est dans la machine
- C'est plus simple, plus rapide, et plus logique
- Parfait si les pièces sont spécifiques à chaque machine

### ✅ **Si vous avez un entrepôt commun avec pièces partagées :**

**→ Utilisez OPTION 2 : Stock centralisé `/stock/` avec `machinesCompatibles`**

**Pourquoi ?**
- Évite la duplication (même pièce dans plusieurs machines)
- Gestion centralisée du réapprovisionnement
- Rapports globaux plus faciles

---

## 💡 Solution Hybride (Si vous avez les deux cas)

Vous pouvez **COMBINER les deux approches** :

```
machines/{machineId}/
  ├── stock: {
      // Stock spécifique à cette machine (pièces dédiées)
      "piece-dediee-123": { quantite: 3, stockMinimum: 1 }
    }

stock/{stockId}/
  ├── nom: "Roulement SKF 6205"
  ├── quantite: 10  // Stock global partagé
  ├── machinesCompatibles: [machineA, machineB]
```

---

## 🎯 Recommandation Finale : Quelle Structure Utiliser ?

### ✅ **Si chaque machine a son propre stock (VOTRE CAS) :**

**→ Utilisez OPTION 1 : Stock directement dans `/machines/{machineId}/stock/`**

**Pourquoi vous avez raison :**
- ✅ Pas besoin de `machineId` puisque le stock est dans la machine
- ✅ Plus simple : Voir le stock = lire la machine (1 seule requête)
- ✅ Plus rapide : Pas de requête supplémentaire
- ✅ Plus logique : "Machine A a X pièces"
- ✅ Pas de duplication : Chaque machine a ses propres pièces

**Structure à utiliser :**
```
machines/{machineId}/
  ├── nom: string
  ├── ...
  └── stock: object  // Le stock de cette machine spécifique
      └── {
          "numeroPiece": {
            nom: string,
            numeroPiece: string,
            quantite: number,
            stockMinimum: number,
            fournisseur: string (optionnel),
            emplacement: string (optionnel),
            dateDerniereUtilisation: timestamp (optionnel)
          }
        }
```

### ✅ **Si vous avez un entrepôt commun avec pièces partagées :**

**→ Utilisez OPTION 2 : Stock centralisé `/stock/` avec `machinesCompatibles`**

---

## 📊 Comparaison Directe

| Critère | Stock dans `/machines/` | Stock Centralisé `/stock/` |
|---------|------------------------|---------------------------|
| **Cas d'usage** | ✅ Pièces dédiées par machine | Pièces partagées |
| **Simplicité** | ✅ Très simple | Un peu plus complexe |
| **Performance** | ✅ Instantané (données dans la machine) | Nécessite une requête |
| **Rapports globaux** | ⚠️ Complexe (parcourir toutes machines) | ✅ Simple (1 requête) |
| **Besoin de machineId** | ✅ NON (stock est dans la machine) | ⚠️ OUI (via machinesCompatibles) |

---

### 🎯 Structure Recommandée pour VOTRE Cas (Stock par Machine)

**Structure choisie :** `entreprises/{entrepriseId}/machines/{machineId}/stock/`

### 🎯 Pourquoi cette option est la meilleure pour votre cas ?

#### 1. **Simplicité et Performance**
- ✅ **Pas besoin de `machineId`** : Le stock est directement dans la machine
- ✅ **1 seule requête** : Lire la machine = avoir le stock instantanément
- ✅ **Pas de duplication** : Chaque machine a ses propres pièces (non partagées)

**Exemple concret :**
- Machine A a 5 roulements SKF-6205 en stock (propres à Machine A)
- Machine B a 3 roulements NSK-6205 en stock (propres à Machine B)
- Chaque machine gère son stock indépendamment
- Pas besoin de stock centralisé car les pièces ne sont pas partagées ✅

#### 2. **Normalisation des Données**
- ✅ **Pas de duplication** : Chaque machine a ses propres pièces (pas de partage)
- ✅ **Source de vérité unique** : Le stock est directement dans la machine
- ✅ **Moins d'erreurs** : Pas besoin de synchroniser avec une collection séparée

#### 3. **Performance des Requêtes**

```javascript
// ✅ EXCELLENT : Voir le stock d'une machine (INSTANTANÉ - 1 requête)
const machine = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('machines')
  .doc(machineId)
  .get();

const stock = machine.data().stock;  // Direct, pas de requête supplémentaire !

// ✅ BON : Trouver une pièce spécifique dans une machine
const piece = machine.data().stock?.['SKF-6205'];
if (piece && piece.quantite < piece.stockMinimum) {
  // Alerte stock faible pour cette machine
}

// ✅ BON : Machines avec stock faible
const machines = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('machines')
  .get();

const machinesStockFaible = machines.docs.filter(machine => {
  const stock = machine.data().stock || {};
  return Object.values(stock).some(piece => 
    piece.quantite < piece.stockMinimum
  );
});
```

**Note :** Pour les rapports globaux (toutes machines), vous devrez parcourir toutes les machines, mais c'est acceptable si vous n'en avez pas beaucoup (< 100 machines).

#### 4. **Gestion des Alertes et Rapports**
- ✅ **Alertes par machine** : Simple, le stock est dans la machine
- ✅ **Réapprovisionnement** : Mettre à jour le stock directement dans la machine
- ✅ **Historique** : Facile de tracker les mouvements par machine

**Exemple d'utilisation du stock :**
```javascript
// Utiliser une pièce (décrémenter la quantité)
const machineRef = db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('machines')
  .doc(machineId);

const machine = await machineRef.get();
const stock = machine.data().stock || {};

// Décrémenter la quantité
stock['SKF-6205'].quantite -= 1;
stock['SKF-6205'].dateDerniereUtilisation = firebase.firestore.FieldValue.serverTimestamp();

// Mettre à jour
await machineRef.update({ stock: stock });
```

#### 5. **Évolutivité**
- ✅ **Ajouter une machine** : Le stock est créé automatiquement avec la machine
- ✅ **Réapprovisionnement** : Mise à jour directe dans la machine
- ✅ **Simple à maintenir** : Tout est au même endroit

### 📊 Comparaison des Approches (Selon Votre Cas)

| Critère | Stock dans Machine | Stock Centralisé | Gagnant pour VOTRE cas |
|---------|-------------------|------------------|----------------------|
| **Simplicité** | ✅ Très simple | ⚠️ Plus complexe | ✅ Stock dans Machine |
| **Performance (stock d'une machine)** | ✅ Instantané (1 requête) | ⚠️ Nécessite requête + filtre | ✅ Stock dans Machine |
| **Pas besoin de machineId** | ✅ NON (dans la machine) | ⚠️ OUI (machinesCompatibles) | ✅ Stock dans Machine |
| **Requêtes globales** | ⚠️ Parcourir toutes machines | ✅ Simple (1 requête) | ⚠️ Dépend de votre besoin |
| **Réapprovisionnement** | ✅ Direct dans machine | ⚠️ Collection séparée | ✅ Stock dans Machine |
| **Normalisation** | ✅ OK (pas de duplication si pièces non partagées) | ✅ OK | ✅ Les deux |
| **Évolutivité** | ✅ Simple à maintenir | ✅ Flexible | ✅ Les deux |

### 🎯 Structure Optimale (Recommandée pour VOTRE Cas)

```
entreprises/{entrepriseId}/
  └── machines/
      └── {machineId}/
          ├── nom: string
          ├── emplacement: string
          ├── numeroSerie: string
          ├── categorieId: string
          ├── sousCategorieId: string
          ├── statut: string
          ├── images: array
          ├── champsPersonnalises: object
          ├── derniereMaintenance: timestamp
          ├── prochaineMaintenance: timestamp
          ├── dateCreation: timestamp
          └── stock: object                    // ⚡ STOCK SPÉCIFIQUE À CETTE MACHINE
              └── {
                  "numeroPiece": {
                    nom: string,
                    numeroPiece: string,
                    quantite: number,
                    stockMinimum: number,
                    fournisseur: string (optionnel),
                    emplacement: string (optionnel),
                    dateDerniereUtilisation: timestamp (optionnel)
                  },
                  ...
                }
```

### 💡 Cas d'Usage Réels

**Scénario 1 : Réparation urgente**
```javascript
// 1. Machine A en panne, besoin d'un roulement SKF-6205
// 2. Chercher dans le stock centralisé
const piecesDisponibles = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('stock')
  .where('numeroPiece', '==', 'SKF-6205')
  .where('quantite', '>', 0)
  .get();

// 3. Si disponible : décrémenter quantité
await stockRef.update({ quantite: firebase.firestore.FieldValue.increment(-1) });

// 4. Si stock faible : alerte automatique
if (nouvelleQuantite < stockMinimum) {
  // Générer alerte
}
```

**Scénario 2 : Vue globale**
```javascript
// Voir toutes les pièces en rupture de stock
const ruptures = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('stock')
  .where('quantite', '==', 0)
  .get();
```

**Scénario 3 : Compatibilité**
```javascript
// Voir toutes les pièces compatibles avec Machine A
const piecesCompatibles = await db.collection('utilisateurs')
  .doc(userId)
  .collection('entreprises')
  .doc(entrepriseId)
  .collection('stock')
  .where('machinesCompatibles', 'array-contains', machineAId)
  .where('quantite', '>', 0)
  .get();
```

### ✅ Conclusion Professionnelle

**Recommandation pour VOTRE cas : Stock directement dans `/machines/{machineId}/stock/`**

**Raisons principales :**
1. ✅ **Pas besoin de `machineId`** : Le stock est dans la machine
2. ✅ **Plus simple** : Tout est au même endroit
3. ✅ **Plus rapide** : 1 seule requête pour avoir le stock
4. ✅ **Plus logique** : "Machine A a X pièces"
5. ✅ **Pas de duplication** : Chaque machine a ses propres pièces

**Quand utiliser stock centralisé `/stock/` :**
- Si vous avez un **entrepôt commun** avec pièces partagées entre plusieurs machines
- Si vous avez besoin de **rapports globaux très fréquents** (toutes machines)
- Si les mêmes pièces sont utilisées par **plusieurs machines différentes**

**Dans votre cas (stock par machine) :** ✅ **Stock dans `/machines/` est la meilleure option !**

---

## 📝 Référence des Champs par Collection

### Utilisateurs
- **Champs principaux** : nom, email, nomUtilisateur, motDePasse (hashé), role, statut
- **Champs technicien** (si role = technicien) : specialite, niveau, disponibilite
- **Horaires** : horairesTravail (objet avec jours de la semaine)

### Machines
- **Identification** : nom, numeroSerie
- **Localisation** : emplacement
- **Classification** : categorieId, sousCategorieId
- **État** : statut (en_fonction, en_panne, maintenance, arrete)
- **Médias** : images (array d'URLs)
- **Maintenance** : derniereMaintenance, prochaineMaintenance (timestamps)

### Interventions
- **Type** : type (reparation, maintenance_preventive, maintenance_corrective, etc.)
- **Machine** : machineId (optionnel)
- **Description** : titre, description
- **Statut** : statut (en_attente, en_cours, terminee, annulee)
- **Priorité** : priorite (faible, moyenne, haute, urgente)
- **Technicien** : technicienId (optionnel si non assigné)
- **Dates** : dateDebut, dateFin, datePlanifiee
- **Durées** : dureeEstimee, dureeReelle (heures)
- **Récurrence** : frequence, prochaineOccurrence (pour maintenances préventives)

### Stock
- **Identification** : nom, numeroPiece
- **Quantités** : quantite, stockMinimum
- **Classification** : categorie
- **Logistique** : fournisseur, emplacement
- **Compatibilité** : machinesCompatibles (array optionnel)
- **Tracking** : dateDerniereUtilisation
