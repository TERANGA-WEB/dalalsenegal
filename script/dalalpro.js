// ============================
// CONFIGURATION GLOBALE
// ============================

const CONFIG = {
    debug: true,
    maxImages: 10,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    uploadConcurrency: 3,
    cloudinary: {
        cloud_name: 'dzntegtwi',
        upload_preset: 'unsigned_auto',
        api_url: 'https://api.cloudinary.com/v1_1'
    },
    firebase: {
        apiKey: "AIzaSyBcjjuX3qK1yN-Z-kp7uWmC5sUsetoMTFo",
        authDomain: "studio-6360464294-56d02.firebaseapp.com",
        projectId: "studio-6360464294-56d02",
        storageBucket: "studio-6360464294-56d02.appspot.com",
        messagingSenderId: "528522157907",
        appId: "1:528522157907:web:320c884bbf85e3bf09cba6"
    },
    collections: {
        vehicules: 'vehicules',
        immobiliers: 'immobiliers',
        lieux: 'lieux',
        restaurants: 'restaurants',
        evenements: 'evenements'
    }
};

// ============================
// IMPORT FIREBASE
// ============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// ============================
// INITIALISATION FIREBASE
// ============================
const app = initializeApp(CONFIG.firebase);
const db = getFirestore(app);

// ============================
// ÉTAT DE L'APPLICATION
// ============================
const AppState = {
    vehicules: { images: [], uploading: false },
    immobiliers: { images: [], uploading: false },
    lieux: { images: [], uploading: false },
    restaurants: { images: [], uploading: false },
    evenements: { images: [], uploading: false },
    currentSection: 'home',
    isSubmitting: false,
    uploadProgress: 0
};

// ============================
// LOGGER
// ============================
const logger = {
    log: (...args) => CONFIG.debug && console.log('🚀', ...args),
    error: (...args) => console.error('❌', ...args),
    warn: (...args) => console.warn('⚠️', ...args),
    info: (...args) => CONFIG.debug && console.info('ℹ️', ...args)
};

// ============================
// UTILITAIRES
// ============================

/**
 * Récupère la valeur sécurisée d'un élément
 */
function getSafeValue(id, defaultValue = '') {
    const element = document.getElementById(id);
    if (!element) return defaultValue;
    
    const value = element.value ? element.value.trim() : defaultValue;
    
    // Sanitization basique
    if (typeof value === 'string') {
        return value
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\n/g, '<br>');
    }
    
    return value;
}

/**
 * Valide un fichier image
 */
function validateImageFile(file, imageCount) {
    const errors = [];
    
    if (!CONFIG.allowedImageTypes.includes(file.type)) {
        errors.push(`Type de fichier non supporté: ${file.type}`);
    }
    
    if (file.size > CONFIG.maxFileSize) {
        const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
        errors.push(`Fichier trop volumineux (${sizeMB}MB > 5MB)`);
    }
    
    if (imageCount >= CONFIG.maxImages) {
        errors.push(`Maximum ${CONFIG.maxImages} images autorisées`);
    }
    
    return errors;
}

/**
 * Crée un ID unique pour Cloudinary
 */
