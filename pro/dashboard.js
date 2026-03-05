// ================= FIREBASE CONFIG =================
const firebaseConfig = {
    apiKey: "AIzaSyCC0iZPmkXnziS-mN0HDJXGnvbXcQ_qWGw",
    authDomain: "studio-6360464294-56d02.firebaseapp.com",
    projectId: "studio-6360464294-56d02",
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// ================= CLOUDINARY =================
const CLOUDINARY_CONFIG = {
    cloud_name: 'dzntegtwi',
    upload_preset: 'unsigned_auto',
    api_url: 'https://api.cloudinary.com/v1_1/dzntegtwi/image/upload',
    maxImages: 10,
    maxFileSize: 5 * 1024 * 1024
};

// ================= DOM ELEMENTS =================
const agencyNameDisplay = document.getElementById('agency-name-display');
const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');
const logoutBtn = document.getElementById('logout-btn');
const dateEl = document.getElementById('current-date');

// ================= AUTH =================
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = "¨parrtenaire.html";
        return;
    }

    localStorage.setItem('userEmail', user.email);

    try {
        const snap = await db.collection('partners').where('email', '==', user.email).get();
        if (!snap.empty) {
            const userData = snap.docs[0].data();
            agencyNameDisplay.textContent = userData.agencyName || "Nom de l'agence";
        }
    } catch(err) {
        console.error("Erreur Firestore:", err);
    }
});

// ================= NAVIGATION =================
navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.section;
        if(!target) return;

        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        sections.forEach(sec => {
            sec.classList.toggle('active', sec.id === `section-${target}`);
        });
    });
});

// ================= LOGOUT =================
logoutBtn.addEventListener('click', () => {
    auth.signOut().then(() => {
        window.location.href = "parrtenaire.html";
    });
});

// ================= DATE =================
if(dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
}

// ================= GESTION FORMULAIRES =================
document.addEventListener('DOMContentLoaded', async function() {
    const userEmail = localStorage.getItem('userEmail');
    
    if (!userEmail) {
        window.location.href = "login.html";
        return;
    }

    try {
        const querySnapshot = await db.collection('partners')
            .where('email', '==', userEmail)
            .limit(1)
            .get();

        if (querySnapshot.empty) return;

        const partnerDoc = querySnapshot.docs[0];
        const partner = partnerDoc.data();
        partner._id = partnerDoc.id;

        // Afficher formulaire selon activité
        const activity = partner.activity.toLowerCase();
        
        document.getElementById('form-immobilier').style.display = 'none';
        document.getElementById('form-transport').style.display = 'none';
        document.getElementById('form-services').style.display = 'none';

        if (activity.includes('transport') || activity.includes('vehicule')) {
            document.getElementById('form-transport').style.display = 'block';
            setupVehiculeForm(partner._id);
        } else if (activity.includes('immobilier')) {
            document.getElementById('form-immobilier').style.display = 'block';
            setupImmobilierForm(partner._id);
        } else if (activity.includes('service') || activity.includes('tourisme')) {
            document.getElementById('form-services').style.display = 'block';
            setupServiceForm(partner._id);
        }

    } catch (error) {
        console.error('Erreur:', error);
    }
});

// ================= UPLOAD CLOUDINARY =================
async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_CONFIG.upload_preset);
    formData.append('cloud_name', CLOUDINARY_CONFIG.cloud_name);

    try {
        const response = await fetch(CLOUDINARY_CONFIG.api_url, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Upload échoué');
        const data = await response.json();
        return data.secure_url;
    } catch (error) {
        console.error('Erreur Cloudinary:', error);
        throw error;
    }
}

async function uploadMultipleImages(files) {
    const imageUrls = [];
    
    for (let i = 0; i < files.length; i++) {
        try {
            const url = await uploadToCloudinary(files[i]);
            imageUrls.push(url);
        } catch (error) {
            console.error(`Erreur upload image ${i+1}:`, error);
        }
    }
    
    return imageUrls;
}

