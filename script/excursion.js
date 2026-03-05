// ============================================
// FONCTIONS POUR LA PAGE EXCURSIONS
// ============================================

// Variables globales pour les excursions
let allExcursions = [];
let filteredExcursions = [];
let currentExcursionFilters = {
    typeExcursion: '',
    region: '',
    duree: '',
    prixMax: ''
};

/**
 * Initialise la page des excursions
 */
function initExcursionsPage() {
    console.log('Initialisation de la page excursions...');
    
    // Initialiser les écouteurs d'événements pour les filtres
    initExcursionFilters();
    
    // Charger les excursions depuis Firebase
    loadExcursionsFromFirebase();
    
    // Écouter le bouton de réessai
    const retryBtn = document.getElementById('retryBtn');
    if (retryBtn) {
        retryBtn.addEventListener('click', loadExcursionsFromFirebase);
    }
}

/**
 * Initialise les écouteurs d'événements pour les filtres d'excursions
 */
function initExcursionFilters() {
    const typeExcursionFilter = document.getElementById('typeExcursion');
    const regionFilter = document.getElementById('region');
    const dureeFilter = document.getElementById('duree');
    const prixMaxFilter = document.getElementById('prixMax');
    const resetFiltersBtn = document.getElementById('resetFilters');
    
    if (typeExcursionFilter) {
        typeExcursionFilter.addEventListener('change', function() {
            currentExcursionFilters.typeExcursion = this.value;
            filterExcursions();
        });
    }
    
    if (regionFilter) {
        regionFilter.addEventListener('change', function() {
            currentExcursionFilters.region = this.value;
            filterExcursions();
        });
    }
    
    if (dureeFilter) {
        dureeFilter.addEventListener('change', function() {
            currentExcursionFilters.duree = this.value;
            filterExcursions();
        });
    }
    
    if (prixMaxFilter) {
        prixMaxFilter.addEventListener('change', function() {
            currentExcursionFilters.prixMax = this.value;
            filterExcursions();
        });
    }
    
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetExcursionFilters);
    }
}

/**
 * Réinitialise tous les filtres d'excursions
 */
function resetExcursionFilters() {
    // Réinitialiser les valeurs des filtres
    document.getElementById('typeExcursion').value = '';
    document.getElementById('region').value = '';
    document.getElementById('duree').value = '';
    document.getElementById('prixMax').value = '';
    
    // Réinitialiser l'objet de filtres
    currentExcursionFilters = {
        typeExcursion: '',
        region: '',
        duree: '',
        prixMax: ''
    };
    
    // Afficher toutes les excursions
    filteredExcursions = [...allExcursions];
    displayExcursions(filteredExcursions);
}

/**
 * Charge les excursions depuis Firebase Firestore
 */
async function loadExcursionsFromFirebase() {
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('errorMessage');
    const noResults = document.getElementById('noResults');
    const excursionsGrid = document.getElementById('excursionsGrid');
    
    // Afficher le loader et cacher les autres éléments
    if (loader) loader.style.display = 'flex';
    if (errorMessage) errorMessage.style.display = 'none';
    if (noResults) noResults.style.display = 'none';
    if (excursionsGrid) excursionsGrid.innerHTML = '';
    
    try {
        // Vérifier que Firebase est initialisé
        if (!firebase.apps.length) {
            throw new Error('Firebase n\'est pas initialisé');
        }
        
        // Récupérer les excursions depuis la collection 'excursions'
        const db = firebase.firestore();
        const excursionsSnapshot = await db.collection('excursions').get();
        
        // Transformer les données
        allExcursions = [];
        excursionsSnapshot.forEach(doc => {
            const excursionData = doc.data();
            allExcursions.push({
                id: doc.id,
                ...excursionData
            });
        });
        
        console.log(`${allExcursions.length} excursions chargées depuis Firebase`);
        
        // Initialiser les excursions filtrées
        filteredExcursions = [...allExcursions];
        
        // Afficher les excursions
        displayExcursions(filteredExcursions);
        
        // Cacher le loader
        if (loader) loader.style.display = 'none';
        
    } catch (error) {
        console.error('Erreur lors du chargement des excursions:', error);
        
        // Cacher le loader et afficher le message d'erreur
        if (loader) loader.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'block';
        
        // Afficher un message d'erreur dans la grille
        if (excursionsGrid) {
            excursionsGrid.innerHTML = `
                <div class="error-card">
                    <p>Impossible de charger les excursions. Veuillez vérifier votre connexion internet.</p>
                </div>
            `;
        }
    }
}

/**
 * Filtre les excursions selon les critères sélectionnés
 */
