document.addEventListener('DOMContentLoaded', () => {
    // --- State Management & Persistence ---
    const STORAGE_KEY_CART = 'velvet_bean_cart_v1';
    const STORAGE_KEY_REVIEWS = 'velvet_bean_reviews_v1';

    let cart = loadFromStorage(STORAGE_KEY_CART, []);
    let currentCategory = 'all';

    // --- Menu Database (Ensuring all Unsplash images are verified and reliable) ---
    const menuItems = [
        {
            id: 'm1',
            name: 'Velvet Signature Espresso',
            category: 'espresso',
            price: 4.50,
            desc: 'Double shot of our dark roasted Ethiopian micro-lot with velvety crema and notes of dark chocolate and bergamot.',
            image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80',
            badge: 'Bestseller'
        },
        {
            id: 'm2',
            name: 'Ethiopian Yirgacheffe Pour Over',
            category: 'pour-over',
            price: 6.75,
            desc: 'Hand-poured V60 extraction highlighting bright floral aromas, jasmine notes, and crisp citrus undertones.',
            image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
            badge: 'Single Origin'
        },
        {
            id: 'm3',
            name: 'Silky Flat White',
            category: 'espresso',
            price: 5.25,
            desc: 'Ristretto double shot folded seamlessly with micro-foamed organic whole milk or barista oat milk.',
            image: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80',
            badge: 'Popular'
        },
        {
            id: 'm4',
            name: 'Nitro Cold Brew Infusion',
            category: 'cold-brew',
            price: 6.25,
            desc: 'Cold-steeped for 24 hours and infused with nitrogen for a cascading stout-like pour and naturally sweet finish.',
            image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
            badge: 'Refreshing'
        },
        {
            id: 'm5',
            name: 'Artisanal Cortado',
            category: 'espresso',
            price: 4.85,
            desc: 'Equal parts robust espresso and warm textured milk served in a traditional glass tumbler.',
            image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80',
            badge: 'Classic'
        },
        {
            id: 'm6',
            name: 'Ceremonial Grade Matcha Latte',
            category: 'specialties',
            price: 7.00,
            desc: 'First-harvest stone-ground Uji matcha whisked with velvety steamed oat milk and a touch of organic vanilla bean.',
            image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
            badge: 'Superfood'
        },
        {
            id: 'm7',
            name: 'Guatemala Antigua Whole Beans (340g)',
            category: 'beans',
            price: 22.00,
            desc: 'Tasting notes of roasted almond, green apple, and milk chocolate. Volcanic soil grown at 1,600 meters.',
            image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
            badge: 'Roast of the Month'
        },
        {
            id: 'm8',
            name: 'Bourbon Vanilla Bean Affogato',
            category: 'specialties',
            price: 7.50,
            desc: 'A scoop of artisanal Madagascar vanilla bean gelato drowned in a piping hot double shot of signature espresso.',
            image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=800&q=80',
            badge: 'Indulgent'
        }
    ];

    // --- DOM Elements ---
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const menuGrid = document.getElementById('menu-grid');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const cartTrigger = document.getElementById('cart-trigger');
    const cartBadge = document.getElementById('cart-badge');
    const reservationTriggers = document.querySelectorAll('.reservation-trigger');
    const reviewCards = document.querySelectorAll('.review-card');
    const prevReviewBtn = document.getElementById('prev-review');
    const nextReviewBtn = document.getElementById('next-review');

    // --- LocalStorage Helper Functions ---
    function loadFromStorage(key, fallback) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : fallback;
        } catch (err) {
            console.error('Error reading from localStorage:', err);
            return fallback;
        }
    }

    function saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (err) {
            console.error('Error writing to localStorage:', err);
        }
    }

    // --- Toast Notification System ---
    function showToast(message, type = 'success') {
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.style.cssText = 'position:fixed; bottom:24px; right:24px; z-index:9999; display:flex; flex-direction:column; gap:12px; pointer-events:none;';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const borderColor = type === 'success' ? 'var(--gold-primary)' : '#e74c3c';
        toast.style.cssText = `
            background: var(--bg-secondary);
            color: var(--text-primary);
            border: 1px solid ${borderColor};
            padding: 14px 20px;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-elevated);
            font-size: 0.92rem;
            font-weight: 500;
            pointer-events: auto;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
            display: flex;
            align-items: center;
            gap: 12px;
            max-width: 380px;
        `;

        const iconSvg = type === 'success' 
            ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
            : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e74c3c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';

        toast.innerHTML = `${iconSvg}<span>${message}</span>`;
        toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // --- Mobile Menu Toggle ---
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
            mobileToggle.setAttribute('aria-expanded', !isExpanded);
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('mobile-open');
        });

        // Close on nav link click
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('mobile-open');
            });
        });
    }

    // --- Render Menu Items ---
    function renderMenu(category = 'all') {
        if (!menuGrid) return;
        currentCategory = category;

        const filtered = category === 'all' 
            ? menuItems 
            : menuItems.filter(item => item.category === category);

        menuGrid.innerHTML = '';

        if (filtered.length === 0) {
            menuGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 4rem 0; color: var(--text-muted);">
                    <p>No exquisite creations found in this category.</p>
                </div>
            `;
            return;
        }

        filtered.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'menu-card';
            card.style.animationDelay = `${index * 0.08}s`;
            
            card.innerHTML = `
                <div class="menu-card-img-wrap">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                    ${item.badge ? `<span class="menu-card-badge">${item.badge}</span>` : ''}
                </div>
                <div class="menu-card-body">
                    <div class="menu-card-header">
                        <h3 class="menu-card-title">${item.name}</h3>
                        <span class="menu-card-price">$${item.price.toFixed(2)}</span>
                    </div>
                    <p class="menu-card-desc">${item.desc}</p>
                    <div class="menu-card-footer">
                        <span class="menu-card-meta">Fresh & Artisanal</span>
                        <button type="button" class="btn btn-primary btn-add-cart" data-id="${item.id}">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            <span>Add to Order</span>
                        </button>
                    </div>
                </div>
            `;
            menuGrid.appendChild(card);
        });

        // Attach event listeners to Add to Order buttons
        menuGrid.querySelectorAll('.btn-add-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                addToCart(id);
            });
        });
    }

    // Tab Filtering Events
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            const target = e.currentTarget;
            target.classList.add('active');
            target.setAttribute('aria-selected', 'true');
            const category = target.getAttribute('data-category');
            renderMenu(category);
        });
    });

    // --- Cart & Drawer Management ---
    function updateCartBadge() {
        if (!cartBadge) return;
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalCount;
        cartBadge.classList.add('bump');
        setTimeout(() => cartBadge.classList.remove('bump'), 200);
    }

    function addToCart(id) {
        const product = menuItems.find(i => i.id === id);
        if (!product) return;

        const existing = cart.find(i => i.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        saveToStorage(STORAGE_KEY_CART, cart);
        updateCartBadge();
        showToast(`Added "${product.name}" to your order.`);
    }

    function updateCartQuantity(id, change) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        saveToStorage(STORAGE_KEY_CART, cart);
        updateCartBadge();
        renderCartDrawerContent();
    }

    function getCartSubtotal() {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    // Create & Render Cart / Order Drawer
    function renderCartDrawerContent() {
        let drawer = document.getElementById('cart-drawer');
        if (!drawer) {
            drawer = document.createElement('div');
            drawer.id = 'cart-drawer';
            drawer.className = 'modal-backdrop';
            drawer.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.75); backdrop-filter:blur(6px); z-index:1000; display:flex; justify-content:flex-end; opacity:0; transition:opacity 0.3s ease; pointer-events:none;';
            document.body.appendChild(drawer);

            drawer.addEventListener('click', (e) => {
                if (e.target === drawer) closeCartDrawer();
            });
        }

        const subtotal = getCartSubtotal();
        const tax = subtotal * 0.0825;
        const total = subtotal > 0 ? subtotal + tax : 0;

        drawer.innerHTML = `
            <div class="drawer-panel" style="background:var(--bg-secondary); width:100%; max-width:480px; height:100%; display:flex; flex-direction:column; border-left:1px solid var(--border-color); transform:translateX(100%); transition:transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); box-shadow:var(--shadow-elevated);">
                <div class="drawer-header" style="padding:1.5rem; border-bottom:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between;">
                    <h2 style="font-family:var(--font-serif); font-size:1.5rem; color:var(--text-primary);">Your Artisanal Order</h2>
                    <button type="button" class="btn-close-drawer" aria-label="Close Order Drawer" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; padding:4px;">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
                <div class="drawer-body" style="flex:1; overflow-y:auto; padding:1.5rem; display:flex; flex-direction:column; gap:1.25rem;">
                    ${cart.length === 0 ? `
                        <div style="text-align:center; padding:4rem 1rem; color:var(--text-muted); display:flex; flex-direction:column; align-items:center; gap:1rem;">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4;"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                            <p style="font-size:1.05rem;">Your cart is currently empty.</p>
                            <a href="#menu" class="btn btn-secondary" onclick="document.getElementById('cart-drawer').style.opacity='0'; setTimeout(()=>document.getElementById('cart-drawer').remove(), 300);">Explore Menu</a>
                        </div>
                    ` : cart.map(item => `
                        <div style="display:flex; gap:1rem; align-items:center; background:var(--bg-primary); padding:1rem; border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
                            <img src="${item.image}" alt="${item.name}" style="width:64px; height:64px; object-fit:cover; border-radius:var(--radius-sm);">
                            <div style="flex:1;">
                                <h4 style="font-size:0.95rem; color:var(--text-primary); margin-bottom:0.2rem;">${item.name}</h4>
                                <span style="font-size:0.9rem; color:var(--gold-primary); font-weight:600;">$${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                            <div style="display:flex; align-items:center; gap:0.5rem; background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:var(--radius-full); padding:2px 8px;">
                                <button type="button" class="cart-qty-btn" data-id="${item.id}" data-change="-1" style="color:var(--text-secondary); font-size:1rem; font-weight:bold; padding:0 4px;">-</button>
                                <span style="font-size:0.9rem; font-weight:600; min-width:18px; text-align:center;">${item.quantity}</span>
                                <button type="button" class="cart-qty-btn" data-id="${item.id}" data-change="1" style="color:var(--text-secondary); font-size:1rem; font-weight:bold; padding:0 4px;">+</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                ${cart.length > 0 ? `
                    <div class="drawer-footer" style="padding:1.5rem; border-top:1px solid var(--border-subtle); background:var(--bg-primary);">
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem; color:var(--text-secondary);">
                            <span>Subtotal</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:1rem; font-size:0.9rem; color:var(--text-secondary);">
                            <span>Estimated Tax (8.25%)</span>
                            <span>$${tax.toFixed(2)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:1.5rem; font-size:1.15rem; font-weight:700; color:var(--text-primary); border-top:1px solid var(--border-subtle); padding-top:0.75rem;">
                            <span>Total</span>
                            <span style="color:var(--gold-primary);">$${total.toFixed(2)}</span>
                        </div>
                        <button type="button" id="checkout-btn" class="btn btn-primary" style="width:100%;">Proceed to Secure Checkout</button>
                    </div>
                ` : ''}
            </div>
        `;

        // Bind events inside drawer
        drawer.querySelector('.btn-close-drawer').addEventListener('click', closeCartDrawer);
        drawer.querySelectorAll('.cart-qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const change = parseInt(e.currentTarget.getAttribute('data-change'), 10);
                updateCartQuantity(id, change);
            });
        });

        const checkoutBtn = drawer.querySelector('#checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', openCheckoutModal);
        }

        // Animate in
        requestAnimationFrame(() => {
            drawer.style.opacity = '1';
            drawer.querySelector('.drawer-panel').style.transform = 'translateX(0)';
        });
        document.body.style.overflow = 'hidden';
    }

    function closeCartDrawer() {
        const drawer = document.getElementById('cart-drawer');
        if (!drawer) return;
        drawer.style.opacity = '0';
        drawer.querySelector('.drawer-panel').style.transform = 'translateX(100%)';
        setTimeout(() => drawer.remove(), 300);
        document.body.style.overflow = '';
    }

    if (cartTrigger) {
        cartTrigger.addEventListener('click', renderCartDrawerContent);
    }

    // --- Secure Checkout Simulation Modal ---
    function openCheckoutModal() {
        closeCartDrawer();
        let modal = document.getElementById('checkout-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'checkout-modal';
            modal.className = 'modal-backdrop';
            modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.8); backdrop-filter:blur(8px); z-index:1100; display:flex; align-items:center; justify-content:center; padding:1.5rem; opacity:0; transition:opacity 0.3s ease; pointer-events:none;';
            document.body.appendChild(modal);

            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeCheckoutModal();
            });
        }

        const subtotal = getCartSubtotal();
        const tax = subtotal * 0.0825;
        const total = subtotal + tax;

        modal.innerHTML = `
            <div class="modal-box" style="background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:var(--radius-lg); width:100%; max-width:560px; max-height:90vh; overflow-y:auto; box-shadow:var(--shadow-elevated); transform:scale(0.95); transition:transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);">
                <div style="padding:1.75rem 2rem; border-bottom:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between;">
                    <h3 style="font-family:var(--font-serif); font-size:1.6rem; color:var(--text-primary);">Secure Online Checkout</h3>
                    <button type="button" id="close-checkout" style="background:none; border:none; color:var(--text-secondary); cursor:pointer;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="checkout-form" style="padding:2rem; display:flex; flex-direction:column; gap:1.25rem;">
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
                        <div>
                            <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Full Name *</label>
                            <input type="text" id="chk-name" required placeholder="Eleanor Vance" style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                        </div>
                        <div>
                            <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Phone Number *</label>
                            <input type="tel" id="chk-phone" required placeholder="(555) 234-5678" style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                        </div>
                    </div>
                    <div>
                        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Pickup Time *</label>
                        <select id="chk-time" required style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                            <option value="">Select pickup window...</option>
                            <option value="ASAP (approx. 15-20 mins)">ASAP (~15-20 mins)</option>
                            <option value="In 30 Minutes">In 30 Minutes</option>
                            <option value="In 45 Minutes">In 45 Minutes</option>
                            <option value="In 1 Hour">In 1 Hour</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Payment Card (Simulated) *</label>
                        <input type="text" required placeholder="•••• •••• •••• 4242" value="4242 •••• •••• 4242" style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                    </div>
                    <div style="background:var(--bg-primary); padding:1rem; border-radius:var(--radius-md); border:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.9rem; color:var(--text-secondary);">Total to charge:</span>
                        <span style="font-family:var(--font-serif); font-size:1.35rem; color:var(--gold-primary); font-weight:700;">$${total.toFixed(2)}</span>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width:100%; margin-top:0.5rem;">Complete Order</button>
                </form>
            </div>
        `;

        modal.querySelector('#close-checkout').addEventListener('click', closeCheckoutModal);
        modal.querySelector('#checkout-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = modal.querySelector('#chk-name').value.trim();
            if (!name) {
                showToast('Please enter your full name.', 'error');
                return;
            }

            // Success state
            cart = [];
            saveToStorage(STORAGE_KEY_CART, cart);
            updateCartBadge();
            closeCheckoutModal();
            showToast(`Order successfully placed! We are preparing your items, ${name}.`);
        });

        requestAnimationFrame(() => {
            modal.style.opacity = '1';
            modal.querySelector('.modal-box').style.transform = 'scale(1)';
        });
        document.body.style.overflow = 'hidden';
    }

    function closeCheckoutModal() {
        const modal = document.getElementById('checkout-modal');
        if (!modal) return;
        modal.style.opacity = '0';
        modal.querySelector('.modal-box').style.transform = 'scale(0.95)';
        setTimeout(() => modal.remove(), 300);
        document.body.style.overflow = '';
    }

    // --- Table Reservation Modal ---
    function openReservationModal() {
        let modal = document.getElementById('reservation-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'reservation-modal';
            modal.className = 'modal-backdrop';
            modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.8); backdrop-filter:blur(8px); z-index:1100; display:flex; align-items:center; justify-content:center; padding:1.5rem; opacity:0; transition:opacity 0.3s ease; pointer-events:none;';
            document.body.appendChild(modal);

            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeReservationModal();
            });
        }

        modal.innerHTML = `
            <div class="modal-box" style="background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:var(--radius-lg); width:100%; max-width:560px; max-height:90vh; overflow-y:auto; box-shadow:var(--shadow-elevated); transform:scale(0.95); transition:transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);">
                <div style="padding:1.75rem 2rem; border-bottom:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between;">
                    <h3 style="font-family:var(--font-serif); font-size:1.6rem; color:var(--text-primary);">Reserve a Table</h3>
                    <button type="button" id="close-res" style="background:none; border:none; color:var(--text-secondary); cursor:pointer;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="reservation-form" style="padding:2rem; display:flex; flex-direction:column; gap:1.25rem;">
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
                        <div>
                            <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Full Name *</label>
                            <input type="text" id="res-name" required placeholder="Julian Thorne" style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                        </div>
                        <div>
                            <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Email Address *</label>
                            <input type="email" id="res-email" required placeholder="julian@example.com" style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                        </div>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
                        <div>
                            <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Date *</label>
                            <input type="date" id="res-date" required style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                        </div>
                        <div>
                            <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Time Slot *</label>
                            <select id="res-time" required style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                                <option value="">Select time...</option>
                                <option value="08:00 AM">08:00 AM</option>
                                <option value="09:30 AM">09:30 AM</option>
                                <option value="11:00 AM">11:00 AM</option>
                                <option value="01:00 PM">01:00 PM</option>
                                <option value="03:30 PM">03:30 PM</option>
                                <option value="05:00 PM">05:00 PM</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Number of Guests *</label>
                        <select id="res-guests" required style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary);">
                            <option value="1">1 Person (Solo Cupping)</option>
                            <option value="2" selected>2 Guests (Intimate Table)</option>
                            <option value="4">4 Guests</option>
                            <option value="6">6 Guests (Corner Booth)</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block; font-size:0.85rem; color:var(--text-secondary); margin-bottom:0.4rem;">Special Seating Requests</label>
                        <textarea id="res-notes" rows="2" placeholder="Quiet corner, natural light, etc." style="width:100%; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.75rem 1rem; border-radius:var(--radius-sm); color:var(--text-primary); resize:none;"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width:100%; margin-top:0.5rem;">Confirm Reservation</button>
                </form>
            </div>
        `;

        // Set default date to today
        const todayStr = new Date().toISOString().split('T')[0];
        modal.querySelector('#res-date').value = todayStr;

        modal.querySelector('#close-res').addEventListener('click', closeReservationModal);
        modal.querySelector('#reservation-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = modal.querySelector('#res-name').value.trim();
            const time = modal.querySelector('#res-time').value;
            const guests = modal.querySelector('#res-guests').value;
            if (!name || !time) {
                showToast('Please complete all required fields.', 'error');
                return;
            }

            closeReservationModal();
            showToast(`Table reserved for ${guests} guests at ${time}! We look forward to hosting you, ${name}.`);
        });

        requestAnimationFrame(() => {
            modal.style.opacity = '1';
            modal.querySelector('.modal-box').style.transform = 'scale(1)';
        });
        document.body.style.overflow = 'hidden';
    }

    function closeReservationModal() {
        const modal = document.getElementById('reservation-modal');
        if (!modal) return;
        modal.style.opacity = '0';
        modal.querySelector('.modal-box').style.transform = 'scale(0.95)';
        setTimeout(() => modal.remove(), 300);
        document.body.style.overflow = '';
    }

    reservationTriggers.forEach(btn => {
        btn.addEventListener('click', openReservationModal);
    });

    // --- Customer Reviews Carousel ---
    let currentReviewIndex = 0;
    function showReview(index) {
        if (reviewCards.length === 0) return;
        reviewCards.forEach((card, i) => {
            card.style.display = i === index ? 'flex' : 'none';
            card.style.opacity = i === index ? '1' : '0';
        });
    }

    if (prevReviewBtn && nextReviewBtn && reviewCards.length > 0) {
        showReview(currentReviewIndex);

        prevReviewBtn.addEventListener('click', () => {
            currentReviewIndex = (currentReviewIndex - 1 + reviewCards.length) % reviewCards.length;
            showReview(currentReviewIndex);
        });

        nextReviewBtn.addEventListener('click', () => {
            currentReviewIndex = (currentReviewIndex + 1) % reviewCards.length;
            showReview(currentReviewIndex);
        });
    }

    // --- Scroll Intersection Observer for Entrance Animations ---
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.15
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        scrollObserver.observe(el);
    });

    // --- Newsletter Form Submission ---
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const email = emailInput ? emailInput.value.trim() : '';
            if (!email || !email.includes('@')) {
                showToast('Please enter a valid email address.', 'error');
                return;
            }
            newsletterForm.reset();
            showToast('Welcome to our inner circle! Check your inbox for your 15% welcome voucher.');
        });
    }

    // --- Initialization ---
    renderMenu('all');
    updateCartBadge();
});
