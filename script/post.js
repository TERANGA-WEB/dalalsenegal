
// ============================
// Firebase modules (version 11)
// ============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// ============================
// Configuration Firebase
// ============================
const firebaseConfig = {
    apiKey: "AIzaSyBcjjuX3qK1yN-Z-kp7uWmC5sUsetoMTFo",
    authDomain: "studio-6360464294-56d02.firebaseapp.com",
    projectId: "studio-6360464294-56d02",
    storageBucket: "studio-6360464294-56d02.appspot.com",
    messagingSenderId: "528522157907",
    appId: "1:528522157907:web:320c884bbf85e3bf09cba6"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
console.log("🔥 Firebase Firestore initialisé");

// ============================
// Tableaux pour images
// ============================
let lieuxImages = [];
let restaurantsImages = [];
let festivalsImages = [];

// ============================
// Navigation entre sections
// ============================
document.addEventListener('DOMContentLoaded', function() {
    console.log('Script Dalal Senegal Admin chargé');
    
    // Éléments DOM
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link');
    const sectionBtns = document.querySelectorAll('.section-btn');
    const backBtns = document.querySelectorAll('.back-btn');
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const closeMenu = document.querySelector('.close-menu');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav .nav-link');
    
    // Navigation entre sections
    function showSection(sectionId) {
        console.log('Changement vers la section:', sectionId);
        
        // Masquer toutes les sections
        sections.forEach(section => {
            section.classList.remove('active');
        });
        
        // Afficher la section cible
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            console.log('Section affichée:', sectionId);
            
            // Scroll vers le haut de la section
            setTimeout(() => {
                targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        } else {
            console.error('Section non trouvée:', sectionId);
        }
        
        // Mettre à jour la navigation active
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === sectionId) {
                link.classList.add('active');
            }
        });
        
        // Fermer le menu mobile si ouvert
        mobileNav.classList.remove('active');
    }
    
    // Gestion des clics sur les liens de navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            console.log('Clic sur lien de nav, section:', sectionId);
            if (sectionId) {
                showSection(sectionId);
            }
        });
    });
    
    // Gestion des boutons de la section home
    sectionBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            console.log('Clic sur bouton de section, section:', sectionId);
            if (sectionId) {
                // Masquer la section home et afficher le formulaire sélectionné
                document.getElementById('home').classList.remove('active');
                showSection(sectionId);
            }
        });
    });
    
    // Gestion des boutons de retour
    backBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            console.log('Clic sur bouton retour, section:', sectionId);
            if (sectionId) {
                // Masquer la section actuelle et revenir à l'accueil
                sections.forEach(section => {
                    section.classList.remove('active');
                });
                document.getElementById(sectionId).classList.add('active');
                
                // Mettre à jour la navigation
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('data-section') === sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
    
    // Menu mobile
    menuToggle.addEventListener('click', function() {
        mobileNav.classList.add('active');
        console.log('Menu mobile ouvert');
    });
    
    closeMenu.addEventListener('click', function() {
        mobileNav.classList.remove('active');
        console.log('Menu mobile fermé');
    });
    
    // Liens du menu mobile
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            console.log('Clic sur lien mobile, section:', sectionId);
            if (sectionId) {
                // Si on clique sur un lien autre que l'accueil, masquer l'accueil
                if (sectionId !== 'home') {
                    document.getElementById('home').classList.remove('active');
                }
                showSection(sectionId);
            }
        });
    });
    
    // Initialiser l'upload d'images pour chaque formulaire
    setupImageUpload('upload-lieu-area', 'photos-lieu', 'preview-lieu-container', lieuxImages);
    setupImageUpload('upload-restaurant-area', 'photos-restaurant', 'preview-restaurant-container', restaurantsImages);
    setupImageUpload('upload-festival-area', 'photos-festival', 'preview-festival-container', festivalsImages);
    
    // Gestion de la soumission des formulaires
    setupForm("form-lieu", lieuxImages, getLieuData, "lieux");
    setupForm("form-restaurant", restaurantsImages, getRestaurantData, "restaurants");
    setupForm("form-festival", festivalsImages, getFestivalData, "festivals");
    
    // Bouton de retour dans la confirmation
    document.querySelector('#confirmation .btn').addEventListener('click', function(e) {
        e.preventDefault();
        sections.forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById('home').classList.add('active');
        
        // Mettre à jour la navigation
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === 'home') {
                link.classList.add('active');
            }
        });
    });
    
    // Réinitialisation des formulaires
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('reset', function() {
            const previewContainer = this.querySelector('.preview-container');
            if (previewContainer) {
                previewContainer.innerHTML = '';
            }
            console.log('Formulaire réinitialisé');
        });
    });
    
    // Animation des boutons au chargement
    setTimeout(() => {
        const homeButtons = document.querySelectorAll('.buttons-container .btn');
        homeButtons.forEach((btn, index) => {
            btn.style.opacity = '0';
            btn.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                btn.style.transition = 'all 0.5s ease';
                btn.style.opacity = '1';
                btn.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }, 300);
    
    // Fermer le menu mobile en cliquant à l'extérieur
    document.addEventListener('click', function(e) {
        if (mobileNav.classList.contains('active') && 
            !mobileNav.contains(e.target) && 
            e.target !== menuToggle) {
            mobileNav.classList.remove('active');
        }
    });
    
    console.log('Initialisation terminée');
});