function filterExcursions() {
    if (allExcursions.length === 0) return;
    
    // Appliquer les filtres
    filteredExcursions = allExcursions.filter(excursion => {
        // Filtre par type d'excursion
        if (currentExcursionFilters.typeExcursion && 
            excursion.typeExcursion !== currentExcursionFilters.typeExcursion) {
            return false;
        }
        
        // Filtre par région
        if (currentExcursionFilters.region && 
            excursion.region !== currentExcursionFilters.region) {
            return false;
        }
        
        // Filtre par durée (simplifié - à adapter selon votre format de durée)
        if (currentExcursionFilters.duree) {
            // Ici, vous devrez adapter la logique selon votre format de durée
            // Exemple basique:
            if (currentExcursionFilters.duree === '1-2h' && !excursion.duree.includes('h')) {
                return false;
            }
            // Ajouter plus de logique selon vos besoins
        }
        
        // Filtre par prix maximum
        if (currentExcursionFilters.prixMax) {
            const prixMax = parseFloat(currentExcursionFilters.prixMax);
            const excursionPrix = parseFloat(excursion.prix);
            
            if (isNaN(excursionPrix) || excursionPrix > prixMax) {
                return false;
            }
        }
        
        return true;
    });
    
    // Afficher les résultats filtrés
    displayExcursions(filteredExcursions);
}

/**
 * Affiche les excursions dans la grille
 */
function displayExcursions(excursions) {
    const excursionsGrid = document.getElementById('excursionsGrid');
    const resultsCount = document.getElementById('resultsCount');
    const loader = document.getElementById('loader');
    const noResults = document.getElementById('noResults');
    
    // Cacher le loader s'il est visible
    if (loader) loader.style.display = 'none';
    
    // Mettre à jour le compteur de résultats
    if (resultsCount) {
        if (excursions.length === 0) {
            resultsCount.textContent = 'Aucune excursion trouvée';
        } else if (excursions.length === 1) {
            resultsCount.textContent = '1 excursion trouvée';
        } else {
            resultsCount.textContent = `${excursions.length} excursions trouvées`;
        }
    }
    
    // Afficher/masquer le message "aucun résultat"
    if (noResults) {
        noResults.style.display = excursions.length === 0 ? 'block' : 'none';
    }
    
    // Vider la grille
    if (excursionsGrid) {
        excursionsGrid.innerHTML = '';
        
        // Ajouter chaque excursion à la grille
        excursions.forEach(excursion => {
            const excursionCard = createExcursionCard(excursion);
            excursionsGrid.appendChild(excursionCard);
        });
    }
}

/**
 * Crée une carte HTML pour une excursion
 */
function createExcursionCard(excursion) {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('data-id', excursion.id);
    
    // Déterminer la première photo
    const firstPhoto = excursion.photos && excursion.photos.length > 0 
        ? excursion.photos[0] 
        : 'https://via.placeholder.com/300x200?text=Excursion';
    
    // Formater le prix
    const formattedPrice = excursion.prix 
        ? `${parseFloat(excursion.prix).toFixed(2)}€` 
        : 'Prix sur demande';
    
    // Créer le badge si présent
    const badgeHTML = excursion.badge 
        ? `<span class="card-badge ${excursion.badge.toLowerCase()}">${excursion.badge}</span>` 
        : '';
    
    card.innerHTML = `
        <div class="card-image">
            <img src="${firstPhoto}" alt="${excursion.titre || 'Excursion'}">
            ${badgeHTML}
        </div>
        <div class="card-content">
            <h3 class="card-title">${excursion.titre || 'Excursion sans titre'}</h3>
            <div class="card-meta">
                <span class="card-type">
                    <i class="icon-type"></i> ${excursion.typeExcursion || 'Non spécifié'}
                </span>
                <span class="card-duration">
                    <i class="icon-duration"></i> ${excursion.duree || 'Non spécifiée'}
                </span>
                <span class="card-region">
                    <i class="icon-region"></i> ${excursion.region || 'Non spécifiée'}
                </span>
            </div>
            <p class="card-description">
                ${excursion.description ? excursion.description.substring(0, 100) + '...' : 'Aucune description disponible.'}
            </p>
            <div class="card-footer">
                <span class="card-price">${formattedPrice}</span>
                <a href="description-excursion.html?id=${excursion.id}" class="btn-primary">
                    Voir détails
                </a>
            </div>
        </div>
    `;
    
    return card;
}

// ============================================
// FONCTIONS POUR LA PAGE DESCRIPTION EXCURSION
// ============================================

/**
 * Initialise la page de description d'excursion
 */
function initExcursionDescriptionPage() {
    console.log('Initialisation de la page description excursion...');
    
    // Récupérer l'ID de l'excursion depuis l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const excursionId = urlParams.get('id');
    
    if (!excursionId) {
        displayExcursionError('Aucun ID d\'excursion spécifié dans l\'URL.');
        return;
    }
    
    // Charger les données de l'excursion depuis Firebase
    loadExcursionDetails(excursionId);
}

/**
 * Charge les détails d'une excursion spécifique depuis Firebase
 */
