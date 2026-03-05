

// la partie description    //
// la partie description    //
// // la partie description    //
     
        const restaurantsData = {
            "calebasse": {
                title: "La Calebasse",
                image: "/image/DECOUVERTE/RESTAURANT1.jpg",
                description: "Restaurant artistique avec plats sénégalais et ambiance culturelle. Un lieu unique pour découvrir la gastronomie locale dans un cadre authentique. Notre restaurant vous propose une expérience culinaire inoubliable au cœur de la culture sénégalaise, avec des plats traditionnels préparés avec des ingrédients frais et locaux. L'ambiance chaleureuse et les décorations traditionnelles vous transporteront dans l'authentique Sénégal.",
                type: "Restaurant",
                location: "Dakar, Plateau",
                coordinates: "14.6928,-17.4467",
                details: {
                    "Cuisine": "Sénégalaise traditionnelle",
                    "Ambiance": "Artistique et culturelle",
                    "Spécialités": "Thiébou dieune, Yassa poulet, Mafé",
                    "Prix": "€€ - Moyen",
                    "Horaires": "12h-15h / 19h-23h",
                    "Téléphone": "+221 33 123 45 67",
                    "Adresse": "Rue des Arts, Plateau, Dakar",
                    "Capacité": "80 personnes",
                    "Réservation": "Recommandée"
                },
                gallery: [
                    "/image/DECOUVERTE/RESTAURANT1.jpg",
                    "/image/DECOUVERTE/RESTAURANT2.jpg",
                    "/image/DECOUVERTE/RESTAURANT3.jpg",
                    "/image/DECOUVERTE/RESTAURANT4.jpg"
                ],
                reviews: [
                    {
                        name: "Marie D.",
                        rating: 5,
                        comment: "Excellente expérience ! La nourriture était délicieuse et l'ambiance authentique. Je recommande vivement !",
                        date: "15 Nov 2023"
                    },
                    {
                        name: "Paul T.",
                        rating: 4,
                        comment: "Très bon restaurant, service attentionné. Le thiebou dieune était parfait.",
                        date: "8 Nov 2023"
                    }
                ]
            },
            "lagon": {
                title: "Le Lagon 1",
                image: "/image/DECOUVERTE/RESTAURANT2.jpg",
                description: "Vue imprenable sur la mer et spécialités de fruits de mer. L'endroit idéal pour déguster des produits de la mer frais avec une vue panoramique. Notre établissement vous accueille dans un cadre exceptionnel face à l'océan, parfait pour des dîners romantiques ou des repas en famille. Les produits sont pêchés quotidiennement et préparés selon les recettes traditionnelles.",
                type: "Restaurant",
                location: "Almadies, Dakar",
                coordinates: "14.7245,-17.5059",
                details: {
                    "Cuisine": "Fruits de mer",
                    "Ambiance": "Bord de mer, romantique",
                    "Spécialités": "Plateau de fruits de mer, Poisson grillé",
                    "Prix": "€€€ - Élevé",
                    "Horaires": "12h-15h / 19h-00h",
                    "Téléphone": "+221 33 234 56 78",
                    "Adresse": "Corniche Ouest, Almadies, Dakar",
                    "Terrasse": "Avec vue sur mer",
                    "Parking": "Privé et sécurisé"
                },
                gallery: [
                    "/image/DECOUVERTE/RESTAURANT2.jpg",
                    "/image/DECOUVERTE/RESTAURANT1.jpg",
                    "/image/DECOUVERTE/RESTAURANT3.jpg"
                ],
                reviews: [
                    {
                        name: "Sophie M.",
                        rating: 5,
                        comment: "La vue est magnifique et les fruits de mer exceptionnels. Un must à Dakar !",
                        date: "20 Nov 2023"
                    }
                ]
            }
        };

        const lieuxData = {
            "lac-rose": {
                title: "Lac Rose",
                image: "/image/DECOUVERTE/Lac Rose, Senegal.jpg",
                description: "Un lac unique aux reflets rosés près de Dakar, célèbre pour sa forte teneur en sel et son paysage surréaliste. Site de production de sel traditionnel. Le Lac Rose, également connu sous le nom de Lac Retba, doit sa couleur rose à la présence d'une cyanobactérie et à la forte concentration de sel. C'est un site naturel exceptionnel classé au patrimoine mondial de l'UNESCO.",
                type: "Lieu Naturel",
                location: "Rufisque, Dakar",
                coordinates: "14.8380,-17.2340",
                details: {
                    "Localisation": "À 35km de Dakar",
                    "Meilleure période": "Novembre à Mai",
                    "Activités": "Baignade, visite des sites de production de sel, quad",
                    "Particularité": "Couleur rose due à une cyanobactérie",
                    "Entrée": "2.000 FCFA",
                    "Visite guidée": "Disponible",
                    "Durée recommandée": "2-3 heures",
                    "Accessibilité": "Route goudronnée"
                },
                gallery: [
                    "/image/DECOUVERTE/Lac Rose, Senegal.jpg",
                    "/image/DECOUVERTE/RESTAURANT2.jpg",
                    "/image/DECOUVERTE/RESTAURANT3.jpg",
                    "/image/DECOUVERTE/RESTAURANT1.jpg"
                ],
                reviews: [
                    {
                        name: "Jean K.",
                        rating: 4,
                        comment: "Payage unique au monde. À voir absolument lors d'un séjour au Sénégal.",
                        date: "12 Nov 2023"
                    }
                ]
            }
        };

        document.addEventListener('DOMContentLoaded', function() {
            // Récupérer les paramètres de l'URL
            const urlParams = new URLSearchParams(window.location.search);
            const restaurantId = urlParams.get('restaurant');
            const lieuId = urlParams.get('lieu');
            
            let data = null;
            let itemType = '';
            
            if (restaurantId && restaurantsData[restaurantId]) {
                data = restaurantsData[restaurantId];
                itemType = 'Restaurant';
            } else if (lieuId && lieuxData[lieuId]) {
                data = lieuxData[lieuId];
                itemType = 'Lieu touristique';
            }
            
            if (data) {
                // Mettre à jour le titre de la page
                document.title = `${data.title} - Dalal Sénégal`;
                
                // Mettre à jour les éléments de la page
                document.getElementById('detailImage').src = data.image;
                document.getElementById('detailImage').alt = data.title;
                document.getElementById('detailTitle').textContent = data.title;
                document.getElementById('detailType').textContent = itemType;
                document.getElementById('detailDescription').textContent = data.description;
                
                // Mettre à jour la carte
                const mapFrame = document.getElementById('locationMap');
                if (data.coordinates) {
                    mapFrame.src = `https://maps.google.com/maps?q=${data.coordinates}&z=15&output=embed`;
                }
                
                // Ajouter les informations détaillées
                const detailInfo = document.getElementById('detailInfo');
                detailInfo.innerHTML = '';
                
                for (const [key, value] of Object.entries(data.details)) {
                    const infoItem = document.createElement('div');
                    infoItem.className = 'info-item';
                    infoItem.innerHTML = `
                        <i class="fas fa-info-circle"></i>
                        <div class="info-content">
                            <h4>${key}</h4>
                            <p>${value}</p>
                        </div>
                    `;
                    detailInfo.appendChild(infoItem);
                }
                
                // Ajouter la galerie si elle existe
                if (data.gallery && data.gallery.length > 0) {
                    const gallerySection = document.getElementById('gallerySection');
                    const galleryGrid = document.getElementById('galleryGrid');
                    
                    gallerySection.style.display = 'block';
                    galleryGrid.innerHTML = '';
                    
                    data.gallery.forEach((imageSrc, index) => {
                        const galleryItem = document.createElement('div');
                        galleryItem.className = 'gallery-item';
                        galleryItem.innerHTML = `
                            <img src="${imageSrc}" alt="${data.title} - Image ${index + 1}">
                            <div class="gallery-overlay">
                                <i class="fas fa-search-plus"></i>
                            </div>
                        `;
                        
                        // Ajouter l'événement click pour ouvrir le modal
                        galleryItem.addEventListener('click', function() {
                            openModal(imageSrc);
                        });
                        
                        galleryGrid.appendChild(galleryItem);
                    });
                }
                
                // Ajouter les avis
                if (data.reviews && data.reviews.length > 0) {
                    const reviewsGrid = document.getElementById('reviewsGrid');
                    reviewsGrid.innerHTML = '';
                    
                    data.reviews.forEach(review => {
                        const reviewCard = document.createElement('div');
                        reviewCard.className = 'review-card';
                        reviewCard.innerHTML = `
                            <div class="review-header">
                                <div class="reviewer-info">
                                    <div class="reviewer-avatar">${review.name.charAt(0)}</div>
                                    <div>
                                        <strong>${review.name}</strong>
                                        <div class="review-date">${review.date}</div>
                                    </div>
                                </div>
                                <div class="review-rating">
                                    ${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}
                                </div>
                            </div>
                            <div class="review-content">
                                ${review.comment}
                            </div>
                        `;
                        reviewsGrid.appendChild(reviewCard);
                    });
                }
                
                // Configurer le bouton "Visiter"
                const visitBtn = document.querySelector('.visit-btn');
                if (itemType === 'Restaurant') {
                    visitBtn.innerHTML = '<i class="fas fa-utensils"></i> Réserver une table';
                    visitBtn.addEventListener('click', function() {
                        const phone = data.details.Téléphone || '+221 33 123 45 67';
                        alert(`Réservation pour ${data.title}\nTéléphone: ${phone}\nAdresse: ${data.details.Adresse || data.location}`);
                    });
                } else {
                    visitBtn.innerHTML = '<i class="fas fa-map-marked-alt"></i> Visiter maintenant';
                    visitBtn.addEventListener('click', function() {
                        alert(`Préparez votre visite à ${data.title}\nLocalisation: ${data.location}\n${data.details.Localisation || ''}`);
                    });
                }
            } else {
                // Si aucun élément n'est trouvé
                document.getElementById('detailTitle').textContent = 'Élément non trouvé';
                document.getElementById('detailDescription').textContent = 'Désolé, cet élément n\'existe pas ou a été supprimé.';
            }
            
            // Modal functionality
            const modal = document.getElementById('galleryModal');
            const modalImg = document.getElementById('modalImage');
            const closeModal = document.querySelector('.close-modal');
            
            function openModal(src) {
                modal.style.display = 'flex';
                modalImg.src = src;
            }
            
            closeModal.addEventListener('click', function() {
                modal.style.display = 'none';
            });
            
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
            
            // Menu burger functionality
            const menuToggle = document.querySelector('.menu-toggle');
            const mobileNav = document.querySelector('.mobile-nav');
            const closeMenu = document.querySelector('.close-menu');
            
            menuToggle.addEventListener('click', function() {
                mobileNav.classList.add('active');
            });
            
            closeMenu.addEventListener('click', function() {
                mobileNav.classList.remove('active');
            });
            
            const mobileLinks = document.querySelectorAll('.mobile-nav a');
            mobileLinks.forEach(link => {
                link.addEventListener('click', function() {
                    mobileNav.classList.remove('active');
                });
            });

            // Gestion des favoris
            const favoriteBtn = document.querySelector('.btn-outline:nth-child(2)');
            favoriteBtn.addEventListener('click', function() {
                const icon = this.querySelector('i');
                if (icon.classList.contains('far')) {
                    icon.classList.remove('far');
                    icon.classList.add('fas');
                    icon.style.color = '#E91E63';
                    this.innerHTML = '<i class="fas fa-heart"></i> Retirer des favoris';
                    alert('Ajouté aux favoris !');
                } else {
                    icon.classList.remove('fas');
                    icon.classList.add('far');
                    icon.style.color = '';
                    this.innerHTML = '<i class="far fa-heart"></i> Ajouter aux favoris';
                    alert('Retiré des favoris !');
                }
            });

            // Gestion du partage
            const shareBtn = document.querySelector('.btn-outline:nth-child(3)');
            shareBtn.addEventListener('click', function() {
                if (navigator.share) {
                    navigator.share({
                        title: document.title,
                        text: data ? data.description : 'Découvrez ce lieu sur Dalal Sénégal',
                        url: window.location.href
                    });
                } else {
                    alert('Fonction de partage non supportée. Copiez le lien : ' + window.location.href);
                }
            });
        });
  




     
        // partie reserver TRANSPORT  //
        // partie reserver TRANSPORT  //
        // partie reserver TRANSPORT  //

        const voitures = [
            {
                id: 1,
                titre: "Toyota Corolla 2023",
                type: "voiture",
                image: "AUTO1.jpg",
                location: "Dakar Plateau, Dakar",
                description: "Voiture familiale économique et fiable. Parfaite pour la ville et les longs trajets. Climatisation et équipements modernes.",
                prix: 25000,
                periode: "jour",
                badge: "Économique",
                marque: "Toyota",
                modele: "Corolla",
                annee: 2023,
                places: 5,
                transmission: "Automatique",
                climatisation: true,
                equipements: ["GPS", "Climatisation", "Radio Bluetooth", "Airbags", "Caméra de recul"]
            },
            {
                id: 2,
                titre: "Range Rover Sport",
                type: "suv",
                image: "AUTO2.jpg",
                location: "Almadies, Dakar",
                description: "SUV de luxe tout équipé. Confort exceptionnel et performances remarquables. Idéal pour les familles et les voyages.",
                prix: 80000,
                periode: "jour",
                badge: "Luxe",
                marque: "Range Rover",
                modele: "Sport",
                annee: 2023,
                places: 5,
                transmission: "Automatique",
                climatisation: true,
                equipements: ["GPS", "Toit panoramique", "Sièges cuir", "Système audio premium", "4x4"]
            },
            {
                id: 3,
                titre: "Yamaha MT-07",
                type: "moto",
                image: "AUTO3.jpg",
                location: "Ouakam, Dakar",
                description: "Moto sportive agile et puissante. Parfaite pour la ville et les routes sinueuses. Consommation économique.",
                prix: 15000,
                periode: "jour",
                badge: "Sportive",
                marque: "Yamaha",
                modele: "MT-07",
                annee: 2023,
                places: 2,
                transmission: "Manuelle",
                climatisation: false,
                equipements: ["Casque fourni", "Antivol", "Top case", "Assurance"]
            },
            {
                id: 4,
                titre: "Mercedes Classe C",
                type: "voiture",
                image: "AUTO4.jpg",
                location: "Mermoz, Dakar",
                description: "Berline premium au design élégant. Intérieur luxueux et technologies avancées. Confort et sécurité optimales.",
                prix: 45000,
                periode: "jour",
                badge: "Premium",
                marque: "Mercedes",
                modele: "Classe C",
                annee: 2023,
                places: 5,
                transmission: "Automatique",
                climatisation: true,
                equipements: ["GPS", "Sièges cuir", "Toit ouvrant", "Système audio premium", "Assistance conduite"]
            },
            {
                id: 5,
                titre: "Toyota Hilux 4x4",
                type: "suv",
                image: "AUTO5.jpg",
                location: "Sacré-Cœur, Dakar",
                description: "Pick-up robuste et fiable. Idéal pour les terrains difficiles et le transport de marchandises. 4x4 permanent.",
                prix: 35000,
                periode: "jour",
                badge: "4x4",
                marque: "Toyota",
                modele: "Hilux",
                annee: 2023,
                places: 5,
                transmission: "Manuelle",
                climatisation: true,
                equipements: ["GPS", "4x4", "Plateau", "Barres de toit", "Sièges en tissu"]
            },
            {
                id: 6,
                titre: "Renault Kangoo",
                type: "utilitaire",
                image: "AUTO6.jpg",
                location: "Ngor, Dakar",
                description: "Véhicule utilitaire spacieux et économique. Parfait pour le transport de matériel ou les déménagements.",
                prix: 20000,
                periode: "jour",
                badge: "Utilitaire",
                marque: "Renault",
                modele: "Kangoo",
                annee: 2023,
                places: 2,
                transmission: "Manuelle",
                climatisation: true,
                equipements: ["Grand volume", "Portes coulissantes", "Sièges basculants", "Radio"]
            }
        ];

        // Variables globales
        let currentVoitureId = 1;
        let selectedPaymentMethod = null;

        // Fonction pour naviguer entre les pages
        function showPage(pageId) {
            // Cacher toutes les pages
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
                page.classList.add('hidden');
            });
            
            // Afficher la page demandée
            const targetPage = document.getElementById(pageId);
            targetPage.classList.remove('hidden');
            targetPage.classList.add('active');
            
            // Scroll vers le haut
            window.scrollTo(0, 0);
        }

        // Fonction pour charger les détails de la voiture
        function chargerDetailsVoiture(id) {
            currentVoitureId = id;
            const voiture = voitures.find(v => v.id == id);
            if (!voiture) {
                document.getElementById('voitureDetail').innerHTML = '<div class="no-results">Voiture non trouvée</div>';
                return;
            }

            const detailContainer = document.getElementById('voitureDetail');
            detailContainer.innerHTML = `
                <div class="voiture-gallery">
                    <img id="mainImage" src="${voiture.image}" alt="${voiture.titre}" class="main-image">
                    <div class="voiture-badge">${voiture.badge}</div>
                    
                    <div class="image-thumbnails">
                        <img src="${voiture.image}" alt="Vue 1" class="thumbnail active" onclick="changeImage(this)">
                        <img src="AUTO2.jpg" alt="Vue 2" class="thumbnail" onclick="changeImage(this)">
                        <img src="AUTO3.jpg" alt="Vue 3" class="thumbnail" onclick="changeImage(this)">
                        <img src="AUTO4.jpg" alt="Vue 4" class="thumbnail" onclick="changeImage(this)">
                    </div>
                </div>
                
                <div class="voiture-info">
                    <div class="voiture-header">
                        <h1 class="voiture-title">${voiture.titre}</h1>
                        
                        <div class="voiture-location">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${voiture.location}</span>
                        </div>
                        
                        <div class="voiture-price">
                            ${voiture.prix.toLocaleString()} FCFA <span>/ ${voiture.periode}</span>
                        </div>
                        
                        <!-- BOUTON RÉSERVER qui navigue vers la page 2 -->
                        <button class="reserve-btn-top" onclick="goToPayment()">
                            <i class="fas fa-calendar-check"></i>
                            Réserver Maintenant
                        </button>
                    </div>
                    
                    <p class="voiture-description">
                        ${voiture.description}
                    </p>
                    
                    <div class="voiture-features">
                        <div class="feature">
                            <i class="fas fa-car"></i>
                            <span>${voiture.marque} ${voiture.modele}</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-calendar-alt"></i>
                            <span>Année: ${voiture.annee}</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-users"></i>
                            <span>${voiture.places} places</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-cog"></i>
                            <span>Transmission: ${voiture.transmission}</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-snowflake"></i>
                            <span>Climatisation: ${voiture.climatisation ? 'Oui' : 'Non'}</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-gas-pump"></i>
                            <span>Type: ${voiture.type}</span>
                        </div>
                    </div>
                    
                    <div class="equipements">
                        <h3>Équipements inclus</h3>
                        <div class="equipements-list">
                            ${voiture.equipements.map(equip => `<span class="equipement-tag">${equip}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `;
        }

        // Fonction pour afficher les voitures similaires
        function afficherVoituresSimilaires(voitureActuelleId) {
            const voitureActuelle = voitures.find(v => v.id == voitureActuelleId);
            if (!voitureActuelle) return;

            const voituresSimilaires = voitures.filter(voiture => 
                voiture.id != voitureActuelleId && voiture.type === voitureActuelle.type
            ).slice(0, 4);

            const container = document.getElementById('similarVoitures');
            
            if (voituresSimilaires.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1;">Aucune voiture similaire trouvée</p>';
                return;
            }

            container.innerHTML = voituresSimilaires.map(voiture => `
                <div class="similar-card">
                    <div style="position: relative;">
                        <img src="${voiture.image}" alt="${voiture.titre}" class="similar-image">
                        ${voiture.badge ? `<div class="similar-badge">${voiture.badge}</div>` : ''}
                    </div>
                    <div class="similar-content">
                        <h3 class="similar-title">${voiture.titre}</h3>
                        <div class="similar-location">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${voiture.location}</span>
                        </div>
                        <div class="similar-features">
                            <div class="similar-feature">
                                <i class="fas fa-car"></i>
                                <span>${voiture.type}</span>
                            </div>
                            <div class="similar-feature">
                                <i class="fas fa-users"></i>
                                <span>${voiture.places} places</span>
                            </div>
                            <div class="similar-feature">
                                <i class="fas fa-cog"></i>
                                <span>${voiture.transmission}</span>
                            </div>
                        </div>
                        <div class="similar-price">
                            ${voiture.prix.toLocaleString()} FCFA
                            <span>/ ${voiture.periode}</span>
                        </div>
                        <button class="voir-btn" onclick="chargerDetailsVoiture(${voiture.id}); showPage('page1');">
                            <i class="fas fa-eye"></i>
                            Voir
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // Fonction pour aller vers la page de paiement
        function goToPayment() {
            const voiture = voitures.find(v => v.id == currentVoitureId);
            if (voiture) {
                // Mettre à jour le récapitulatif de paiement
                document.getElementById('reservation-voiture').textContent = voiture.titre;
                document.getElementById('reservation-prix').textContent = voiture.prix.toLocaleString() + ' FCFA';
                
                // Afficher la page de paiement
                showPage('page2');
            }
        }

        // Fonction pour changer l'image principale
        function changeImage(thumbnail) {
            const mainImage = document.getElementById('mainImage');
            mainImage.src = thumbnail.src;
            
            document.querySelectorAll('.thumbnail').forEach(thumb => {
                thumb.classList.remove('active');
            });
            thumbnail.classList.add('active');
        }

        // Fonction pour traiter le paiement
        function processPayment(method) {
            const voiture = voitures.find(v => v.id == currentVoitureId);
            if (!voiture) return;

            alert(`Paiement ${method} confirmé pour :\n${voiture.titre}\n${voiture.prix.toLocaleString()} FCFA\n\nVotre réservation a été effectuée avec succès !`);
            
            // Retour à la page des détails après 2 secondes
            setTimeout(() => {
                showPage('page1');
            }, 2000);
        }

        // Initialisation au chargement de la page
        document.addEventListener('DOMContentLoaded', function() {
            const urlParams = new URLSearchParams(window.location.search);
            const voitureId = urlParams.get('id') || 1;
            
            chargerDetailsVoiture(voitureId);
            afficherVoituresSimilaires(voitureId);

            // Configuration des méthodes de paiement
            const paymentOptions = document.querySelectorAll('.payment-option');
            const paymentForms = document.querySelectorAll('.payment-form');
            
            paymentOptions.forEach(option => {
                option.addEventListener('click', function() {
                    // Retirer la sélection précédente
                    paymentOptions.forEach(opt => opt.classList.remove('selected'));
                    // Cacher tous les formulaires
                    paymentForms.forEach(form => form.style.display = 'none');
                    
                    // Ajouter la sélection
                    this.classList.add('selected');
                    
                    // Afficher le formulaire correspondant
                    const method = this.getAttribute('data-method');
                    selectedPaymentMethod = method;
                    const formToShow = document.getElementById(`form-${method}`);
                    if (formToShow) {
                        formToShow.style.display = 'block';
                    }
                });
            });
            
            // Formatage du numéro de carte
            document.getElementById('card-number')?.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ');
                if (formattedValue) {
                    e.target.value = formattedValue;
                }
            });
            
            // Formatage de la date d'expiration
            document.getElementById('card-expiry')?.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\//g, '').replace(/[^0-9]/gi, '');
                if (value.length >= 2) {
                    e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
            });
        });
  


      

