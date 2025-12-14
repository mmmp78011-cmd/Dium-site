document.addEventListener('DOMContentLoaded', () => {
    // 1. Références DOM pour l'affichage des totaux et des articles
    const cartItemsContainer = document.getElementById('cart-items');
    const subtotalDisplay = document.getElementById('subtotal');
    const shippingDisplay = document.getElementById('shipping');
    const totalAmountDisplay = document.getElementById('total-amount');
    const totalScreenDisplay = document.getElementById('total-screen-amount'); // Si utilisé
    
    // Coût de livraison fixe
    const shippingCost = 10.00; 
    
    let storedCart = []; // Variable globale pour stocker le panier chargé
    let subtotal = 0; // Variable pour stocker le sous-total calculé

    // 2. Fonction pour calculer et afficher les totaux (Sous-Total et Total)
    function calculateAndDisplayTotals(cartIsEmpty = false) {
        if (cartIsEmpty) {
            subtotal = 0;
        } else {
            // Calculer le sous-total en sommant les prix totaux de chaque article
            subtotal = storedCart.reduce((total, item) => total + (item.price * item.quantity), 0);
        }

        const total = subtotal + shippingCost;

        // Afficher les totaux formatés
        const formattedSubtotal = subtotal.toFixed(2) + ' €';
        const formattedTotal = total.toFixed(2) + ' €';
        
        subtotalDisplay.textContent = formattedSubtotal;
        shippingDisplay.textContent = shippingCost.toFixed(2) + ' €'; 
        totalAmountDisplay.textContent = formattedTotal;
        
        // Mettre à jour l'affichage potentiel sur grand écran si l'élément existe
        if (totalScreenDisplay) {
            totalScreenDisplay.textContent = formattedTotal;
        }
    }

    // 3. Fonction de Chargement du Panier et Affichage des Articles
    function loadAndRenderCart() {
        const storedCartData = localStorage.getItem('cartData');
        
        if (storedCartData) {
            try {
                // Tente de parser les données du panier stockées
                storedCart = JSON.parse(storedCartData); 
            } catch (e) {
                console.error("Erreur lors de la récupération du panier stocké", e);
                storedCart = []; // Panier vide en cas d'erreur de format
            }
        }
        
        // Vider l'affichage statique ou précédent (dans facture.html)
        cartItemsContainer.innerHTML = ''; 

        if (storedCart.length > 0) {
            // Générer le HTML pour chaque article du panier
            const itemsHtml = storedCart.map(item => {
                const itemTotalPrice = item.price * item.quantity;
                
                // Le HTML doit correspondre à la structure .cart-item dans facture.html
                return `
                    <div class="cart-item" data-price="${itemTotalPrice.toFixed(2)}">
                        <span>${item.name} (x${item.quantity})</span>
                        <span class="item-price">${itemTotalPrice.toFixed(2)} €</span>
                    </div>
                `;
            }).join('');

            cartItemsContainer.innerHTML = itemsHtml;
            
            // Calculer les totaux une fois que le panier est affiché
            calculateAndDisplayTotals(false);
        } else {
            // Afficher un message si le panier est vide
            cartItemsContainer.innerHTML = '<div class="cart-item"><span>Panier Vide. Veuillez retourner au catalogue pour choisir vos produits.</span></div>';
            
            // Mettre les totaux à zéro (ou juste frais de port)
            calculateAndDisplayTotals(true); 
        }
    }

    // Chargement initial du panier au chargement de la page
    loadAndRenderCart();

    // 4. Gestion de la soumission du formulaire et de la confirmation de commande
    const form = document.getElementById('billingForm');
    
    form.addEventListener('submit', function(event) {
        event.preventDefault(); 
        
        // Vérification des champs requis (simplifiée)
        if (!document.getElementById('name').value || !document.getElementById('address').value || !document.getElementById('email').value) {
            alert("Veuillez remplir tous les champs obligatoires (Nom, Email, Adresse).");
            return;
        }

        // Empêcher la confirmation si le panier est vide
        if (storedCart.length === 0) {
             alert("Impossible de confirmer. Votre panier est vide.");
             // On pourrait rediriger ici: window.location.href = "catalogue.html";
             return;
        }

        // Collecte des données du formulaire pour une potentielle sauvegarde
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value
        };

        const totalOrder = document.getElementById('total-amount').textContent;

        // --- ÉTAPE CRUCIALE : TRAITEMENT ET NETTOYAGE ---
        
        // Simulation de l'envoi de la commande à un serveur
        console.log("--- Commande Confirmée ---");
        console.log("Informations Client :", formData);
        console.log("Articles Commandés :", storedCart); // Le récapitulatif des produits est ici!
        console.log("Total Final :", totalOrder);
        
        // Message de confirmation au client
        alert(`Félicitations, ${formData.name} ! Votre commande de ${totalOrder} a été CONFIRMÉE. Merci pour votre achat !`);
        
        // Vider le panier dans le localStorage après confirmation
        localStorage.removeItem('cartData');
        
        // Redirection vers une page de succès ou l'accueil
        window.location.href = "homepage.html";
    });





    // 4. Gestion de la soumission du formulaire et de la confirmation de commande
    const forme = document.getElementById('billingForm');
    
    forme.addEventListener('submit', function(event) {
        event.preventDefault(); 
        
        // ... (Vérifications des champs requis et panier vide restent les mêmes) ...

        if (!document.getElementById('name').value || !document.getElementById('address').value || !document.getElementById('email').value) {
            alert("Veuillez remplir tous les champs obligatoires (Nom, Email, Adresse).");
            return;
        }

        if (storedCart.length === 0) {
             alert("Impossible de confirmer. Votre panier est vide.");
             return;
        }

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value
        };

        const totalOrder = document.getElementById('total-amount').textContent;

        // --- GÉNERATION DU CORPS DE L'EMAIL ---
        let emailBody = `Nouvelle Commande Confirmée:\n\n`;
        emailBody += `--- CLIENT ---\n`;
        emailBody += `Nom: ${formData.name}\n`;
        emailBody += `Email Client: ${formData.email}\n`;
        emailBody += `Téléphone: ${formData.phone || 'Non fourni'}\n`;
        emailBody += `Adresse: ${formData.address}\n\n`;
        
        emailBody += `--- ARTICLES (${storedCart.length} produits) ---\n`;
        
        // Ajouter les détails du panier
        storedCart.forEach(item => {
            emailBody += `- ${item.name} (Taille: ${item.size}, Qte: ${item.quantity}) @ ${item.price.toFixed(2)}€ l'unité\n`;
        });
        
        emailBody += `\n--- TOTAL ---\n`;
        emailBody += `Sous-Total: ${subtotal.toFixed(2)} €\n`;
        emailBody += `Frais de Livraison: ${shippingCost.toFixed(2)} €\n`;
        emailBody += `TOTAL FINAL: ${totalOrder}\n\n`;

        // Encodage du contenu pour le lien mailto
        const mailtoLink = `mmmp78011@gmail.com` +
                           `subject=${encodeURIComponent('Nouvelle Commande MAISON DIUM - ' + formData.name)}` +
                           `&body=${encodeURIComponent(emailBody)}`;

        // --- ENVOI SIMULÉ / NETTOYAGE ---
        
        // Ouvre le client de messagerie du client
        window.location.href = mailtoLink;
        
        // ATTENTION : Le code ci-dessous s'exécutera immédiatement, 
        // avant que le client ait envoyé l'email.
        
        alert(`Votre commande de ${totalOrder} a été CONFIRMÉE. Veuillez vérifier votre logiciel de messagerie.`);
        
        // Vider le panier après "confirmation"
        localStorage.removeItem('cartData');
        
        // Redirection
        setTimeout(() => {
             window.location.href = "homepage.html";
        }, 1000); // Délai pour laisser le temps d'ouvrir le client mail
    });

    localStorage.removeItem('cartData');
});