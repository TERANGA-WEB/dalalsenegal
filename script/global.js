const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const safeJsonParse = (s, fallback = null) => {
    try { return JSON.parse(s); } catch (e) { return fallback; }
};

/* ======================================================
   GESTIONNAIRE D'ÉTAT UTILISATEUR
   - Le bouton `.mobile-login` disparaît complètement après login
   ====================================================== */
class UserManager {
    constructor(storageKey = 'dalalpro_user') {
        this.storageKey = storageKey;
        this.currentUser = null;
        this._boundOnStorage = this._onStorageEvent.bind(this);
        this.init();
    }

    init() {
        this.loadUserFromStorage();
        this.updateMobileLogin(); // appliqué au chargement
        window.addEventListener('storage', this._boundOnStorage);
    }

    _onStorageEvent(e) {
        if (e.key === this.storageKey) {
            this.loadUserFromStorage();
            this.updateMobileLogin();
        }
    }

    loadUserFromStorage() {
        const raw = localStorage.getItem(this.storageKey);
        this.currentUser = raw ? safeJsonParse(raw, null) : null;
    }

    login(userData = {}) {
        try {
            this.currentUser = userData;
            localStorage.setItem(this.storageKey, JSON.stringify(userData));
            this.updateMobileLogin();
            this.showLoginFeedback(userData);
        } catch (err) {
            console.error('UserManager.login error', err);
        }
    }

    logout() {
        try {
            this.currentUser = null;
            localStorage.removeItem(this.storageKey);
            this.updateMobileLogin();
            this.showLogoutFeedback();
        } catch (err) {
            console.error('UserManager.logout error', err);
        }
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    getFirstName() {
        if (!this.currentUser) return '';
        return this.currentUser.prenom || this.currentUser.firstName || this.currentUser.name || '';
    }

    /* --------------------------------------------------
       ✅ PARTIE CRITIQUE - SEUL `.mobile-login` EST MODIFIÉ
       - Le bouton disparaît complètement après login
       -------------------------------------------------- */
    updateMobileLogin() {
        const mobileLogin = document.querySelector('.mobile-login');
        if (!mobileLogin) return;

        if (this.isLoggedIn()) {
            // Supprime complètement le bouton et son icône
            mobileLogin.remove();
        } else {
            // Rétablir l'état "invite"
            mobileLogin.innerHTML = `<i class="fas fa-circle-user" aria-hidden="true"></i>`;
            mobileLogin.setAttribute('data-logged', 'false');
            mobileLogin.removeAttribute('title');
            mobileLogin.classList.remove('logged-in');
            if (!mobileLogin.getAttribute('href')) {
                mobileLogin.setAttribute('href', 'identification.html');
            }
        }
    }

    showLoginFeedback(userData) {
        console.log(`Utilisateur connecté: ${this.getFirstName() || userData.email || ''}`);
    }

    showLogoutFeedback() {
        console.log('Utilisateur déconnecté');
    }
}

/* Instanciation globale (accessible par les autres scripts) */
if (!window.dalalProAuth) {
    window.dalalProAuth = new UserManager();
}


// ============================================
// DALAL PRO - MENU BURGER (CORRIGÉ)
// ============================================

function initMenuBurger() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.mobile-overlay');
    const closeBtn = document.querySelector('.close-menu');

    if (!toggle || !nav) return;

    // Ouvrir le menu
    const openMenu = () => {
        nav.removeAttribute('hidden');
        if (overlay) overlay.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
    };

    // Fermer le menu
    const closeMenu = () => {
        nav.setAttribute('hidden', '');
        if (overlay) overlay.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
    };

    // Basculer au clic sur le bouton principal
    toggle.addEventListener('click', () => {
        nav.hasAttribute('hidden') ? openMenu() : closeMenu();
    });