//  LA PARTIE RESERVER SEULEMENT //
//  LA PARTIE RESERVER SEULEMENT //
//  LA PARTIE RESERVER SEULEMENT //

// Données des logements (conservez votre tableau existant)
const logements = [
    // ... VOTRE TABLEAU EXISTANT DE LOGEMENTS ...
];

// Variable pour stocker le logement actuellement réservé
let logementReserve = null;

// Fonction pour naviguer entre les pages
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        page.classList.add('hidden');
    });
    
    const targetPage = document.getElementById(pageId);
    targetPage.classList.remove('hidden');
    targetPage.classList.add('active');
    window.scrollTo(0, 0);
}

// Fonction pour définir le logement à réserver
function setLogementReservation(logementId) {
    logementReserve = logements.find(l => l.id == logementId);
    
    // Mettre à jour les infos dans le formulaire si le logement est trouvé
    if (logementReserve) {
        document.getElementById('reservationLogementTitre').textContent = logementReserve.titre;
        document.getElementById('reservationLogementPrix').textContent = 
            logementReserve.prix.toLocaleString() + ' FCFA / ' + logementReserve.periode;
    }
}

// Fonction pour charger les détails du logement (DYNAMIQUE)
function chargerDetailsLogement(id) {
    const logement = logements.find(l => l.id == id);
    if (!logement) {
        document.getElementById('logementDetail').innerHTML = '<div class="no-results">Logement non trouvé</div>';
        return;
    }

    const detailContainer = document.getElementById('logementDetail');
    detailContainer.innerHTML = `
        <div class="logement-gallery">
            <img id="mainImage" src="${logement.image}" alt="${logement.titre}" class="main-image">
            <div class="logement-badge">${logement.badge}</div>
            
            <div class="image-thumbnails">
                <img src="${logement.image}" alt="Vue 1" class="thumbnail active" onclick="changeImage(this)">
                <img src="LOGE2.jpg" alt="Vue 2" class="thumbnail" onclick="changeImage(this)">
                <img src="LOGE3.jpg" alt="Vue 3" class="thumbnail" onclick="changeImage(this)">
                <img src="LOGE4.jpg" alt="Vue 4" class="thumbnail" onclick="changeImage(this)">
            </div>
        </div>
        
        <div class="logement-info">
            <div class="logement-header">
                <h1 class="logement-title">${logement.titre}</h1>
                
                <div class="logement-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${logement.location}</span>
                </div>
                
                <div class="logement-price">
                    ${logement.prix.toLocaleString()} FCFA <span>/ ${logement.periode}</span>
                </div>
                
                <!-- BOUTON RÉSERVER DYNAMIQUE -->
                <button class="reserve-btn-top" onclick="setLogementReservation(${logement.id}); showPage('page2');">
                    <i class="fas fa-calendar-check"></i>
                    Réserver Maintenant
                </button>
            </div>
            
            <p class="logement-description">
                ${logement.description} Cet logement entièrement meublé comprend ${logement.chambres} chambre${logement.chambres > 1 ? 's' : ''}, ${logement.salleBain} salle${logement.salleBain > 1 ? 's' : ''} de bain et une surface de ${logement.surface}.
            </p>
            
            <div class="logement-features">
                <div class="feature">
                    <i class="fas fa-bed"></i>
                    <span>${logement.chambres} Chambre${logement.chambres > 1 ? 's' : ''}</span>
                </div>
                <div class="feature">
                    <i class="fas fa-bath"></i>
                    <span>${logement.salleBain} Salle${logement.salleBain > 1 ? 's' : ''} de bain</span>
                </div>
                <div class="feature">
                    <i class="fas fa-ruler-combined"></i>
                    <span>${logement.surface}</span>
                </div>
                <div class="feature">
                    <i class="fas fa-wifi"></i>
                    <span>WiFi inclus</span>
                </div>
            </div>
            
            <div class="equipements">
                <h3>Équipements inclus</h3>
                <div class="equipements-list">
                    ${logement.equipements.map(equip => `<span class="equipement-tag">${equip}</span>`).join('')}
                </div>
            </div>
        </div>
    `;
}