// ============================
// Cloudinary configuration
// ============================
const CLOUDINARY_CONFIG = {
    cloud_name: 'dzntegtwi',
    upload_preset: 'unsigned_auto'
};

// ============================
// Upload unique image sur Cloudinary
// ============================
async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_CONFIG.upload_preset);
    const uniqueId = `img_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    formData.append('public_id', uniqueId);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloud_name}/image/upload`, { 
        method: 'POST', 
        body: formData 
    });
    
    if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`);
    const data = await res.json();
    if (!data.secure_url) throw new Error("Pas d'URL sécurisée Cloudinary");
    return data.secure_url;
}

// ============================
// Upload multiple images
// ============================
async function uploadImagesToCloudinary(imagesArray) {
    const urls = [];
    for (let file of imagesArray) {
        try {
            const url = await uploadToCloudinary(file);
            urls.push(url);
        } catch (error) {
            console.error("Erreur upload image:", error);
            throw error;
        }
    }
    return urls;
}

// ============================
// Gestion upload images et prévisualisation
// ============================
function setupImageUpload(uploadAreaId, fileInputId, previewContainerId, imagesArray) {
    const uploadArea = document.getElementById(uploadAreaId);
    const fileInput = document.getElementById(fileInputId);
    const previewContainer = document.getElementById(previewContainerId);

    if (!uploadArea || !fileInput || !previewContainer) {
        console.error('Élément upload non trouvé:', uploadAreaId, fileInputId, previewContainerId);
        return;
    }

    uploadArea.addEventListener("click", () => fileInput.click());

    uploadArea.addEventListener("dragover", e => {
        e.preventDefault();
        uploadArea.classList.add("dragover");
    });

    uploadArea.addEventListener("dragleave", () => {
        uploadArea.classList.remove("dragover");
    });

    uploadArea.addEventListener("drop", e => {
        e.preventDefault();
        uploadArea.classList.remove("dragover");
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files, imagesArray, previewContainer);
    });

    fileInput.addEventListener("change", e => {
        const files = Array.from(e.target.files);
        handleFiles(files, imagesArray, previewContainer);
    });

    function handleFiles(files, imagesArray, previewContainer) {
        files.forEach(file => {
            if (!file.type.startsWith("image/")) {
                alert("Seules les images sont autorisées");
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                alert("Image trop lourde (max 5MB)");
                return;
            }

            imagesArray.push(file);
            const reader = new FileReader();
            reader.onload = ev => {
                const div = document.createElement("div");
                div.className = "preview-item";
                div.innerHTML = `
                    <img src="${ev.target.result}" alt="Preview">
                    <button type="button" class="preview-remove">×</button>
                `;
                div.querySelector(".preview-remove").addEventListener("click", () => {
                    const index = imagesArray.indexOf(file);
                    if (index > -1) imagesArray.splice(index, 1);
                    div.remove();
                });
                previewContainer.appendChild(div);
            };
            reader.readAsDataURL(file);
        });
        fileInput.value = "";
    }
}

// ============================
// Gestion formulaires
// ============================
function setupForm(formId, imagesArray, getFormData, collectionName) {
    const form = document.getElementById(formId);
    form.addEventListener("submit", async e => {
        e.preventDefault();

        if (imagesArray.length === 0) {
            alert("Ajoutez au moins une photo !");
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publication...';
        submitBtn.disabled = true;

        try {
            console.log(`📤 Upload de ${imagesArray.length} images sur Cloudinary...`);
            const imageUrls = await uploadImagesToCloudinary(imagesArray);
            console.log('✅ Images uploadées:', imageUrls);

            const formData = getFormData();
            formData.photos = imageUrls;
            formData.createdAt = new Date().toISOString();
            formData.updatedAt = new Date().toISOString();
            formData.status = "active";
            formData.userId = "admin";
            formData.username = "Administrateur Dalal Senegal";

            console.log(`📝 Enregistrement dans Firestore (collection: ${collectionName})...`, formData);
            await addDoc(collection(db, collectionName), formData);
            console.log('✅ Données enregistrées dans Firestore');

            // Réinitialiser le formulaire
            form.reset();
            imagesArray.length = 0;
            const previewContainer = form.querySelector('.preview-container');
            if (previewContainer) {
                previewContainer.innerHTML = "";
            }

            // Afficher la confirmation
            showConfirmation();
        } catch (err) {
            console.error("❌ Erreur publication:", err);
            alert(`Erreur lors de la publication: ${err.message}`);
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ============================
// Fonctions de récupération des données des formulaires
// ============================

// Données pour les lieux incontournables
function getLieuData() {
    return {
        nom: document.getElementById("nom-lieu").value || "",
        description: document.getElementById("description-lieu").value || "",
        localisation: document.getElementById("localisation-lieu").value || "",
        categorie: document.getElementById("categorie-lieu").value || "",
        // Champs supplémentaires pour enrichir la base
        type: "lieu",
        pays: "Sénégal",
        note: 0,
        avis: [],
        prix: 0,
        dureeVisite: "2-3 heures",
        meilleureSaison: "Toute l'année",
        acces: "Public",
        siteWeb: "",
        telephone: "",
        email: ""
    };
}

// Données pour les restaurants
function getRestaurantData() {
    return {
        nom: document.getElementById("nom-restaurant").value || "",
        description: document.getElementById("description-restaurant").value || "",
        adresse: document.getElementById("adresse-restaurant").value || "",
        specialites: document.getElementById("specialite-restaurant").value || "",
        prix: document.getElementById("prix-restaurant").value || "",
        typeCuisine: document.getElementById("type-restaurant").value || "",
        // Champs supplémentaires
        type: "restaurant",
        pays: "Sénégal",
        note: 0,
        avis: [],
        horaires: "",
        capacite: 0,
        reservations: true,
        siteWeb: "",
        telephone: "",
        email: "",
        services: ["Service en salle"]
    };
}

// Données pour les festivals
function getFestivalData() {
    return {
        nom: document.getElementById("nom-festival").value || "",
        description: document.getElementById("description-festival").value || "",
        dateDebut: document.getElementById("date-debut-festival").value || "",
        dateFin: document.getElementById("date-fin-festival").value || "",
        lieu: document.getElementById("lieu-festival").value || "",
        typeEvenement: document.getElementById("type-festival").value || "",
        // Champs supplémentaires
        type: "festival",
        pays: "Sénégal",
        note: 0,
        avis: [],
        prixEntree: 0,
        publicCible: "Tout public",
        organisateur: "",
        siteWeb: "",
        telephone: "",
        email: "",
        artistes: [],
        programme: ""
    };
}

// ============================
// Fonction d'affichage de confirmation
// ============================
function showConfirmation() {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById('confirmation').classList.add('active');
}