async function loadExcursionDetails(excursionId) {
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('errorMessage');
    const contentSection = document.getElementById('contentSection');
    
    // Afficher le loader
    if (loader) loader.style.display = 'flex';
    if (errorMessage) errorMessage.style.display = 'none';
    if (contentSection) contentSection.style.display = 'none';
    
    try {
        // Récupérer l'excursion depuis Firebase
        const db = firebase.firestore();
        const excursionDoc = await db.collection('excursions').doc(excursionId).get();
        
        if (!excursionDoc.exists) {
            throw new Error('Excursion non trouvée');
        }
        
        const excursion = {
            id: excursionDoc.id,
            ...excursionDoc.data()
        };
        
        // Afficher les détails de l'excursion
        displayExcursionDetails(excursion);
        
        // Cacher le loader et afficher le contenu
        if (loader) loader.style.display = 'none';
        if (contentSection) contentSection.style.display = 'block';
        
    } catch (error) {
        console.error('Erreur lors du chargement des détails de l\'excursion:', error);
        
        // Cacher le loader et afficher le message d'erreur
        if (loader) loader.style.display = 'none';
        if (errorMessage) {
            errorMessage.style.display = 'block';
            errorMessage.innerHTML = `
                <p>Impossible de charger les détails de l'excursion. ${error.message}</p>
                <button id="retryBtn" class="btn-primary">Réessayer</button>
            `;
            
            // Ajouter l'écouteur d'événement pour le bouton de réessai
            const retryBtn = document.getElementById('retryBtn');
            if (retryBtn) {
                retryBtn.addEventListener('click', () => loadExcursionDetails(excursionId));
            }
        }
    }
}

/**
 * Affiche les détails d'une excursion dans la page description
 */
function displayExcursionDetails(excursion) {
    // Mettre à jour le titre de la page
    document.title = `${excursion.titre} | Parfait Wags`;
    
    // Mettre à jour les éléments de la page
    const titleElement = document.getElementById('excursionTitle');
    const priceElement = document.getElementById('excursionPrice');
    const descriptionElement = document.getElementById('excursionDescription');
    const typeElement = document.getElementById('excursionType');
    const regionElement = document.getElementById('excursionRegion');
    const durationElement = document.getElementById('excursionDuration');
    const galleryElement = document.getElementById('excursionGallery');
    const reservationBtn = document.getElementById('reservationBtn');
    
    // Titre
    if (titleElement) {
        titleElement.textContent = excursion.titre || 'Excursion sans titre';
    }
    
    // Prix
    if (priceElement) {
        const formattedPrice = excursion.prix 
            ? `${parseFloat(excursion.prix).toFixed(2)}€` 
            : 'Prix sur demande';
        priceElement.textContent = formattedPrice;
    }
    
    // Description
    if (descriptionElement) {
        descriptionElement.innerHTML = excursion.description 
            ? excursion.description.replace(/\n/g, '<br>')
            : '<p>Aucune description disponible.</p>';
    }
    
    // Type d'excursion
    if (typeElement) {
        typeElement.textContent = excursion.typeExcursion || 'Non spécifié';
    }
    
    // Région
    if (regionElement) {
        regionElement.textContent = excursion.region || 'Non spécifiée';
    }
    
    // Durée
    if (durationElement) {
        durationElement.textContent = excursion.duree || 'Non spécifiée';
    }
    
    // Galerie d'images
    if (galleryElement && excursion.photos && excursion.photos.length > 0) {
        galleryElement.innerHTML = '';
        
        // Image principale
        const mainImage = document.createElement('div');
        mainImage.className = 'gallery-main';
        mainImage.innerHTML = `<img src="${excursion.photos[0]}" alt="${excursion.titre}">`;
        galleryElement.appendChild(mainImage);
        
        // Miniatures (si plus d'une image)
        if (excursion.photos.length > 1) {
            const thumbnails = document.createElement('div');
            thumbnails.className = 'gallery-thumbnails';
            
            excursion.photos.forEach((photo, index) => {
                const thumbnail = document.createElement('img');
                thumbnail.src = photo;
                thumbnail.alt = `${excursion.titre} - Image ${index + 1}`;
                thumbnail.addEventListener('click', () => {
                    mainImage.querySelector('img').src = photo;
                });
                thumbnails.appendChild(thumbnail);
            });
            
            galleryElement.appendChild(thumbnails);
        }
    }
    
    // Bouton de réservation
    if (reservationBtn) {
        reservationBtn.href = `reserver-excursion.html?id=${excursion.id}`;
    }
}

/**
 * Affiche un message d'erreur dans la page description
 */
function displayExcursionError(message) {
    const contentSection = document.getElementById('contentSection');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('errorMessage');
    
    if (loader) loader.style.display = 'none';
    if (contentSection) contentSection.style.display = 'none';
    
    if (errorMessage) {
        errorMessage.style.display = 'block';
        errorMessage.innerHTML = `
            <p>${message}</p>
            <a href="excursions.html" class="btn-primary">Retour aux excursions</a>
        `;
    }
}