// Fonction pour afficher les logements similaires (gardez votre version existante)
function afficherLogementsSimilaires(logementActuelId) {
    // ... VOTRE CODE EXISTANT POUR LES LOGEMENTS SIMILAIRES ...
}

// Fonction pour changer l'image principale
function changeImage(thumbnail) {
    const mainImage = document.getElementById('mainImage');
    mainImage.src = thumbnail.src;
    
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.classList.remove('active');
    });
    thumbnail.classList.add('active');
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const logementId = urlParams.get('id') || 1;
    
    chargerDetailsLogement(logementId);
    afficherLogementsSimilaires(logementId);

    // Configuration du formulaire de réservation DYNAMIQUE
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('arrivee').setAttribute('min', today);
    
    document.getElementById('arrivee').addEventListener('change', function() {
        document.getElementById('depart').setAttribute('min', this.value);
    });
    
    // Gestion du nombre d'invités
    const guestsInput = document.getElementById('invites');
    const decreaseBtn = document.getElementById('decrease-guests');
    const increaseBtn = document.getElementById('increase-guests');
    
    decreaseBtn.addEventListener('click', function() {
        let value = parseInt(guestsInput.value);
        if (value > 1) {
            guestsInput.value = value - 1;
        }
    });
    
    increaseBtn.addEventListener('click', function() {
        let value = parseInt(guestsInput.value);
        if (value < 10) {
            guestsInput.value = value + 1;
        }
    });
    
    // Gestion de la soumission du formulaire DYNAMIQUE
    document.getElementById('reservationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Récupération des valeurs du formulaire
        const prenom = document.getElementById('prenom').value;
        const nom = document.getElementById('nom').value;
        const arrivee = document.getElementById('arrivee').value;
        const depart = document.getElementById('depart').value;
        const invites = document.getElementById('invites').value;
        
        // Validation
        if (!prenom || !nom || !arrivee || !depart || !invites) {
            showMessage('Veuillez remplir tous les champs obligatoires.', 'error');
            return;
        }
        
        if (new Date(depart) <= new Date(arrivee)) {
            showMessage('La date de départ doit être postérieure à la date d\'arrivée.', 'error');
            return;
        }
        
        // Simulation d'envoi avec infos du logement
        const submitBtn = document.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Traitement en cours...';
        submitBtn.disabled = true;
        
        setTimeout(function() {
            // Message de confirmation avec infos du logement
            const logementInfo = logementReserve ? 
                ` pour "${logementReserve.titre}"` : 
                '';
                
            showMessage(`Votre réservation${logementInfo} a été soumise avec succès! Nous vous contacterons bientôt.`, 'success');
            
            // Réinitialiser le formulaire
            document.getElementById('reservationForm').reset();
            guestsInput.value = 1;
            
            // Restaurer le bouton
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            // Retourner à la page des détails après 2 secondes
            setTimeout(() => showPage('page1'), 2000);
        }, 2000);
    });
    
    function showMessage(message, type) {
        const messageEl = document.createElement('div');
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            transition: all 0.3s ease;
            max-width: 300px;
        `;
        
        if (type === 'success') {
            messageEl.style.background = 'linear-gradient(135deg, var(--primary) 0%, #1e4a3a 100%)';
        } else {
            messageEl.style.background = 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)';
        }
        
        document.body.appendChild(messageEl);
        
        setTimeout(function() {
            messageEl.style.opacity = '0';
            messageEl.style.transform = 'translateX(100px)';
            setTimeout(function() {
                document.body.removeChild(messageEl);
            }, 300);
        }, 5000);
    }
});


// Données des voitures
const voitures = [
    {
        id: 1,
        titre: "Toyota RAV4 2023",
        type: "suv",
        image: "voiture1.jpg",
        marque: "Toyota",
        modele: "RAV4",
        annee: 2023,
        location: "Dakar, Sénégal",
        description: "SUV familial spacieux et confortable, idéal pour les familles et les longs trajets.",
        prix: 45000,
        periode: "jour",
        badge: "Populaire",
        places: 5,
        portes: 5,
        climatisation: true,
        transmission: "Automatique",
        carburant: "Essence",
        equipements: ["Climatisation", "GPS", "Bluetooth", "Camera de recul", "Siège chauffant"]
    },
    {
        id: 2,
        titre: "Mercedes Classe C",
        type: "berline",
        image: "voiture2.jpg",
        marque: "Mercedes",
        modele: "Classe C",
        annee: 2022,
        location: "Dakar, Sénégal",
        description: "Berline de luxe avec tous les équipements haut de gamme pour un confort optimal.",
        prix: 75000,
        periode: "jour",
        badge: "Luxe",
        places: 5,
        portes: 4,
        climatisation: true,
        transmission: "Automatique",
        carburant: "Diesel",
        equipements: ["Climatisation", "GPS", "Toit ouvrant", "Cuir", "Système audio premium"]
    },
    {
        id: 3,
        titre: "Renault Kwid",
        type: "citadine",
        image: "voiture3.jpg",
        marque: "Renault",
        modele: "Kwid",
        annee: 2023,
        location: "Dakar, Sénégal",
        description: "Voiture économique parfaite pour la ville, consommation réduite et maniabilité excellente.",
        prix: 25000,
        periode: "jour",
        badge: "Économique",
        places: 5,
        portes: 5,
        climatisation: true,
        transmission: "Manuelle",
        carburant: "Essence",
        equipements: ["Climatisation", "Radio Bluetooth", "Direction assistée", "Airbags"]
    }
];

// Variable globale pour la voiture réservée
let voitureReservee = null;

// Fonction pour naviguer entre les pages
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        page.classList.add('hidden');
    });
    
    const targetPage = document.getElementById(pageId);
    targetPage.classList.remove('hidden');
    targetPage.classList.add('active');
    window.scrollTo(0, 0);
    
    // Si on arrive sur la page de paiement, mettre à jour le récapitulatif
    if (pageId === 'page2' && voitureReservee) {
        document.getElementById('reservation-voiture').textContent = voitureReservee.titre;
        document.getElementById('reservation-prix').textContent = voitureReservee.prix.toLocaleString() + ' FCFA / ' + voitureReservee.periode;
    }
}

// Fonction pour définir la voiture à réserver
function setVoitureReservation(voitureId) {
    voitureReservee = voitures.find(v => v.id == voitureId);
    showPage('page2');
}

// Fonction pour charger les détails de la voiture
function chargerDetailsVoiture(id) {
    const voiture = voitures.find(v => v.id == id);
    if (!voiture) {
        document.getElementById('voitureDetail').innerHTML = '<div class="no-results">Voiture non trouvée</div>';
        return;
    }

    const detailContainer = document.getElementById('voitureDetail');
    detailContainer.innerHTML = `
        <div class="voiture-gallery">
            <img id="mainImage" src="${voiture.image}" alt="${voiture.titre}" class="main-image">
            <div class="voiture-badge">${voiture.badge}</div>
            
            <div class="image-thumbnails">
                <img src="${voiture.image}" alt="Vue 1" class="thumbnail active" onclick="changeImage(this)">
                <img src="voiture2.jpg" alt="Vue 2" class="thumbnail" onclick="changeImage(this)">
                <img src="voiture3.jpg" alt="Vue 3" class="thumbnail" onclick="changeImage(this)">
            </div>
        </div>
        
        <div class="voiture-info">
            <div class="voiture-header">
                <h1 class="voiture-title">${voiture.titre}</h1>
                
                <div class="voiture-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${voiture.location}</span>
                </div>
                
                <div class="voiture-price">
                    ${voiture.prix.toLocaleString()} FCFA <span>/ ${voiture.periode}</span>
                </div>
                
                <!-- BOUTON RÉSERVER DYNAMIQUE -->
                <button class="reserve-btn-top" onclick="setVoitureReservation(${voiture.id})">
                    <i class="fas fa-calendar-check"></i>
                    Réserver Maintenant
                </button>
            </div>
            
            <p class="voiture-description">
                ${voiture.description}
            </p>
            
            <div class="voiture-features">
                <div class="feature">
                    <i class="fas fa-users"></i>
                    <span>${voiture.places} Places</span>
                </div>
                <div class="feature">
                    <i class="fas fa-door-closed"></i>
                    <span>${voiture.portes} Portes</span>
                </div>
                <div class="feature">
                    <i class="fas fa-cog"></i>
                    <span>${voiture.transmission}</span>
                </div>
                <div class="feature">
                    <i class="fas fa-gas-pump"></i>
                    <span>${voiture.carburant}</span>
                </div>
            </div>
            
            <div class="specifications">
                <h3>Spécifications techniques</h3>
                <div class="specs-grid">
                    <div class="spec-item">
                        <span class="spec-label">Marque:</span>
                        <span class="spec-value">${voiture.marque}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Modèle:</span>
                        <span class="spec-value">${voiture.modele}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Année:</span>
                        <span class="spec-value">${voiture.annee}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Transmission:</span>
                        <span class="spec-value">${voiture.transmission}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Carburant:</span>
                        <span class="spec-value">${voiture.carburant}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Climatisation:</span>
                        <span class="spec-value">${voiture.climatisation ? 'Oui' : 'Non'}</span>
                    </div>
                </div>
            </div>
            
            <div class="equipements">
                <h3>Équipements inclus</h3>
                <div class="equipements-list">
                    ${voiture.equipements.map(equip => `<span class="equipement-tag">${equip}</span>`).join('')}
                </div>
            </div>
        </div>
    `;
}

// Fonction pour afficher les voitures similaires
function afficherVoituresSimilaires(voitureActuelleId) {
    const voitureActuelle = voitures.find(v => v.id == voitureActuelleId);
    if (!voitureActuelle) return;

    const voituresSimilaires = voitures.filter(voiture => 
        voiture.id != voitureActuelleId && voiture.type === voitureActuelle.type
    ).slice(0, 3);

    const container = document.getElementById('similarVoitures');
    
    if (voituresSimilaires.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1;">Aucune voiture similaire trouvée</p>';
        return;
    }

    container.innerHTML = voituresSimilaires.map(voiture => `
        <div class="similar-card">
            <div style="position: relative;">
                <img src="${voiture.image}" alt="${voiture.titre}" class="similar-image">
                ${voiture.badge ? `<div class="similar-badge">${voiture.badge}</div>` : ''}
            </div>
            <div class="similar-content">
                <h3 class="similar-title">${voiture.titre}</h3>
                <div class="similar-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${voiture.location}</span>
                </div>
                <div class="similar-features">
                    <div class="similar-feature">
                        <i class="fas fa-users"></i>
                        <span>${voiture.places} pl.</span>
                    </div>
                    <div class="similar-feature">
                        <i class="fas fa-door-closed"></i>
                        <span>${voiture.portes} port.</span>
                    </div>
                    <div class="similar-feature">
                        <i class="fas fa-cog"></i>
                        <span>${voiture.transmission}</span>
                    </div>
                </div>
                <div class="similar-price">
                    ${voiture.prix.toLocaleString()} FCFA
                    <span>/ ${voiture.periode}</span>
                </div>
                <button class="voir-btn" onclick="chargerDetailsVoiture(${voiture.id}); showPage('page1');">
                    <i class="fas fa-eye"></i>
                    Voir
                </button>
            </div>
        </div>
    `).join('');
}

// Fonction pour changer l'image principale
function changeImage(thumbnail) {
    const mainImage = document.getElementById('mainImage');
    mainImage.src = thumbnail.src;
    
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.classList.remove('active');
    });
    thumbnail.classList.add('active');
}

// Fonctions pour le paiement
function showPaymentForm(method) {
    // Cacher tous les formulaires
    document.querySelectorAll('.payment-form').forEach(form => {
        form.style.display = 'none';
    });
    
    // Afficher le formulaire sélectionné
    const form = document.getElementById('form-' + method);
    if (form) {
        form.style.display = 'block';
    }
}

function processPayment(method) {
    const submitBtn = document.querySelector('.pay-button');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Traitement en cours...';
    submitBtn.disabled = true;
    
    setTimeout(function() {
        showMessage(`Paiement ${method} réussi! Votre réservation est confirmée.`, 'success');
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Redirection après succès
        setTimeout(() => {
            showPage('page1');
            // Réinitialiser
            voitureReservee = null;
        }, 2000);
    }, 3000);
}

function showMessage(message, type) {
    const messageEl = document.createElement('div');
    messageEl.textContent = message;
    messageEl.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        transition: all 0.3s ease;
        max-width: 300px;
    `;
    
    if (type === 'success') {
        messageEl.style.background = 'linear-gradient(135deg, #28a745 0%, #1e7a3a 100%)';
    } else {
        messageEl.style.background = 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)';
    }
    
    document.body.appendChild(messageEl);
    
    setTimeout(function() {
        messageEl.style.opacity = '0';
        messageEl.style.transform = 'translateX(100px)';
        setTimeout(function() {
            document.body.removeChild(messageEl);
        }, 300);
    }, 5000);
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const voitureId = urlParams.get('id') || 1;
    
    chargerDetailsVoiture(voitureId);
    afficherVoituresSimilaires(voitureId);

    // Configuration des options de paiement
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            // Retirer la classe active de toutes les options
            document.querySelectorAll('.payment-option').forEach(opt => {
                opt.classList.remove('active');
            });
            
            // Ajouter la classe active à l'option cliquée
            this.classList.add('active');
            
            // Afficher le formulaire correspondant
            const method = this.getAttribute('data-method');
            showPaymentForm(method);
        });
    });
});