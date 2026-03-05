// =============================================
// NAVIGATION MANAGER
// =============================================
class NavigationManager {
    constructor() {
        this.navButtons = document.querySelectorAll('.nav-btn');
        this.sections = document.querySelectorAll('.section');
        this.currentSection = this.sections[0] || null;
        this.init();
    }

    init() {
        this.showSection(this.currentSection?.id);
        this.navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.target;
                this.switchToSection(target);
            });
        });
    }

    switchToSection(sectionId) {
        if (!sectionId) return;
        this.sections.forEach(sec => sec.style.display = 'none');
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.style.display = 'block';
            this.currentSection = targetSection;
        }
    }

    showSection(sectionId) {
        this.sections.forEach(sec => {
            sec.style.display = sec.id === sectionId ? 'block' : 'none';
        });
    }
}

// =============================================
// SECTIONS MANAGER
// =============================================
class SectionsManager {

    // --- ANNONCES ---
    static loadAnnonces() {
        const container = document.querySelector('.annonces-grid');
        if (!container) return;
        const annonces = [
            { id: 'ANN001', title: 'Appartement à Dakar' },
            { id: 'ANN002', title: 'Villa à Saly' }
        ];

        container.innerHTML = '';
        annonces.forEach(ann => {
            const card = document.createElement('div');
            card.classList.add('annonce-card');
            card.innerHTML = `
                <h4>${ann.title}</h4>
                <button class="btn btn-primary" onclick="SectionsManager.editAnnonce('${ann.id}')">Modifier</button>
                <button class="btn btn-secondary" onclick="SectionsManager.deleteAnnonce('${ann.id}')">Supprimer</button>
            `;
            container.appendChild(card);
        });
    }

    static editAnnonce(id) {
        window.selectedAnnonceId = id;
        alert(`Edition annonce ${id} (à implémenter Firebase)`);
    }

    static deleteAnnonce(id) {
        if (confirm(`Voulez-vous vraiment supprimer l'annonce ${id} ?`)) {
            alert(`Annonce ${id} supprimée !`);
            SectionsManager.loadAnnonces();
        }
    }

    // --- RESERVATIONS ---
    static loadReservations() {
        const container = document.querySelector('.reservations-container');
        if (!container) return;
        const reservations = [
            { id: 'RES001', client: 'Moussa Diop' },
            { id: 'RES002', client: 'Aminata Ndiaye' }
        ];

        container.innerHTML = '';
        reservations.forEach(res => {
            const item = document.createElement('p');
            item.textContent = `Réservation #${res.id} - ${res.client}`;
            container.appendChild(item);
        });
    }

    // --- WALLET ---
    static loadWallet() {
        const el = document.getElementById('wallet-balance');
        if (el) el.textContent = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(450000);
    }

    // --- SUPPORT ---
    static setupSupportForm() {
        const form = document.getElementById('support-form');
        if (!form) return;
        form.onsubmit = e => {
            e.preventDefault();
            alert('Message envoyé au support !');
            form.reset();
        };
    }

