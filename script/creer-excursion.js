// Imports Firebase v9+ modular - TOUS les imports directs depuis les SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    Timestamp 
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import { 
    getStorage, 
    ref, 
    uploadBytes, 
    getDownloadURL 
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-storage.js";

// Configuration Firebase (à remplacer avec vos valeurs)
const firebaseConfig = {
    apiKey: "VOTRE_API_KEY",
    authDomain: "VOTRE_AUTH_DOMAIN",
    projectId: "VOTRE_PROJECT_ID",
    storageBucket: "VOTRE_STORAGE_BUCKET",
    messagingSenderId: "VOTRE_MESSAGING_SENDER_ID",
    appId: "VOTRE_APP_ID"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// Variables globales
let photos = []; // Tableau pour stocker les URLs/DataURL des photos
let inclusItems = []; // Tableau pour les services inclus
let nonInclusItems = []; // Tableau pour les services non inclus
let photoFiles = []; // Tableau pour les fichiers à uploader

// Éléments du DOM
const form = document.getElementById('excursionForm');
const successMessage = document.getElementById('successMessage');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initEventListeners();
    updateArrayDisplay('inclusItems', inclusItems);
    updateArrayDisplay('nonInclusItems', nonInclusItems);
});

// Initialiser les écouteurs d'événements
function initEventListeners() {
    form.addEventListener('submit', handleSubmit);
    resetBtn.addEventListener('click', resetForm);
    
    document.getElementById('addInclus').addEventListener('click', 
        () => addArrayItem('inclusInput', inclusItems, 'inclusItems'));
    
    document.getElementById('addNonInclus').addEventListener('click', 
        () => addArrayItem('nonInclusInput', nonInclusItems, 'nonInclusItems'));
    
    document.getElementById('addPhotoUrl').addEventListener('click', addPhotoUrl);
    document.getElementById('photoFiles').addEventListener('change', handlePhotoFiles);
    document.getElementById('prix').addEventListener('input', validatePrice);
}

// Gérer la soumission du formulaire
async function handleSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enregistrement...';
    
    try {
        const excursionData = getFormData();
        const uploadedUrls = await uploadPhotoFiles();
        
        // Combiner les URLs uploadées avec les URLs directes
        excursionData.photos = [...uploadedUrls, ...photos];
        
        // Vérifier qu'on a au moins 3 photos
        if (excursionData.photos.length < 3) {
            throw new Error('Au moins 3 photos sont requises');
        }
        
        // Ajouter les timestamps et la disponibilité
        const now = Timestamp.now();
        excursionData.createdAt = now;
        excursionData.updatedAt = now;
        excursionData.disponible = true;
        
        // Enregistrer dans Firestore
        await addDoc(collection(db, "excursions"), excursionData);
        
        showSuccessMessage();
        resetForm();
        
    } catch (error) {
        console.error("Erreur:", error);
        alert(`Erreur: ${error.message}`);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Enregistrer l\'excursion';
    }
}

// Valider le formulaire
function validateForm() {
    let isValid = true;
    
    // Cacher toutes les erreurs
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    
    // Champs obligatoires
    const requiredFields = [
        { id: 'titre', errorId: 'errorTitre' },
        { id: 'typeExcursion', errorId: 'errorTypeExcursion' },
        { id: 'description', errorId: 'errorDescription' },
        { id: 'region', errorId: 'errorRegion' },
        { id: 'duree', errorId: 'errorDuree' }
    ];
    
    requiredFields.forEach(field => {
        const value = document.getElementById(field.id).value.trim();
        if (!value) {
            showError(field.errorId, 'Ce champ est obligatoire.');
            isValid = false;
        }
    });
    
    // Validation du prix
    if (!validatePrice()) isValid = false;
    
    // Validation des photos
    const totalPhotos = photos.length + photoFiles.length;
    if (totalPhotos < 3) {
        showError('errorPhotos', 'Au moins 3 photos sont requises.');
        isValid = false;
    }
    
    return isValid;
}

// Valider le prix
function validatePrice() {
    const prixInput = document.getElementById('prix');
    const prix = parseFloat(prixInput.value);
    
    if (isNaN(prix) || prix < 0) {
        showError('errorPrix', 'Le prix doit être un nombre positif.');
        return false;
    }
    
    document.getElementById('errorPrix').style.display = 'none';
    return true;
}