    // Fermeture via le bouton de fermeture interne
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);

    // Fermeture via l'overlay
    if (overlay) overlay.addEventListener('click', closeMenu);

    // Fermeture lors du clic sur un lien du menu
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Initialiser l'attribut ARIA s'il est absent
    if (!toggle.hasAttribute('aria-expanded')) {
        toggle.setAttribute('aria-expanded', 'false');
    }
}

// Appel automatique si ce script est chargé seul
document.addEventListener('DOMContentLoaded', initMenuBurger);




/* ======================================================
   AJUSTEMENT AFFICHAGE DES CARDS (services)
   ====================================================== */
function adjustServiceCards() {
    const sections = $$('.services');
    const screenWidth = window.innerWidth;

    sections.forEach(section => {
        const cards = Array.from(section.querySelectorAll('.service-card'));
        cards.forEach(card => { card.style.display = ''; });

        if (screenWidth < 768) {
            for (let i = 1; i < cards.length; i++) cards[i].style.display = 'none';
        } else if (screenWidth >= 768 && screenWidth < 1024) {
            for (let i = 2; i < cards.length; i++) cards[i].style.display = 'none';
        }
    });
}

/* ======================================================
   CLOUDINARY HELPER
   ====================================================== */
function initCloudinaryHelpers() {
    if (window.cloudinary && typeof window.cloudinary.Cloudinary === 'function') {
        try {
            const cld = new cloudinary.Cloudinary({ cloud: { cloudName: "dzntegtwi" } });
            window.createOptimizedImage = (publicID, elementId, width = 1200) => {
                const img = cld.image(publicID);
                img.format("auto").quality("auto").resize("fill", { width });
                const url = img.toURL();
                const el = document.getElementById(elementId);
                if (el) el.src = url;
            };
        } catch (e) { console.warn('Cloudinary init warning', e); }
    } else {
        window.createOptimizedImage = function () { console.warn('createOptimizedImage: Cloudinary non chargé'); };
    }
}

/* ======================================================
   INITIALISATION GLOBALE
   ====================================================== */
function initGlobalScripts() {
    initMenuBurger();
    adjustServiceCards();
    window.addEventListener('resize', debounce(adjustServiceCards, 150));
    initCloudinaryHelpers();

    if (window.dalalProAuth && typeof window.dalalProAuth.updateMobileLogin === 'function') {
        window.dalalProAuth.updateMobileLogin();
    }

    document.addEventListener('click', (e) => {
        const openDropdowns = $$('.user-dropdown.show');
        openDropdowns.forEach(dd => {
            if (!e.target.closest('.user-menu') && !e.target.closest('.user-dropdown')) dd.classList.remove('show');
        });
    });

    console.log('🚀 Scripts globaux Dalal Pro chargés');
}

/* ======================================================
   DÉBOUNCE
   ====================================================== */
function debounce(fn, wait = 100) {
    let t;
    return function (...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
    };
}

/* ======================================================
   MISE EN PLACE AU CHARGEMENT
   ====================================================== */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobalScripts);
} else {
    initGlobalScripts();
}

/* ======================================================
   LA PARTIE DE CHANGEMENT DE LANG
   ====================================================== */
// ================================
// Détection de langue et traduction automatique
// ================================

document.addEventListener("DOMContentLoaded", () => {
    // 1️⃣ Détecter la langue du navigateur
    let userLang = navigator.language || navigator.userLanguage; 
    userLang = userLang.substring(0, 2).toLowerCase();

    // 2️⃣ Vérifier si la langue est supportée
    const supportedLanguages = ["fr", "en", "es", "ar"];
    if (!supportedLanguages.includes(userLang)) userLang = "fr"; // langue par défaut

    // 3️⃣ Charger le JSON correspondant
    loadLanguage(userLang);
});

// Fonction pour charger le fichier JSON de langue
async function loadLanguage(lang) {
    try {
        const response = await fetch(`lang/${lang}.json`);
        if (!response.ok) throw new Error("Impossible de charger le fichier JSON");
        const data = await response.json();
        applyLanguage(data);
    } catch (error) {
        console.error("Erreur lors du chargement de la langue :", error);
    }
}

