// =============================================
// DALAL PRO - GESTION IDENTIFICATION
// Script pour la page de connexion/inscription
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Script identification chargé!');
    
    // Vérifier si l'utilisateur est déjà connecté
    checkAlreadyLoggedIn();
    
    // Initialiser les formulaires
    initLoginForm();
    initSignupForm();
    initForgotPasswordForm();
    initGoogleButtons();
});

/**
 * Vérifier si l'utilisateur est déjà connecté
 */
function checkAlreadyLoggedIn() {
    try {
        // Attendre que l'authentification soit disponible
        if (window.dalalProAuth && window.dalalProAuth.isAuthenticated && window.dalalProAuth.isAuthenticated()) {
            console.log('👤 Utilisateur déjà connecté, redirection...');
            showMessage('info', 'Vous êtes déjà connecté, redirection...');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
    } catch (error) {
        console.log('⚠️ Erreur vérification connexion:', error);
    }
}

/**
 * Initialiser le formulaire de CONNEXION
 */
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Récupérer les données du formulaire
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            
            // Validation basique
            if (!validateEmail(email)) {
                showMessage('error', 'Veuillez entrer un email valide');
                return;
            }
            
            if (password.length < 4) {
                showMessage('error', 'Le mot de passe doit contenir au moins 4 caractères');
                return;
            }
            
            // Simuler le chargement
            showLoading('Connexion en cours...');
            
            // SIMULATION D'APPEL API - À REMPLACER PAR VOTRE BACKEND
            simulateLoginAPI(email, password)
                .then(userData => {
                    // CONNEXION RÉUSSIE
                    if (window.dalalProAuth) {
                        window.dalalProAuth.login(userData);
                        showMessage('success', `Bienvenue ${userData.prenom} !`);
                        
                        // Redirection vers l'accueil
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1500);
                    }
                })
                .catch(error => {
                    showMessage('error', error.message);
                })
                .finally(() => {
                    hideLoading();
                });
        });
    }
}

/**
 * Initialiser le formulaire d'INSCRIPTION
 */
function initSignupForm() {
    const signupForm = document.getElementById('signupForm');
    
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Récupérer les données du formulaire
            const fullName = document.getElementById('firstName').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value;
            
            // Validation
            if (!fullName) {
                showMessage('error', 'Veuillez entrer votre prénom et nom');
                return;
            }
            
            if (!validateEmail(email)) {
                showMessage('error', 'Veuillez entrer un email valide');
                return;
            }
            
            if (password.length < 6) {
                showMessage('error', 'Le mot de passe doit contenir au moins 6 caractères');
                return;
            }
            
            // Séparer prénom et nom
            const nameParts = fullName.split(' ');
            const prenom = nameParts[0] || '';
            const nom = nameParts.slice(1).join(' ') || prenom;
            
            // Simuler le chargement
            showLoading('Création de votre compte...');
            
            // SIMULATION D'INSCRIPTION - À REMPLACER PAR VOTRE BACKEND
            simulateSignupAPI(prenom, nom, email, password)
                .then(userData => {
                    // INSCRIPTION RÉUSSIE + CONNEXION AUTOMATIQUE
                    if (window.dalalProAuth) {
                        window.dalalProAuth.login(userData);
                        showMessage('success', `Compte créé avec succès ! Bienvenue ${userData.prenom}`);
                        
                        // Redirection vers l'accueil
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1500);
                    }
                })
                .catch(error => {
                    showMessage('error', error.message);
                })
                .finally(() => {
                    hideLoading();
                });
        });
    }
}

/**
 * Initialiser le formulaire mot de passe oublié
 */
function initForgotPasswordForm() {
    const forgotForm = document.getElementById('forgotForm');
    
    if (forgotForm) {
        forgotForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('forgotEmail').value.trim();
            
            if (!validateEmail(email)) {
                showMessage('error', 'Veuillez entrer un email valide');
                return;
            }
            
            showLoading('Envoi du lien de réinitialisation...');
            
            // Simulation envoi email
            setTimeout(() => {
                hideLoading();
                document.getElementById('forgotStep1').style.display = 'none';
                document.getElementById('forgotStep2').style.display = 'block';
            }, 1500);
        });
    }
}

/**
 * Initialiser les boutons Google
 */
function initGoogleButtons() {
    const googleLoginBtn = document.getElementById('googleLoginBtn');
    const googleSignupBtn = document.getElementById('googleSignupBtn');
    
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', function() {
            showMessage('info', 'Connexion Google - Fonctionnalité à venir');
        });
    }
    
    if (googleSignupBtn) {
        googleSignupBtn.addEventListener('click', function() {
            showMessage('info', 'Inscription Google - Fonctionnalité à venir');
        });
    }
}

/**
 * Simulation d'API de CONNEXION
 * À REMPLACER PAR VOTRE VÉRITABLE APPEL BACKEND
 */
function simulateLoginAPI(email, password) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulation : vérifier des identifiants de test
            const testUsers = [
                { email: 'test@dalalpro.sn', password: '1234', prenom: 'Test', nom: 'User', id: 1 },
                { email: 'client@dalalpro.sn', password: 'password', prenom: 'Client', nom: 'Dalal', id: 2 }
            ];
            
            const user = testUsers.find(u => u.email === email && u.password === password);
            
            if (user) {
                // Supprimer le mot de passe des données utilisateur
                const { password, ...userData } = user;
                resolve(userData);
            } else {
                reject(new Error('Email ou mot de passe incorrect'));
            }
        }, 1000);
    });
}

