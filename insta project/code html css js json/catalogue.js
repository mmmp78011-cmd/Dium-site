document.addEventListener('DOMContentLoaded', () => {

    // 1. VARIABLES GLOBALES
    let products = [];
    let cart = [];

    // 2. RÉFÉRENCES DOM
    const productsList = document.getElementById('products-list');
    const cartItemsDisplay = document.getElementById('cart-items-display');
    const cartCount = document.getElementById('cart-count');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const checkoutButton = document.getElementById('checkout-button');
    const emptyMessage = document.querySelector('.empty-cart-message');

    // 3. FONCTIONS UTILITAIRES POUR LE PANIER

    /** Calcule et met à jour le sous-total et l'affichage du panier */
    function updateCart() {
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        cartSubtotal.textContent = subtotal.toFixed(2) + ' €';
        cartCount.textContent = cart.reduce((count, item) => count + item.quantity, 0);

        // Afficher/Cacher le message de panier vide et contrôler le bouton
        const isCartEmpty = cart.length === 0;
        emptyMessage.style.display = isCartEmpty ? 'block' : 'none';
        checkoutButton.disabled = isCartEmpty;

        // Reconstruire la liste des articles dans le panier
        cartItemsDisplay.innerHTML = cart.map(item => `
            <div class="cart-item-line" data-id="${item.id}">
                <div class="item-details">
                    <span>${item.name}</span>
                    <span class="p">(x${item.quantity}) ${item.price.toFixed(2)} €</span>
                </div>
                <span>${(item.price * item.quantity).toFixed(2)} €</span>
                <button class="remove-item-button" data-id="${item.id}" title="Retirer l'article">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        `).join('');
        
        // Rattacher les écouteurs d'événements aux boutons de suppression
        document.querySelectorAll('.remove-item-button').forEach(button => {
            button.addEventListener('click', removeItem);
        });
    }

    /** Ajoute un produit au panier */
    function addToCart(productId, quantity) {
        productId = parseInt(productId); 
        const product = products.find(p => p.id === productId);
        
        if (!product || quantity <= 0) return;

        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            // Créer une copie de l'objet produit pour le panier
            cart.push({ ...product, quantity: quantity });
        }
        
        // Réinitialiser la quantité dans la carte produit à 1
        const productCardInput = document.querySelector(`.product-card[data-id="${productId}"] input[type="number"]`);
        if (productCardInput) {
            productCardInput.value = 1;
        }
        
        updateCart();
    }

    /** Retire un article complet du panier */
    function removeItem(event) {
        const productId = parseInt(event.currentTarget.getAttribute('data-id'));
        cart = cart.filter(item => item.id !== productId);
        updateCart();
    }

    // 4. FONCTIONS DE RENDU ET D'ÉVÉNEMENTS

    /** Génère le HTML pour chaque produit (INTÉGRATION DU FLIP) */
    function renderProducts() {
        productsList.innerHTML = products.map(table => `
            <div class="product-card" data-id="${table.id}">
                <div class="product-card-inner"> <div class="card-face card-front">
                        <img src="${table.image}" alt="${table.name}" class="product-image">
                        <div class="product-info">
                            <h3>${table.name}</h3>
                            <p>${table.price.toFixed(2)} €</p>
                            
                            <div class="add-to-cart-controls">
                                <div class="quantity-input">
                                    <button class="decrease-qty" data-id="${table.id}">-</button>
                                    <input type="number" value="1" min="1" max="99" data-id="${table.id}" />
                                    <button class="increase-qty" data-id="${table.id}">+</button>
                                </div>
                                <button class="add-button" data-id="${table.id}">
                                    Ajouter <i class="fa-solid fa-plus"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card-face card-back">
                        <h3>Description de ${table.name}</h3>
                        <p>${table.description}</p>
                        <button class="back-to-front-button" data-id="${table.id}">
                            <i class="fa-solid fa-undo"></i> Retour
                        </button>
                    </div>
                </div> </div>
        `).join('');

        attachEventListeners(); 
    }

    /** Rattache tous les écouteurs d'événements aux boutons et inputs */
    function attachEventListeners() {
        
        // 4a. Gestion des boutons Add (+) et Remove (-) de quantité
        document.querySelectorAll('.quantity-input button').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.currentTarget.getAttribute('data-id'));
                // Sélectionne l'input par ID du produit
                const input = document.querySelector(`.product-card[data-id="${productId}"] input[type="number"]`);
                
                if (!input) return;

                let qty = parseInt(input.value);

                if (e.currentTarget.classList.contains('increase-qty')) {
                    input.value = Math.min(99, qty + 1);
                } else if (e.currentTarget.classList.contains('decrease-qty')) {
                    input.value = Math.max(1, qty - 1);
                }
            });
        });

        // 4b. Gestion du bouton AJOUTER
        document.querySelectorAll('.add-button').forEach(button => {
            button.addEventListener('click', (e) => {
                // S'assurer que le click sur AJOUTER n'ouvre pas la description
                e.stopPropagation(); 
                
                const productId = parseInt(e.currentTarget.getAttribute('data-id'));
                const input = document.querySelector(`.product-card[data-id="${productId}"] input[type="number"]`);
                
                if (!input) return;
                
                const quantity = parseInt(input.value);
                addToCart(productId, quantity);
            });
        });
        
        // 4c. Gestion du bouton Passer la commande (CHECKOUT)
        checkoutButton.addEventListener('click', () => {
            if (cart.length > 0) {
                // 1. Sauvegarder le panier dans le localStorage
                localStorage.setItem('cartData', JSON.stringify(cart));
                
                // 2. Rediriger vers la page de facturation
                window.location.href = 'facture.html'; 
            }
        });
        
        // 4d. Rattacher les écouteurs de Flip
        attachFlipListeners(); 
    }

    /** Ajoute les écouteurs pour la fonction de retournement de la carte */
    function attachFlipListeners() {
        document.querySelectorAll('.product-card').forEach(card => {
            // Gère le clic sur la carte pour flipper
            card.addEventListener('click', () => {
                // Ne flippe la carte que si l'utilisateur ne clique pas sur les contrôles
                // La propagation des clics sur les boutons est déjà bloquée dans 4b et 4d.
                card.classList.toggle('is-flipped');
            });
        });
        
        // Gère le bouton "Retour" spécifique sur la face arrière
        document.querySelectorAll('.back-to-front-button').forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation(); // Empêche le clic de se propager et de reflipper immédiatement
                e.target.closest('.product-card').classList.remove('is-flipped');
            });
        });
    }

    // 5. INITIALISATION (Chargement des données)

    function loadCartFromStorage() {
        const storedCart = localStorage.getItem('cartData');
        if (storedCart) {
            try {
                cart = JSON.parse(storedCart); 
            } catch (e) {
                console.error("Erreur lors de la récupération du panier stocké", e);
                cart = [];
            }
        }
    }

localStorage.removeItem('cartData');
    
    function initializeCatalogue() {
        // CHARGEMENT DU JSON : Vérifiez que votre fichier est nommé 'tables.json'
        fetch('tables.json')
        .then(response => {
            if (!response.ok) {
                // Si l'erreur est 404, ça indique un problème de nom de fichier ou de chemin
                throw new Error('Erreur de chargement des produits (tables.json non trouvé ou erreur réseau)');
            }
            return response.json();
        })
        .then(data => {
            products = data; 
            
            loadCartFromStorage();
            
            renderProducts(); 
            updateCart();
        })
        .catch(error => {
            console.error("Problème lors du chargement initial du catalogue:", error);
            productsList.innerHTML = '<p style="color: red; text-align: center; grid-column: 1 / -1;">Impossible de charger les produits. Vérifiez la console pour plus de détails et assurez-vous que le fichier JSON est nommé "tables.json".</p>';
        });
    }

    // Lance l'application
    initializeCatalogue();
});