    // --- PROFIL AGENCE ---
    static loadProfil() {
        const profilData = {
            name: 'Agence Dalal',
            secteur: 'Tourisme',
            description: 'Agence spécialisée dans les excursions au Sénégal',
            website: 'https://www.agencedalal.sn',
            registration: '123456789',
            email: 'contact@agencedalal.sn',
            phone: '+221 77 123 45 67',
            phone2: '+221 78 765 43 21',
            whatsapp: '+221 77 123 45 67',
            address: 'Rue de l’Exemple, Dakar',
            city: 'Dakar',
            region: 'Dakar',
            country: 'Sénégal',
            status: 'Active',
            memberSince: 'Janvier 2024',
            stats: { annonces: 5, reservations: 10, clients: 8 },
            horaires: [
                { day: 'Lundi', open: '08:00', close: '18:00' },
                { day: 'Mardi', open: '08:00', close: '18:00' },
                { day: 'Mercredi', open: '08:00', close: '18:00' },
                { day: 'Jeudi', open: '08:00', close: '18:00' },
                { day: 'Vendredi', open: '08:00', close: '18:00' },
                { day: 'Samedi', open: '09:00', close: '15:00' },
                { day: 'Dimanche', open: 'Fermé', close: '' },
            ],
            socials: {
                facebook: 'https://facebook.com/agencedalal',
                instagram: 'https://instagram.com/agencedalal',
                twitter: 'https://twitter.com/agencedalal'
            }
        };

        // --- Remplir infos profil ---
        document.getElementById('profil-agency-name').textContent = profilData.name;
        document.getElementById('profil-secteur').textContent = profilData.secteur;
        document.getElementById('profil-description').textContent = profilData.description;
        document.getElementById('website-link').href = profilData.website;
        document.getElementById('website-link').textContent = profilData.website;
        document.getElementById('profil-registration').textContent = profilData.registration;
        document.getElementById('profil-email').textContent = profilData.email;
        document.getElementById('profil-phone').textContent = profilData.phone;
        document.getElementById('profil-phone2').textContent = profilData.phone2;
        document.getElementById('profil-whatsapp').textContent = profilData.whatsapp;
        document.getElementById('profil-address').textContent = profilData.address;
        document.getElementById('profil-city').textContent = profilData.city;
        document.getElementById('profil-region').textContent = profilData.region;
        document.getElementById('profil-country').textContent = profilData.country;
        document.getElementById('profil-status').innerHTML = `<span class="status-badge status-active">${profilData.status}</span> - Membre depuis ${profilData.memberSince}`;

        document.getElementById('mini-annonces').textContent = profilData.stats.annonces;
        document.getElementById('mini-reservations').textContent = profilData.stats.reservations;
        document.getElementById('mini-clients').textContent = profilData.stats.clients;

        // --- Horaires ---
        const horairesContainer = document.getElementById('horaires-container');
        horairesContainer.innerHTML = '';
        profilData.horaires.forEach(h => {
            const div = document.createElement('div');
            div.className = 'horaire-item';
            div.textContent = `${h.day}: ${h.open}${h.close ? ' - ' + h.close : ''}`;
            horairesContainer.appendChild(div);
        });

        // --- Réseaux sociaux ---
        const socialContainer = document.getElementById('social-links');
        socialContainer.innerHTML = '';
        for (const [key, url] of Object.entries(profilData.socials)) {
            const a = document.createElement('a');
            a.href = url;
            a.target = '_blank';
            a.innerHTML = `<i class="fab fa-${key}"></i>`;
            socialContainer.appendChild(a);
        }

        // --- Gestion édition profil ---
        const editBtn = document.getElementById('edit-profil-btn');
        const editFormContainer = document.getElementById('edit-profil-form');
        const cancelBtn = document.getElementById('cancel-edit-profil');
        const profilForm = document.getElementById('profil-form');

        editBtn.onclick = () => {
            editFormContainer.style.display = 'block';
            window.navManager.showSection('section-profil'); // reste sur profil
            // Pré-remplissage
            document.getElementById('edit-agency-name').value = profilData.name;
            document.getElementById('edit-agency-secteur').value = profilData.secteur.toLowerCase();
            document.getElementById('edit-agency-description').value = profilData.description;
            document.getElementById('edit-agency-website').value = profilData.website;
            document.getElementById('edit-agency-registration').value = profilData.registration;
            document.getElementById('edit-agency-email').value = profilData.email;
            document.getElementById('edit-agency-phone').value = profilData.phone;
            document.getElementById('edit-agency-phone2').value = profilData.phone2;
            document.getElementById('edit-agency-whatsapp').value = profilData.whatsapp;
            document.getElementById('edit-agency-address').value = profilData.address;
            document.getElementById('edit-agency-city').value = profilData.city;
            document.getElementById('edit-agency-region').value = profilData.region.toLowerCase();
        };

        cancelBtn.onclick = () => {
            editFormContainer.style.display = 'none';
        };

        profilForm.onsubmit = e => {
            e.preventDefault();
            // Mise à jour simulation
            alert('Profil mis à jour avec succès !');
            editFormContainer.style.display = 'none';
            SectionsManager.loadProfil(); // recharge les données
        };
    }
}

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    window.navManager = new NavigationManager();
    SectionsManager.loadAnnonces();
    SectionsManager.loadReservations();
    SectionsManager.loadWallet();
    SectionsManager.setupSupportForm();
    SectionsManager.loadProfil();
});


