// ==========================
// DALAL SÉNÉGAL - SCRIPTS COMBINÉS (FINAL)
// ==========================

// 🔹 1️⃣ Initialisation Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, getDocs, doc, getDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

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

console.log("🟢 Firebase initialisé");

// 🔹 2️⃣ Fonction pour créer les étoiles
function createStars(rating = 0) {
    const maxStars = 5;
    let starsHTML = '';
    for (let i = 1; i <= maxStars; i++) {
        starsHTML += `<i class="fas fa-star${i <= rating ? '' : '-half-alt'}"></i>`;
    }
    return `<div class="rating-stars">${starsHTML}</div>`;
}
// 🔹 3️⃣ Fonction pour créer une carte (restaurants, lieux, festivals, découvertes)
function createCard(data, type) {
    const div = document.createElement('div');
    div.classList.add('service-card');

    const photo = data.photos && data.photos.length > 0 ? data.photos[0] : '/image/default.jpg';
    const rating = data.note || 4;

    // Déterminer le lien "Voir plus" selon la section
    let voirPlusLink = "#";
    if (type === "restaurants") voirPlusLink = "restaurant.html";
    else if (type === "lieux") voirPlusLink = "lieux.html";
    else if (type === "festivals") voirPlusLink = "festival.html";

    div.innerHTML = `
        <div class="card-image">
            <img src="${photo}" alt="${data.nom}">
        </div>
        <div class="card-content">
            <h3>${data.nom}</h3>
            ${createStars(rating)}
            <p>${data.description ? data.description.substring(0, 80) + "..." : ""}</p>
            <a href="${voirPlusLink}" class="btn-voir">Voir plus</a>
        </div>
    `;

    return div;
}


// 🔹 4️⃣ Fonction pour récupérer et afficher une collection
async function fetchAndDisplay(collectionName, containerId, maxItems = 3) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>`;

    try {
        const snapshot = await getDocs(collection(db, collectionName));
        container.innerHTML = '';

        if (snapshot.empty) {
            container.innerHTML = `<div class="no-data"><i class="fas fa-info-circle"></i> Aucune donnée disponible pour ${collectionName}</div>`;
            return;
        }

        let count = 0;
        snapshot.forEach(docSnap => {
            if (count >= maxItems) return;

            const data = docSnap.data();
            data.id = docSnap.id;
            const card = createCard(data, collectionName);
            container.appendChild(card);

            count++;
        });
    } catch (err) {
        console.error(`Erreur récupération ${collectionName}:`, err);
        container.innerHTML = `<div class="error-message"><i class="fas fa-exclamation-triangle"></i> Erreur lors du chargement de ${collectionName}</div>`;
    }
}

// 🔹 5️⃣ Charger toutes les pages principales
function loadMainPages() {
    fetchAndDisplay('restaurants', 'restaurants-grid');
    fetchAndDisplay('lieux', 'lieux-grid');
    fetchAndDisplay('festivals', 'evenements-grid');
    fetchAndDisplay('decouverte', 'decouverte-list', 6); // plus d'items pour découverte
}

// 🔹 6️⃣ Page DÉTAILS - Récupération ID et type depuis URL
function loadDetailsPage() {
    const nomEl = document.getElementById("detail-nom");
    const categorieEl = document.getElementById("detail-categorie");
    const descEl = document.getElementById("detail-description");
    const localEl = document.getElementById("detail-localisation");
    const imagesEl = document.getElementById("detail-images");
    const visitBtn = document.getElementById("visit-map-btn");
    const backBtn = document.getElementById("back-btn");

    if (!nomEl) return;

    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");
    const type = urlParams.get("type");

    if (!id || !type) {
        alert("⚠️ Données manquantes ou URL invalide !");
        return;
    }

    backBtn.addEventListener("click", () => window.history.back());

    function createImageSlider(images) {
        imagesEl.innerHTML = "";
        if (!images || images.length === 0) {
            imagesEl.innerHTML = `<p style="color:#777;">Aucune image disponible</p>`;
            return;
        }

        let current = 0;
        const img = document.createElement("img");
        img.src = images[current];
        img.alt = "Image du lieu";
        img.style.width = "100%";
        img.style.borderRadius = "8px";
        imagesEl.appendChild(img);

        if (images.length > 1) {
            const prev = document.createElement("button");
            prev.textContent = "<";
            prev.className = "slider-btn prev-btn";
            const next = document.createElement("button");
            next.textContent = ">";
            next.className = "slider-btn next-btn";
            imagesEl.appendChild(prev);
            imagesEl.appendChild(next);

            prev.addEventListener("click", () => {
                current = (current - 1 + images.length) % images.length;
                img.src = images[current];
            });

            next.addEventListener("click", () => {
                current = (current + 1) % images.length;
                img.src = images[current];
            });
        }
    }

    async function loadDetails() {
        try {
            const docRef = doc(db, type, id);
            const snap = await getDoc(docRef);

            if (!snap.exists()) {
                nomEl.textContent = "⚠️ Document introuvable";
                return;
            }

            const data = snap.data();
            nomEl.textContent = data.nom || "Nom indisponible";
            categorieEl.textContent = data.typeCuisine || data.type || "—";
            descEl.textContent = data.description || "Aucune description fournie.";
            localEl.textContent = data.adresse || data.localisation || data.lieu || "Non renseignée";

            const locText = localEl.textContent;
            if (locText) {
                visitBtn.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locText)}`;
                visitBtn.style.display = "inline-flex";
            } else {
                visitBtn.style.display = "none";
            }

            const imgs = data.images || data.photos || [];
            createImageSlider(imgs);

        } catch (err) {
            console.error("❌ Erreur Firestore :", err);
            nomEl.textContent = "Erreur lors du chargement des détails";
        }
    }

    loadDetails();
}
// Menu burger mobile
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const closeMenu = document.querySelector('.close-menu');

    if (menuToggle && mobileNav && closeMenu) {
        // Ouvrir le menu
        menuToggle.addEventListener('click', function() {
            mobileNav.classList.add('active');
            document.body.style.overflow = 'hidden'; // Empêche le scroll
        });

        // Fermer le menu avec le bouton de fermeture
        closeMenu.addEventListener('click', function() {
            mobileNav.classList.remove('active');
            document.body.style.overflow = '';
        });

        // Fermer en cliquant en dehors du menu (optionnel)
        mobileNav.addEventListener('click', function(e) {
            if (e.target === mobileNav) {
                mobileNav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        // Fermer avec la touche Échap
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
                mobileNav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
});
// 🔹 7️⃣ Initialisation selon page
document.addEventListener("DOMContentLoaded", () => {
    loadMainPages();
    loadDetailsPage();
});