// Afficher une erreur
function showError(errorId, message) {
    const errorElement = document.getElementById(errorId);
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

// Récupérer les données du formulaire
function getFormData() {
    return {
        titre: document.getElementById('titre').value.trim(),
        description: document.getElementById('description').value.trim(),
        typeExcursion: document.getElementById('typeExcursion').value,
        region: document.getElementById('region').value.trim(),
        duree: document.getElementById('duree').value.trim(),
        prix: parseFloat(document.getElementById('prix').value),
        badge: document.getElementById('badge').value.trim(),
        badgeDisponible: document.getElementById('badgeDisponible').checked,
        programme: document.getElementById('programme').value.trim(),
        inclus: [...inclusItems],
        nonInclus: [...nonInclusItems],
        lieuDepart: document.getElementById('lieuDepart').value.trim(),
        langue: Array.from(document.getElementById('langue').selectedOptions).map(option => option.value),
        capaciteMax: document.getElementById('capaciteMax').value ? 
            parseInt(document.getElementById('capaciteMax').value) : null
    };
}

// Uploader les fichiers photo
async function uploadPhotoFiles() {
    const uploadedUrls = [];
    
    for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        
        try {
            // Créer une référence unique
            const fileName = `excursions/${Date.now()}_${file.name}`;
            const storageRef = ref(storage, fileName);
            
            // Uploader le fichier
            await uploadBytes(storageRef, file);
            
            // Récupérer l'URL
            const downloadURL = await getDownloadURL(storageRef);
            uploadedUrls.push(downloadURL);
            
        } catch (error) {
            console.error("Erreur upload:", error);
            throw new Error(`Erreur avec l'image ${file.name}`);
        }
    }
    
    return uploadedUrls;
}

// Afficher le message de succès
function showSuccessMessage() {
    successMessage.style.display = 'block';
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 5000);
}

// Réinitialiser le formulaire
function resetForm() {
    form.reset();
    photos = [];
    inclusItems = [];
    nonInclusItems = [];
    photoFiles = [];
    
    updateArrayDisplay('inclusItems', inclusItems);
    updateArrayDisplay('nonInclusItems', nonInclusItems);
    updatePhotoPreview();
    
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
}

// Ajouter un élément à un tableau
function addArrayItem(inputId, array, displayId) {
    const input = document.getElementById(inputId);
    const value = input.value.trim();
    
    if (value) {
        array.push(value);
        updateArrayDisplay(displayId, array);
        input.value = '';
    }
}

// Mettre à jour l'affichage d'un tableau
function updateArrayDisplay(displayId, array) {
    const displayElement = document.getElementById(displayId);
    
    if (array.length === 0) {
        displayElement.innerHTML = '<div style="color: #7f8c8d; font-style: italic;">Aucun élément</div>';
        return;
    }
    
    displayElement.innerHTML = array.map((item, index) => `
        <div class="array-item">
            ${item}
            <button type="button" class="remove-item" onclick="removeArrayItem(${index}, '${displayId}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

// Fonction globale pour supprimer un élément
window.removeArrayItem = function(index, displayId) {
    if (displayId === 'inclusItems') {
        inclusItems.splice(index, 1);
        updateArrayDisplay('inclusItems', inclusItems);
    } else if (displayId === 'nonInclusItems') {
        nonInclusItems.splice(index, 1);
        updateArrayDisplay('nonInclusItems', nonInclusItems);
    } else if (displayId === 'photoPreview') {
        photos.splice(index, 1);
        updatePhotoPreview();
    }
};

// Ajouter une photo par URL
function addPhotoUrl() {
    const input = document.getElementById('photoUrlInput');
    const url = input.value.trim();
    
    if (url) {
        if (isValidImageUrl(url)) {
            photos.push(url);
            updatePhotoPreview();
            input.value = '';
        } else {
            alert('URL d\'image invalide');
        }
    }
}

// Valider une URL d'image
function isValidImageUrl(url) {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url) || url.startsWith('data:image');
}

// Gérer les fichiers de photos
function handlePhotoFiles(e) {
    const files = e.target.files;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
            alert(`"${file.name}" n'est pas une image`);
            continue;
        }
        
        // Ajouter aux fichiers à uploader
        photoFiles.push(file);
        
        // Prévisualisation
        const reader = new FileReader();
        reader.onload = function(e) {
            photos.push(e.target.result); // Data URL pour prévisualisation
            updatePhotoPreview();
        };
        reader.readAsDataURL(file);
    }
}

// Mettre à jour la prévisualisation des photos
function updatePhotoPreview() {
    const previewElement = document.getElementById('photoPreview');
    
    if (photos.length === 0) {
        previewElement.innerHTML = '<div style="grid-column: 1/-1; color: #7f8c8d;">Aucune photo</div>';
        return;
    }
    
    previewElement.innerHTML = photos.map((photo, index) => `
        <div class="photo-item">
            <img src="${photo}" alt="Photo ${index + 1}">
            <button type="button" class="photo-remove" onclick="removeArrayItem(${index}, 'photoPreview')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}