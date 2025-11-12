// Système de chargement dynamique des pages
const loadedPages = new Set();
const loadedStyles = new Set();
const loadedScripts = new Set();

async function loadPage(pageName) {
    console.log('Chargement de la page:', pageName);
    const mainContent = document.querySelector('.main-content');
    
    if (!mainContent) {
        console.error('Main content not found');
        return;
    }
    
    // Masquer toutes les pages existantes
    document.querySelectorAll('.content-page').forEach(page => {
        page.style.display = 'none';
        page.style.visibility = 'hidden';
        page.classList.remove('active');
    });
    
    // Vérifier si la page est déjà chargée
    let pageElement = document.getElementById(pageName);
    
    if (!pageElement) {
        // Charger le HTML de la page
        try {
            const response = await fetch(`pages/${pageName}.html`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const html = await response.text();
            
            // Créer un conteneur temporaire pour parser le HTML
            const temp = document.createElement('div');
            temp.innerHTML = html;
            pageElement = temp.firstElementChild;
            
            if (!pageElement) {
                throw new Error('Could not parse page HTML');
            }
            
            // Ajouter la page au DOM
            mainContent.appendChild(pageElement);
            
            loadedPages.add(pageName);
        } catch (error) {
            console.error(`Erreur lors du chargement de la page ${pageName}:`, error);
            return;
        }
    }
    
    // Charger le CSS de la page - toujours vérifier et charger si nécessaire
    const styleId = `page-style-${pageName}`;
    if (!document.getElementById(styleId)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `css/pages/${pageName}.css`;
        link.id = styleId;
        link.onerror = function() {
            console.warn(`CSS ${pageName}.css non trouvé ou erreur de chargement`);
        };
        document.head.appendChild(link);
        loadedStyles.add(pageName);
        console.log(`CSS chargé pour ${pageName}`);
    }
    
    // Charger le JS de la page (une seule fois)
    const scriptId = `page-script-${pageName}`;
    if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.src = `js/pages/${pageName}.js`;
        script.id = scriptId;
        script.onload = function() {
            loadedScripts.add(pageName);
            console.log(`JS chargé pour ${pageName}`);
        };
        script.onerror = function() {
            console.warn(`Script ${pageName}.js non trouvé ou erreur de chargement`);
            loadedScripts.add(pageName); // Marquer comme chargé pour éviter les tentatives répétées
        };
        document.body.appendChild(script);
    }
    
    // Afficher la page
    if (pageElement) {
        pageElement.style.display = 'block';
        pageElement.style.visibility = 'visible';
        pageElement.classList.add('active');
        
        // Mettre à jour le menu actif
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeMenuItem = document.querySelector(`[data-page="${pageName}"]`);
        if (activeMenuItem) {
            activeMenuItem.classList.add('active');
        }
        
        // Appeler les fonctions de rendu appropriées
        setTimeout(() => {
            switch(pageName) {
                case 'dashboard':
                    if (typeof updateDashboard === 'function') {
                        updateDashboard();
                    }
                    break;
                case 'machines':
                    if (typeof renderMachinesTable === 'function') {
                        renderMachinesTable();
                    }
                    break;
                case 'categories':
                    if (typeof renderCategories === 'function') {
                        renderCategories();
                    }
                    break;
                case 'alerts':
                    if (typeof renderAlerts === 'function') {
                        renderAlerts();
                    }
                    break;
                case 'repairs':
                    if (typeof renderRepairs === 'function') {
                        renderRepairs();
                    }
                    break;
                case 'reports':
                    if (typeof renderReports === 'function') {
                        renderReports();
                    }
                    break;
                case 'calendar':
                    if (typeof renderCalendar === 'function') {
                        renderCalendar();
                    }
                    break;
                case 'inventory':
                    if (typeof renderInventory === 'function') {
                        renderInventory();
                    }
                    break;
                case 'tickets':
                    if (typeof renderTickets === 'function') {
                        renderTickets();
                    }
                    break;
                case 'users':
                    if (typeof renderUsers === 'function') {
                        renderUsers();
                    }
                    break;
                case 'enterprises':
                    if (typeof renderEnterprises === 'function') {
                        renderEnterprises();
                    }
                    break;
            }
        }, 50);
    }
}

// Redéfinir navigateToPage pour utiliser loadPage
function setupPageLoader() {
    console.log('Configuration du page loader...');
    
    // Vérifier si navigateToPage existe déjà
    if (typeof window.navigateToPage === 'function') {
        console.log('navigateToPage trouvée, remplacement...');
        // Sauvegarder l'originale pour référence
        window._originalNavigateToPage = window.navigateToPage;
        
        // Redéfinir navigateToPage pour utiliser loadPage
        window.navigateToPage = function(pageName) {
            console.log('navigateToPage appelée pour:', pageName);
            loadPage(pageName);
        };
    } else {
        console.log('navigateToPage n\'existe pas, création...');
        // Si navigateToPage n'existe pas encore, la créer
        window.navigateToPage = loadPage;
    }
    
    // Réattacher les event listeners au cas où ils n'ont pas été attachés correctement
    const menuItems = document.querySelectorAll('.menu-item');
    if (menuItems.length > 0) {
        console.log(`Trouvé ${menuItems.length} éléments de menu, configuration...`);
        
        menuItems.forEach((item) => {
            // Supprimer tous les anciens listeners en clonant l'élément
            const newItem = item.cloneNode(true);
            item.parentNode.replaceChild(newItem, item);
            
            // Ajouter le nouveau listener
            newItem.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const page = this.getAttribute('data-page');
                console.log('Menu cliqué:', page, 'navigateToPage existe:', typeof window.navigateToPage === 'function');
                if (page) {
                    if (typeof window.navigateToPage === 'function') {
                        window.navigateToPage(page);
                    } else if (typeof loadPage === 'function') {
                        loadPage(page);
                    } else {
                        console.error('Aucune fonction de navigation disponible!');
                    }
                }
            });
        });
        console.log(`${menuItems.length} éléments de menu configurés`);
    } else {
        console.warn('Aucun élément de menu trouvé!');
    }
}

// Exposer loadPage globalement
window.loadPage = loadPage;

// Attendre que le DOM soit prêt et que script.js soit chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOMContentLoaded - Configuration du loader');
        setTimeout(setupPageLoader, 300);
    });
} else {
    console.log('DOM déjà chargé - Configuration du loader');
    setTimeout(setupPageLoader, 300);
}

// Également essayer quand window est complètement chargé
window.addEventListener('load', function() {
    console.log('Window loaded - Configuration finale du loader');
    setTimeout(setupPageLoader, 200);
});