// Fonction pour appliquer les textes aux éléments HTML
function applyLanguage(data) {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const keys = el.getAttribute('data-i18n').split('.');
        let value = data;
        keys.forEach(k => value = value[k]);
        if (value) el.textContent = value;
    });
}


// LA PARTIE TRADUCTION //
// global.js - AJOUTEZ CE CODE AU DÉBUT

class I18n {
    constructor() {
        this.currentLang = 'fr';
        this.translations = {};
        this.initialized = false;
    }
    
    async loadLanguage(lang) {
        try {
            const response = await fetch(`/lang/${lang}.json`);
            this.translations = await response.json();
            this.currentLang = lang;
            this.applyTranslations();
            this.initialized = true;
            console.log(`🌍 Langue ${lang} chargée avec succès`);
        } catch (error) {
            console.error('Erreur chargement langue:', error);
            // Fallback: utiliser les textes par défaut
            this.initialized = false;
        }
    }
    
    applyTranslations() {
        if (!this.initialized) return;
        
        // 1. Texte normal (data-i18n)
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const value = this.getTranslation(key);
            if (value && value !== key) {
                element.textContent = value;
            }
        });
        
        // 2. Placeholders (data-i18n-placeholder)
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const value = this.getTranslation(key);
            if (value && value !== key) {
                element.placeholder = value;
            }
        });
        
        // 3. Alt text (data-i18n-alt)
        document.querySelectorAll('[data-i18n-alt]').forEach(element => {
            const key = element.getAttribute('data-i18n-alt');
            const value = this.getTranslation(key);
            if (value && value !== key) {
                element.alt = value;
            }
        });
        
        // 4. Title (data-i18n-title)
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const value = this.getTranslation(key);
            if (value && value !== key) {
                element.title = value;
            }
        });
        
        // 5. Options des selects
        document.querySelectorAll('select option[data-i18n]').forEach(option => {
            const key = option.getAttribute('data-i18n');
            const value = this.getTranslation(key);
            if (value && value !== key) {
                option.textContent = value;
            }
        });
    }
    
    getTranslation(key) {
        // Naviguer dans l'objet translations avec la clé
        return key.split('.').reduce((obj, k) => obj && obj[k], this.translations) || key;
    }
    
    // Méthode pour changer de langue
    async changeLanguage(lang) {
        await this.loadLanguage(lang);
        // Sauvegarder la préférence
        localStorage.setItem('preferredLanguage', lang);
    }
}

// Initialiser l'i18n automatiquement
document.addEventListener('DOMContentLoaded', function() {
    window.i18n = new I18n();
    
    // Récupérer la langue préférée ou utiliser 'fr' par défaut
    const preferredLang = localStorage.getItem('preferredLanguage') || 'fr';
    
    // Attendre que le DOM soit prêt
    setTimeout(() => {
        window.i18n.loadLanguage(preferredLang);
    }, 100);
});

// Exposer la méthode pour changer de langue (utile pour un sélecteur)
window.changeLanguage = function(lang) {
    if (window.i18n) {
        window.i18n.changeLanguage(lang);
    }
};






///////////     LOPTIMISATION DES IMAGES          ////////////////

function optimizeCloudinary(url, options = {}) { 
  if (!url || !url.includes("res.cloudinary.com")) return url;
  const { width = 600, quality = "eco", crop = "limit", forceWebp = false } = options;
  const format = forceWebp ? "f_webp," : "f_auto,";
  return url.replace("/upload/", `/upload/${format}q_auto:${quality},w_${width},c_${crop}/`);
}

// Exemple : forcer WebP
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("img[data-raw]").forEach(img => {
    img.src = optimizeCloudinary(img.dataset.raw, { width: img.clientWidth || 600, forceWebp: true });
  });
});