function generateCloudinaryId() {
    return `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Met à jour la barre de progression
 */
function updateUploadProgress(percent) {
    AppState.uploadProgress = percent;
    
    const progressElements = document.querySelectorAll('.upload-progress');
    progressElements.forEach(el => {
        el.value = percent;
        el.style.display = percent > 0 && percent < 100 ? 'block' : 'none';
    });
    
    const progressTexts = document.querySelectorAll('.upload-progress-text');
    progressTexts.forEach(el => {
        el.textContent = `Upload: ${percent}%`;
        el.style.display = percent > 0 && percent < 100 ? 'block' : 'none';
    });
}

// ============================
// CLOUDINARY UPLOAD
// ============================

/**
 * Upload une image sur Cloudinary
 */
async function uploadSingleImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CONFIG.cloudinary.upload_preset);
    formData.append('public_id', generateCloudinaryId());
    
    try {
        const response = await fetch(
            `${CONFIG.cloudinary.api_url}/${CONFIG.cloudinary.cloud_name}/image/upload`,
            {
                method: 'POST',
                body: formData
            }
        );
        
        if (!response.ok) {
            throw new Error(`Cloudinary error: ${response.status}`);
        }
        
        const data = await response.json();
        return data.secure_url;
        
    } catch (error) {
        logger.error('Upload failed:', error);
        throw error;
    }
}

/**
 * Upload multiple images avec contrôle de concurrence
 */
async function uploadImagesBatch(images) {
    if (images.length === 0) return [];
    
    const urls = [];
    const errors = [];
    
    // Upload par lots
    for (let i = 0; i < images.length; i += CONFIG.uploadConcurrency) {
        const batch = images.slice(i, i + CONFIG.uploadConcurrency);
        const batchPromises = batch.map(async (file, index) => {
            try {
                const url = await uploadSingleImage(file);
                return { success: true, url, index: i + index };
            } catch (error) {
                return { success: false, error: error.message, index: i + index };
            }
        });
        
        const batchResults = await Promise.all(batchPromises);
        
        // Mise à jour progression
        const progress = Math.round(((i + batch.length) / images.length) * 100);
        updateUploadProgress(progress);
        
        // Traitement résultats
        batchResults.forEach(result => {
            if (result.success) {
                urls.push(result.url);
                logger.log(`✅ Image ${result.index + 1}/${images.length} uploadée`);
            } else {
                errors.push(result.error);
                logger.warn(`❌ Échec upload image ${result.index + 1}: ${result.error}`);
            }
        });
    }
    
    if (urls.length === 0 && errors.length > 0) {
        throw new Error(`Tous les uploads ont échoué: ${errors.join(', ')}`);
    }
    
    updateUploadProgress(100);
    setTimeout(() => updateUploadProgress(0), 1000);
    
    return urls;
}

// ============================
// GESTION DES IMAGES
// ============================

/**
 * Configure l'upload d'images pour un formulaire
 */
function setupImageUpload(formType) {
    const config = {
        vehicules: {
            areaId: 'upload-vehicule-area',
            inputId: 'photos-vehicule',
            previewId: 'preview-vehicule-container'
        },
        immobiliers: {
            areaId: 'upload-immobilier-area',
            inputId: 'photos-immobilier',
            previewId: 'preview-immobilier-container'
        },
        lieux: {
            areaId: 'upload-lieu-area',
            inputId: 'photos-lieu',
            previewId: 'preview-lieu-container'
        },
        restaurants: {
            areaId: 'upload-restaurant-area',
            inputId: 'photos-restaurant',
            previewId: 'preview-restaurant-container'
        },
        evenements: {
            areaId: 'upload-evenement-area',
            inputId: 'photos-evenement',
            previewId: 'preview-evenement-container'
        }
    }[formType];
    
    if (!config) {
        logger.error(`Configuration manquante pour: ${formType}`);
        return;
    }
    
    const uploadArea = document.getElementById(config.areaId);
    const fileInput = document.getElementById(config.inputId);
    const previewContainer = document.getElementById(config.previewId);
    
    if (!uploadArea || !fileInput || !previewContainer) {
        logger.warn(`Éléments manquants pour ${formType}`);
        return;
    }
    
    // Gestionnaires d'événements
    const handleClick = () => fileInput.click();
    const handleDragOver = (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    };
    const handleDragLeave = () => {
        uploadArea.classList.remove('dragover');
    };
    const handleDrop = (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        handleFiles(e.dataTransfer.files, formType, previewContainer);
    };
    const handleFileChange = (e) => {
        handleFiles(e.target.files, formType, previewContainer);
    };
    
    // Attacher les événements
    uploadArea.addEventListener('click', handleClick);
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    fileInput.addEventListener('change', handleFileChange);
    
    logger.info(`Upload configuré pour: ${formType}`);
}

/**
 * Gère les fichiers uploadés
 */
function handleFiles(files, formType, previewContainer) {
    const imageArray = AppState[formType].images;
    
    if (!files || files.length === 0) return;
    
    // Vérifier le nombre total
    if (imageArray.length + files.length > CONFIG.maxImages) {
        alert(`Maximum ${CONFIG.maxImages} images autorisées. Vous avez déjà ${imageArray.length} image(s).`);
        return;
    }
    
    Array.from(files).forEach(file => {
        const errors = validateImageFile(file, imageArray.length);
        
        if (errors.length > 0) {
            alert(`Erreur avec ${file.name}:\n${errors.join('\n')}`);
            return;
        }
        
        // Ajouter au tableau
        imageArray.push(file);
        
        // Créer la prévisualisation
        createImagePreview(file, previewContainer, () => {
            const index = imageArray.indexOf(file);
            if (index > -1) {
                imageArray.splice(index, 1);
            }
        });
    });
    
    // Réinitialiser l'input
    const fileInput = previewContainer.closest('form')?.querySelector(`input[type="file"]`);
    if (fileInput) fileInput.value = '';
}

/**
 * Crée une prévisualisation d'image
 */
function createImagePreview(file, container, onRemove) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        previewItem.innerHTML = `
            <div class="preview-image-container">
                <img src="${e.target.result}" alt="Preview" loading="lazy">
                <div class="preview-overlay">
                    <button type="button" class="preview-remove" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="preview-info">${file.name.substring(0, 20)}${file.name.length > 20 ? '...' : ''}</div>
        `;
        
        // Bouton de suppression
        previewItem.querySelector('.preview-remove').addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            
            if (onRemove) onRemove();
            previewItem.remove();
            
            logger.log('🗑️ Image supprimée');
        });
        
        container.appendChild(previewItem);
    };
    
    reader.readAsDataURL(file);
}

// ============================
// FORMULAIRES - DONNÉES
// ============================

/**
 * Récupère les données du formulaire Véhicules
 */
function getVehiculeData() {
    return {
        // Données principales
        titre: getSafeValue('nom-vehicule'),
        description: getSafeValue('description-vehicule'),
        marque: getSafeValue('marque-vehicule'),
        modele: getSafeValue('modele-vehicule'),
        annee: parseInt(getSafeValue('annee-vehicule')) || 2024,
        kilometrage: parseInt(getSafeValue('kilometrage-vehicule')) || 0,
        prix: parseFloat(getSafeValue('prix-vehicule')) || 0,
        carburant: getSafeValue('carburant-vehicule'),
        boite: getSafeValue('boite-vehicule'),
        couleur: getSafeValue('couleur-vehicule'),
        
        // Localisation
        localisation: getSafeValue('localisation-vehicule', 'Dakar'),
        
        // Contact
        telephone: getSafeValue('telephone-vehicule'),
        email: getSafeValue('email-vehicule'),
        
        // Métadonnées
        type: 'vehicule',
        categorie: getSafeValue('categorie-vehicule', 'Voiture'),
        etat: getSafeValue('etat-vehicule', 'Occasion'),
        pays: 'Sénégal',
        note: 0,
        avis: [],
        datePublication: serverTimestamp(),
        status: 'active',
        userId: 'admin',
        username: 'Administrateur Dalal Senegal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
}

/**
 * Récupère les données du formulaire Immobilier
 */
function getImmobilierData() {
    return {
        // Données principales
        titre: getSafeValue('nom-immobilier'),
        description: getSafeValue('description-immobilier'),
        type: getSafeValue('type-immobilier', 'Appartement'),
        prix: parseFloat(getSafeValue('prix-immobilier')) || 0,
        surface: parseInt(getSafeValue('surface-immobilier')) || 0,
        chambres: parseInt(getSafeValue('chambres-immobilier')) || 1,
        sallesDeBain: parseInt(getSafeValue('salles-bain-immobilier')) || 1,
        
        // Localisation
        adresse: getSafeValue('adresse-immobilier'),
        ville: getSafeValue('ville-immobilier', 'Dakar'),
        
        // Caractéristiques
        meuble: getSafeValue('meuble-immobilier') === 'oui',
        climatisation: getSafeValue('climatisation-immobilier') === 'oui',
        parking: getSafeValue('parking-immobilier') === 'oui',
        balcon: getSafeValue('balcon-immobilier') === 'oui',
        
        // Contact
        telephone: getSafeValue('telephone-immobilier'),
        email: getSafeValue('email-immobilier'),
        
        // Métadonnées
        categorie: 'immobilier',
        pays: 'Sénégal',
        note: 0,
        avis: [],
        datePublication: serverTimestamp(),
        status: 'active',
        userId: 'admin',
        username: 'Administrateur Dalal Senegal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
}

/**
 * Récupère les données du formulaire Lieu
 */
function getLieuData() {
    return {
        // Données principales
        titre: getSafeValue('nom-lieu'),
        description: getSafeValue('description-lieu'),
        type: getSafeValue('type-lieu', 'Touristique'),
        categorie: getSafeValue('categorie-lieu', 'Monument'),
        
        // Localisation
        adresse: getSafeValue('adresse-lieu'),
        ville: getSafeValue('ville-lieu', 'Dakar'),
        
        // Horaires et tarifs
        horaires: getSafeValue('horaires-lieu'),
        prixEntree: parseFloat(getSafeValue('prix-entree-lieu')) || 0,
        
        // Contact
        telephone: getSafeValue('telephone-lieu'),
        email: getSafeValue('email-lieu'),
        siteWeb: getSafeValue('siteweb-lieu'),
        
        // Métadonnées
        pays: 'Sénégal',
        note: 0,
        avis: [],
        datePublication: serverTimestamp(),
        status: 'active',
        userId: 'admin',
        username: 'Administrateur Dalal Senegal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
}

/**
 * Récupère les données du formulaire Restaurant
 */
function getRestaurantData() {
    return {
        // Données principales
        titre: getSafeValue('nom-restaurant'),
        description: getSafeValue('description-restaurant'),
        typeCuisine: getSafeValue('type-cuisine-restaurant'),
        specialites: getSafeValue('specialites-restaurant'),
        prixMoyen: parseFloat(getSafeValue('prix-moyen-restaurant')) || 0,
        
        // Localisation
        adresse: getSafeValue('adresse-restaurant'),
        ville: getSafeValue('ville-restaurant', 'Dakar'),
        
        // Horaires
        horaires: getSafeValue('horaires-restaurant'),
        
        // Contact
        telephone: getSafeValue('telephone-restaurant'),
        email: getSafeValue('email-restaurant'),
        siteWeb: getSafeValue('siteweb-restaurant'),
        
        // Services
        livraison: getSafeValue('livraison-restaurant') === 'oui',
        reservation: getSafeValue('reservation-restaurant') === 'oui',
        terrasse: getSafeValue('terrasse-restaurant') === 'oui',
        
        // Métadonnées
        type: 'restaurant',
        pays: 'Sénégal',
        note: 0,
        avis: [],
        datePublication: serverTimestamp(),
        status: 'active',
        userId: 'admin',
        username: 'Administrateur Dalal Senegal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
}

/**
 * Récupère les données du formulaire Événement
 */
function getEvenementData() {
    return {
        // Données principales
        titre: getSafeValue('nom-evenement'),
        description: getSafeValue('description-evenement'),
        type: getSafeValue('type-evenement', 'Concert'),
        categorie: getSafeValue('categorie-evenement', 'Culturel'),
        
        // Date et heure
        dateDebut: getSafeValue('date-debut-evenement'),
        dateFin: getSafeValue('date-fin-evenement'),
        heureDebut: getSafeValue('heure-debut-evenement'),
        heureFin: getSafeValue('heure-fin-evenement'),
        
        // Localisation
        lieu: getSafeValue('lieu-evenement'),
        adresse: getSafeValue('adresse-evenement'),
        
        // Tarifs
        prix: parseFloat(getSafeValue('prix-evenement')) || 0,
        billetterie: getSafeValue('billetterie-evenement'),
        
        // Contact
        telephone: getSafeValue('telephone-evenement'),
        email: getSafeValue('email-evenement'),
        siteWeb: getSafeValue('siteweb-evenement'),
        
        // Organisation
        organisateur: getSafeValue('organisateur-evenement'),
        
        // Métadonnées
        pays: 'Sénégal',
        note: 0,
        avis: [],
        datePublication: serverTimestamp(),
        status: 'active',
        userId: 'admin',
        username: 'Administrateur Dalal Senegal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
}

// ============================
// VALIDATION DES FORMULAIRES
// ============================

/**
 * Valide les données d'un formulaire
 */
function validateFormData(formData, imageCount, formType) {
    const errors = [];
    
    // Validation du titre
    if (!formData.titre || formData.titre.length < 3) {
        errors.push("Le titre doit contenir au moins 3 caractères");
    }
    
    if (formData.titre.length > 100) {
        errors.push("Le titre ne doit pas dépasser 100 caractères");
    }
    
    // Validation de la description
    if (!formData.description || formData.description.length < 10) {
        errors.push("La description doit contenir au moins 10 caractères");
    }
    
    if (formData.description.length > 2000) {
        errors.push("La description ne doit pas dépasser 2000 caractères");
    }
    
    // Validation des images
    if (imageCount === 0) {
        errors.push("Ajoutez au moins une photo");
    }
    
    // Validations spécifiques selon le type
    switch(formType) {
        case 'vehicules':
            if (!formData.prix || formData.prix <= 0) {
                errors.push("Le prix doit être supérieur à 0");
            }
            if (!formData.marque) {
                errors.push("La marque est obligatoire");
            }
            break;
            
        case 'immobiliers':
            if (!formData.prix || formData.prix <= 0) {
                errors.push("Le prix doit être supérieur à 0");
            }
            if (!formData.surface || formData.surface <= 0) {
                errors.push("La surface doit être supérieure à 0");
            }
            break;
            
        case 'evenements':
            if (!formData.dateDebut) {
                errors.push("La date de début est obligatoire");
            }
            break;
    }
    
    return errors;
}

// ============================
// SOUMISSION DES FORMULAIRES
// ============================

/**
 * Configure la soumission d'un formulaire
 */
function setupFormSubmission(formType) {
    const form = document.getElementById(`form-${formType}`);
    if (!form) {
        logger.warn(`Formulaire ${formType} non trouvé`);
        return;
    }
    
    const getDataFunction = {
        vehicules: getVehiculeData,
        immobiliers: getImmobilierData,
        lieux: getLieuData,
        restaurants: getRestaurantData,
        evenements: getEvenementData
    }[formType];
    
    if (!getDataFunction) {
        logger.error(`Fonction de données manquante pour: ${formType}`);
        return;
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Vérifier si déjà en cours
        if (AppState.isSubmitting) {
            alert('Une soumission est déjà en cours. Veuillez patienter.');
            return;
        }
        
        // Récupérer les données
        const formData = getDataFunction();
        const imageArray = AppState[formType].images;
        
        // Validation
        const validationErrors = validateFormData(formData, imageArray.length, formType);
        if (validationErrors.length > 0) {
            alert(`Veuillez corriger les erreurs suivantes:\n\n• ${validationErrors.join('\n• ')}`);
            return;
        }
        
        // Préparer la soumission
        AppState.isSubmitting = true;
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnContent = submitBtn.innerHTML;
        
        // Mettre à jour le bouton
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publication en cours...';
        submitBtn.disabled = true;
        
        try {
            // 1. Upload des images
            logger.info(`Upload de ${imageArray.length} images...`);
            const imageUrls = await uploadImagesBatch(imageArray);
            
            if (imageUrls.length === 0) {
                throw new Error("Aucune image n'a pu être uploadée");
            }
            
            // 2. Ajouter les URLs aux données
            formData.photos = imageUrls;
            formData.nbPhotos = imageUrls.length;
            
            // 3. Enregistrer dans Firestore
            const collectionName = CONFIG.collections[formType];
            logger.info(`Enregistrement dans ${collectionName}...`);
            
            const docRef = await addDoc(collection(db, collectionName), formData);
            logger.info(`✅ Document créé avec ID: ${docRef.id}`);
            
            // 4. Réinitialiser le formulaire
            form.reset();
            imageArray.length = 0;
            
            // Nettoyer la prévisualisation
            const previewContainer = document.getElementById(`preview-${formType}-container`);
            if (previewContainer) {
                previewContainer.innerHTML = '';
            }
            
            // 5. Afficher la confirmation
            showConfirmation(docRef.id);
            
        } catch (error) {
            logger.error('Erreur lors de la soumission:', error);
            
            let errorMessage = "Une erreur est survenue lors de la publication.";
            if (error.message.includes('network') || error.message.includes('fetch')) {
                errorMessage = "Erreur réseau. Vérifiez votre connexion internet.";
            } else if (error.message.includes('quota')) {
                errorMessage = "Limite de stockage atteinte. Veuillez réessayer plus tard.";
            }
            
            alert(`${errorMessage}\n\nDétails: ${error.message}`);
            
        } finally {
            // Restaurer le bouton
            submitBtn.innerHTML = originalBtnContent;
            submitBtn.disabled = false;
            AppState.isSubmitting = false;
        }
    });
    
    logger.info(`Formulaire ${formType} configuré`);
}

// ============================
// NAVIGATION
// ============================

/**
 * Affiche une section spécifique
 */
function showSection(sectionId, data = null) {
    logger.log(`Navigation vers: ${sectionId}`);
    
    // Masquer toutes les sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Afficher la section cible
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Mettre à jour l'état
        AppState.currentSection = sectionId;
        
        // Scroll en haut
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    // Mettre à jour la navigation
    updateNavigation(sectionId);
    
    // Fermer le menu mobile
    const mobileNav = document.querySelector('.mobile-nav');
    if (mobileNav) {
        mobileNav.classList.remove('active');
    }
}

/**
 * Met à jour l'état actif de la navigation
 */
function updateNavigation(activeSectionId) {
    // Navigation desktop
    document.querySelectorAll('.nav-link').forEach(link => {
        const section = link.getAttribute('data-section');
        link.classList.toggle('active', section === activeSectionId);
    });
    
    // Navigation mobile
    document.querySelectorAll('.mobile-nav .nav-link').forEach(link => {
        const section = link.getAttribute('data-section');
        link.classList.toggle('active', section === activeSectionId);
    });
}

/**
 * Affiche la page de confirmation
 */
function showConfirmation(docId = null) {
    logger.log('Affichage de la confirmation');
    
    // Mettre à jour le message si un ID est fourni
    if (docId) {
        const confirmationText = document.querySelector('#confirmation .confirmation-text');
        if (confirmationText) {
            confirmationText.innerHTML = `
                <h3>✅ Publication réussie !</h3>
                <p>Votre annonce a été publiée avec succès.</p>
                <p><small>Référence: ${docId}</small></p>
            `;
        }
    }
    
    showSection('confirmation');
}

// ============================
// INITIALISATION
// ============================

/**
 * Initialise la navigation
 */
function initNavigation() {
    // Navigation principale
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');
            if (sectionId) {
                showSection(sectionId);
            }
        });
    });
    
    // Boutons de section sur la home
    document.querySelectorAll('.section-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = btn.getAttribute('data-section');
            if (sectionId) {
                // Masquer la home si on va vers un formulaire
                if (sectionId !== 'home') {
                    document.getElementById('home').classList.remove('active');
                }
                showSection(sectionId);
            }
        });
    });
    
    // Boutons retour
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = btn.getAttribute('data-section') || 'home';
            showSection(sectionId);
        });
    });
    
    // Menu mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const closeMenu = document.querySelector('.close-menu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.add('active');
        });
    }
    
    if (closeMenu) {
        closeMenu.addEventListener('click', () => {
            mobileNav.classList.remove('active');
        });
    }
    
    // Fermer menu mobile en cliquant à l'extérieur
    document.addEventListener('click', (e) => {
        if (mobileNav && mobileNav.classList.contains('active') &&
            !mobileNav.contains(e.target) &&
            e.target !== menuToggle) {
            mobileNav.classList.remove('active');
        }
    });
    
    // Navigation mobile
    document.querySelectorAll('.mobile-nav .nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            if (sectionId) {
                showSection(sectionId);
            }
        });
    });
    
    // Bouton confirmation -> Accueil
    const confirmationBtn = document.querySelector('#confirmation .btn');
    if (confirmationBtn) {
        confirmationBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showSection('home');
        });
    }
}

/**
 * Initialise les uploads d'images pour tous les formulaires
 */
function initImageUploads() {
    const formTypes = ['vehicules', 'immobiliers', 'lieux', 'restaurants', 'evenements'];
    
    formTypes.forEach(formType => {
        setupImageUpload(formType);
    });
    
    logger.info('Uploads d\'images initialisés');
}

/**
 * Initialise la soumission de tous les formulaires
 */
function initFormSubmissions() {
    const formTypes = ['vehicules', 'immobiliers', 'lieux', 'restaurants', 'evenements'];
    
    formTypes.forEach(formType => {
        setupFormSubmission(formType);
    });
    
    logger.info('Formulaires initialisés');
}

/**
 * Initialise les événements supplémentaires
 */
function initAdditionalEvents() {
    // Réinitialisation des formulaires
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('reset', function() {
            const formType = this.id.replace('form-', '');
            const previewContainer = document.getElementById(`preview-${formType}-container`);
            
            if (previewContainer) {
                previewContainer.innerHTML = '';
            }
            
            // Réinitialiser le tableau d'images
            if (AppState[formType]) {
                AppState[formType].images.length = 0;
            }
            
            logger.log(`Formulaire ${formType} réinitialisé`);
        });
    });
    
    // Animation des boutons d'accueil
    setTimeout(() => {
        const homeButtons = document.querySelectorAll('.buttons-container .btn');
        homeButtons.forEach((btn, index) => {
            btn.style.cssText = `
                opacity: 0;
                transform: translateY(20px);
                transition: all 0.5s ease ${index * 0.1}s;
            `;
            
            requestAnimationFrame(() => {
                btn.style.opacity = '1';
                btn.style.transform = 'translateY(0)';
            });
        });
    }, 300);
}

/**
 * Initialise l'application
 */
function initApp() {
    logger.info('🚀 Initialisation de Dalal Pro...');
    
    // Initialiser Firebase
    logger.info('Firebase initialisé');
    
    // Initialiser les composants
    initNavigation();
    initImageUploads();
    initFormSubmissions();
    initAdditionalEvents();
    
    // Afficher la section par défaut
    showSection('home');
    
    logger.info('✅ Dalal Pro initialisé avec succès');
}

// ============================
// DÉMARRAGE DE L'APPLICATION
// ============================

// Démarrer quand le DOM est prêt
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Gestion de la fermeture de page
window.addEventListener('beforeunload', (e) => {
    if (AppState.isSubmitting) {
        e.preventDefault();
        e.returnValue = 'Une publication est en cours. Êtes-vous sûr de vouloir quitter ?';
        return e.returnValue;
    }
});

// Exporter pour le débogage
if (CONFIG.debug) {
    window.DalalPro = {
        AppState,
        CONFIG,
        logger,
        showSection
    };
}