// ================= FORMULAIRE VÉHICULES =================
function setupVehiculeForm(userId) {
    const form = document.getElementById('form-transport');
    if (!form) return;
    
    // INIT UPLOAD IMAGES
    const uploadArea = document.getElementById('vehicule-upload-area');
    const fileInput = document.getElementById('vehicule-images');
    const previewContainer = document.getElementById('vehicule-preview');
    const imageCount = document.getElementById('vehicule-image-count');
    
    if (uploadArea && fileInput) {
        // Bouton "Ajouter des images"
        const addImageBtn = document.createElement('button');
        addImageBtn.type = 'button';
        addImageBtn.className = 'btn-add-images';
        addImageBtn.innerHTML = '<i class="fas fa-plus"></i> Ajouter des images';
        addImageBtn.style.cssText = 'background:#065f45;color:white;border:none;padding:10px 20px;border-radius:6px;cursor:pointer;margin:10px 0;';
        
        uploadArea.appendChild(addImageBtn);
        
        addImageBtn.addEventListener('click', () => fileInput.click());
        
        // Gestion fichiers
        fileInput.addEventListener('change', function(e) {
            handleFiles(e.target.files, 'vehicule');
        });
    }
    
    // GESTION SUBMIT
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Désactiver bouton
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publication en cours...';
        submitBtn.disabled = true;
        
        // Upload images
        const fileInput = document.getElementById('vehicule-images');
        let imageUrls = [];
        
        if (fileInput && fileInput.files.length > 0) {
            try {
                imageUrls = await uploadMultipleImages(fileInput.files);
                if (imageUrls.length === 0) {
                    alert('⚠️ Aucune image n\'a pu être uploadée');
                }
            } catch (error) {
                alert('❌ Erreur lors de l\'upload des images');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }
        }
        
        // Données formulaire
        const formData = {
            userId: userId,
            titre: document.getElementById('vehicule-titre').value,
            categorie: document.getElementById('vehicule-categorie').value,
            localisation: document.getElementById('vehicule-localisation').value,
            prix: parseFloat(document.getElementById('vehicule-prix').value),
            marque: document.getElementById('vehicule-marque').value,
            modele: document.getElementById('vehicule-modele').value,
            annee: parseInt(document.getElementById('vehicule-annee').value) || 0,
            carburant: document.getElementById('vehicule-carburant').value,
            transmission: document.getElementById('vehicule-transmission').value,
            places: parseInt(document.getElementById('vehicule-places').value) || 5,
            kilometrage: parseInt(document.getElementById('vehicule-kilometrage').value) || 0,
            description: document.getElementById('vehicule-description').value,
            telephone: document.getElementById('vehicule-telephone').value,
            email: document.getElementById('vehicule-email').value || '',
            photos: imageUrls,
            datePublication: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'active',
            type: 'vehicule'
        };
        
        try {
            // Sauvegarde Firestore
            await db.collection('vehicules').add(formData);
            alert('✅ Véhicule publié avec succès!');
            form.reset();
            
            // Réinitialiser images
            if (previewContainer) previewContainer.innerHTML = '';
            if (imageCount) imageCount.textContent = '0';
            
        } catch (error) {
            console.error('Erreur Firestore:', error);
            alert('❌ Erreur lors de la publication');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ================= FORMULAIRE IMMOBILIER =================
function setupImmobilierForm(userId) {
    const form = document.getElementById('form-immobilier');
    if (!form) return;
    
    // INIT UPLOAD IMAGES
    const uploadArea = document.getElementById('immobilier-upload-area');
    const fileInput = document.getElementById('immobilier-images');
    const previewContainer = document.getElementById('immobilier-preview');
    const imageCount = document.getElementById('immobilier-image-count');
    
    if (uploadArea && fileInput) {
        // Bouton "Ajouter des images"
        const addImageBtn = document.createElement('button');
        addImageBtn.type = 'button';
        addImageBtn.className = 'btn-add-images';
        addImageBtn.innerHTML = '<i class="fas fa-plus"></i> Ajouter des images';
        addImageBtn.style.cssText = 'background:#065f45;color:white;border:none;padding:10px 20px;border-radius:6px;cursor:pointer;margin:10px 0;';
        
        uploadArea.appendChild(addImageBtn);
        
        addImageBtn.addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', function(e) {
            handleFiles(e.target.files, 'immobilier');
        });
    }
    
    // GESTION SUBMIT
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publication en cours...';
        submitBtn.disabled = true;
        
        // Upload images
        const fileInput = document.getElementById('immobilier-images');
        let imageUrls = [];
        
        if (fileInput && fileInput.files.length > 0) {
            try {
                imageUrls = await uploadMultipleImages(fileInput.files);
            } catch (error) {
                alert('❌ Erreur upload images');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }
        }
        
        // Données formulaire
        const formData = {
            userId: userId,
            titre: document.getElementById('immobilier-titre').value,
            type: document.getElementById('immobilier-type').value,
            localisation: document.getElementById('immobilier-localisation').value,
            prix: parseFloat(document.getElementById('immobilier-prix').value),
            periode: document.getElementById('immobilier-periode').value,
            chambres: parseInt(document.getElementById('immobilier-chambres').value) || 1,
            sallesBain: parseInt(document.getElementById('immobilier-salles-bain').value) || 1,
            surface: parseInt(document.getElementById('immobilier-surface').value) || 0,
            etage: parseInt(document.getElementById('immobilier-etage').value) || 0,
            description: document.getElementById('immobilier-description').value,
            telephone: document.getElementById('immobilier-telephone').value,
            email: document.getElementById('immobilier-email').value || '',
            photos: imageUrls,
            datePublication: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'active',
            type: 'immobilier'
        };
        
        try {
            await db.collection('immobiliers').add(formData);
            alert('✅ Bien immobilier publié avec succès!');
            form.reset();
            
            if (previewContainer) previewContainer.innerHTML = '';
            if (imageCount) imageCount.textContent = '0';
            
        } catch (error) {
            console.error('Erreur Firestore:', error);
            alert('❌ Erreur lors de la publication');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ================= FORMULAIRE SERVICES =================
function setupServiceForm(userId) {
    const form = document.getElementById('form-services');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publication en cours...';
        submitBtn.disabled = true;
        
        const formData = {
            userId: userId,
            titre: document.getElementById('service-titre').value,
            categorie: document.getElementById('service-categorie').value,
            localisation: document.getElementById('service-localisation').value,
            prix: parseFloat(document.getElementById('service-prix').value),
            duree: document.getElementById('service-duree').value,
            description: document.getElementById('service-description').value,
            telephone: document.getElementById('service-phone').value,
            email: document.getElementById('service-email').value || '',
            datePublication: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'active',
            type: 'service'
        };
        
        try {
            await db.collection('service').add(formData);
            alert('✅ Service publié avec succès!');
            form.reset();
        } catch (error) {
            console.error('Erreur Firestore:', error);
            alert('❌ Erreur lors de la publication');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ================= GESTION FICHIERS =================
function handleFiles(files, formType) {
    if (!files || files.length === 0) return;
    
    const previewContainer = document.getElementById(`${formType}-preview`);
    const imageCount = document.getElementById(`${formType}-image-count`);
    
    if (!previewContainer || !imageCount) return;
    
    // Vérifier nombre max
    const existingCount = previewContainer.children.length;
    if (existingCount + files.length > 10) {
        alert('Maximum 10 images autorisées');
        return;
    }
    
    // Ajouter chaque fichier
    Array.from(files).forEach(file => {
        if (file.size > CLOUDINARY_CONFIG.maxFileSize) {
            alert(`Fichier ${file.name} trop volumineux (max 5MB)`);
            return;
        }
        
        // Créer preview
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button type="button" class="preview-remove" onclick="this.parentElement.remove(); updateImageCount('${formType}')">
                    <i class="fas fa-times"></i>
                </button>
            `;
            previewContainer.appendChild(previewItem);
            
            // Mettre à jour compteur
            updateImageCount(formType);
        };
        reader.readAsDataURL(file);
    });
}

// Mettre à jour compteur
function updateImageCount(formType) {
    const previewContainer = document.getElementById(`${formType}-preview`);
    const imageCount = document.getElementById(`${formType}-image-count`);
    
    if (previewContainer && imageCount) {
        const count = previewContainer.children.length;
        imageCount.textContent = count;
    }
}

// Initialiser compteurs
window.addEventListener('DOMContentLoaded', function() {
    updateImageCount('immobilier');
    updateImageCount('vehicule');
});



// /PARTIE MES ANNONES DE USER  /////////////////////////////////////
// /PARTIE MES ANNONES DE USER  /////////////////////////////////////
// /PARTIE MES ANNONES DE USER  /////////////////////////////////////
// /PARTIE MES ANNONES DE USER  /////////////////////////////////////// ================= VERSION SIMPLE ET CORRECTE =================
// Sélection du container des annonces
const annoncesGrid = document.querySelector(".annonces-grid");
const emptyState = document.getElementById("empty-annonces");

// Fonction pour créer une carte annonce
function createAnnonceCard(data, collectionName) {
    // Création du container principal
    const div = document.createElement("div");
    div.className = "annonce-card-independent"; // nouvelle classe indépendante
    div.id = `annonce-${data.id}`;

    // Contenu : image + ID + bouton sur une seule ligne
    div.innerHTML = `
        <div class="annonce-row-independent">
            <img src="${data.photos && data.photos.length > 0 ? data.photos[0] : 'default-image.jpg'}" 
                 alt="${data.titre}" class="annonce-img-independent">
            <span class="annonce-id-independent">ID: ${data.id}</span>
            <button class="annonce-btn-independent" data-id="${data.id}" data-collection="${collectionName}">Modifier</button>
        </div>
        <p class="annonce-title-independent">${data.titre}</p>
    `;

    // Gestion clic bouton Modifier
    const btn = div.querySelector(".annonce-btn-independent");
    btn.addEventListener("click", () => {
        console.log("Modifier l'annonce ID:", data.id, "Collection:", collectionName);
        // ici tu peux appeler ta fonction de modification
    });

    return div;
}

// Fonction pour récupérer les annonces d’une collection
async function getAnnoncesFromCollection(collectionName, uid) {
    try {
        const snapshot = await db.collection(collectionName).where("userId", "==", uid).get();
        const annonces = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            data.id = doc.id; // Ajoute l'id du doc
            annonces.push(data);
        });
        return annonces;
    } catch (err) {
        console.error(`Erreur récupération ${collectionName}:`, err);
        return [];
    }
}

// Fonction principale pour afficher les annonces
async function afficherMesAnnonces(uid) {
    annoncesGrid.innerHTML = ""; // vider le container
    let totalAnnonces = 0;

    const collections = ["immobiliers", "vehicules", "service"];
    for (const col of collections) {
        const annonces = await getAnnoncesFromCollection(col, uid);
        totalAnnonces += annonces.length;

        annonces.forEach(annonce => {
            const card = createAnnonceCard(annonce, col);
            annoncesGrid.appendChild(card);
        });
    }

    emptyState.style.display = totalAnnonces === 0 ? "block" : "none";
}

// Vérifier utilisateur connecté (v8)
auth.onAuthStateChanged((user) => {
    if (user) {
        afficherMesAnnonces(user.uid);
    } else {
        console.log("Utilisateur non connecté");
    }
});






// SUPPORT JS  ////////     SUPPORT JS //
// SUPPORT JS  ////////     SUPPORT JS //
// SUPPORT JS  ////////     SUPPORT JS //
// SUPPORT JS  ////////     SUPPORT JS //
// SUPPORT JS  ////////     SUPPORT JS //
document.addEventListener("DOMContentLoaded", () => {

    const supportForm = document.getElementById("support-form");

    // ⚠️ Important : vérifier que le formulaire existe
    if (!supportForm) {
        console.warn("Formulaire support non trouvé");
        return;
    }

    supportForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const agency = document.getElementById("agency-name").value.trim();
        const phone = document.getElementById("agency-phone").value.trim();
        const message = document.getElementById("support-message").value.trim();

        if (!agency || !phone || !message) {
            alert("Veuillez remplir tous les champs");
            return;
        }

        const whatsappNumber = "221785702916"; // TON NUMÉRO ADMIN

        const text = 
`🚨 Support Dalal Sénégal
🏢 Agence : ${agency}
📞 Numéro : ${phone}

📝 Message :
${message}`;

        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

        window.open(whatsappURL, "_blank");
    });

});