/**
 * Simulation d'API d'INSCRIPTION
 * À REMPLACER PAR VOTRE VÉRITABLE APPEL BACKEND
 */
function simulateSignupAPI(prenom, nom, email, password) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Vérifier si l'email existe déjà (simulation)
            const existingUsers = JSON.parse(localStorage.getItem('dalalpro_users') || '[]');
            const userExists = existingUsers.some(user => user.email === email);
            
            if (userExists) {
                reject(new Error('Un compte avec cet email existe déjà'));
                return;
            }
            
            // Créer le nouvel utilisateur
            const newUser = {
                id: Date.now(),
                prenom: prenom,
                nom: nom,
                email: email,
                dateInscription: new Date().toISOString()
            };
            
            // Sauvegarder dans le localStorage (simulation BDD)
            existingUsers.push(newUser);
            localStorage.setItem('dalalpro_users', JSON.stringify(existingUsers));
            
            resolve(newUser);
        }, 1500);
    });
}

/**
 * Fonctions utilitaires
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showMessage(type, message) {
    // Créer ou mettre à jour le message
    let messageDiv = document.getElementById('authMessage');
    if (!messageDiv) {
        messageDiv = document.createElement('div');
        messageDiv.id = 'authMessage';
        document.querySelector('.auth-container').prepend(messageDiv);
    }
    
    messageDiv.className = `auth-message ${type}`;
    messageDiv.innerHTML = `
        <span class="message-text">${message}</span>
        <button class="message-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    // Auto-suppression après 5 secondes
    setTimeout(() => {
        if (messageDiv.parentElement) {
            messageDiv.remove();
        }
    }, 5000);
}

function showLoading(message = 'Chargement...') {
    let loadingDiv = document.getElementById('authLoading');
    if (!loadingDiv) {
        loadingDiv = document.createElement('div');
        loadingDiv.id = 'authLoading';
        loadingDiv.className = 'auth-loading';
        document.body.appendChild(loadingDiv);
    }
    
    loadingDiv.innerHTML = `
        <div class="loading-spinner"></div>
        <div class="loading-text">${message}</div>
    `;
    loadingDiv.style.display = 'flex';
}

function hideLoading() {
    const loadingDiv = document.getElementById('authLoading');
    if (loadingDiv) {
        loadingDiv.style.display = 'none';
    }
}

/**
 * Fonction pour changer de section (Connexion/Inscription/Mot de passe oublié)
 */
function showSection(sectionName) {
    // Cacher toutes les sections
    const sections = document.querySelectorAll('.auth-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Afficher la section demandée
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Mettre à jour la navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    if (sectionName === 'login') {
        document.querySelector('.nav-link[onclick="showSection(\'login\')"]').classList.add('active');
    } else if (sectionName === 'signup') {
        document.querySelector('.nav-link[onclick="showSection(\'signup\')"]').classList.add('active');
    }
}

/**
 * Fonctions globales accessibles depuis l'HTML
 */
window.dalalProIdentif = {
    showSection: showSection,
    showMessage: showMessage
};



        // Navigation entre les onglets
        document.querySelectorAll('.nav-link').forEach(button => {
            button.addEventListener('click', function() {
                // Retirer la classe active de tous les boutons
                document.querySelectorAll('.nav-link').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                // Ajouter la classe active au bouton cliqué
                this.classList.add('active');
                
                // Cacher toutes les sections
                document.querySelectorAll('.auth-section').forEach(section => {
                    section.classList.remove('active');
                });
                
                // Afficher la section correspondante
                const tabId = this.getAttribute('data-tab');
                document.getElementById(tabId).classList.add('active');
            });
        });

        // Navigation avec les liens
        document.querySelectorAll('.link-btn').forEach(button => {
            button.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                
                // Retirer la classe active de tous les boutons de navigation
                document.querySelectorAll('.nav-link').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                // Ajouter la classe active au bon bouton de navigation
                document.querySelector(`.nav-link[data-tab="${tabId}"]`).classList.add('active');
                
                // Cacher toutes les sections
                document.querySelectorAll('.auth-section').forEach(section => {
                    section.classList.remove('active');
                });
                
                // Afficher la section correspondante
                document.getElementById(tabId).classList.add('active');
            });
        });

        // Toggle visibilité des mots de passe
        document.querySelectorAll('.toggle-password').forEach(button => {
            button.addEventListener('click', function() {
                const input = this.parentElement.querySelector('input');
                const icon = this.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });

        // Gestion des formulaires
        document.getElementById('loginForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Connexion en cours...');
            // Ici, vous ajouteriez votre logique de connexion
        });

        document.getElementById('signupForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm-password').value;
            
            if (password !== confirmPassword) {
                alert('Les mots de passe ne correspondent pas');
                return;
            }
            
            if (!document.getElementById('terms').checked) {
                alert('Veuillez accepter les conditions générales');
                return;
            }
            
            alert('Inscription en cours...');
            // Ici, vous ajouteriez votre logique d'inscription
        });

        document.getElementById('resetForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Lien de réinitialisation envoyé !');
            // Ici, vous ajouteriez votre logique de réinitialisation
        });
    