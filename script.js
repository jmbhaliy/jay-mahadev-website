// ==========================================
// JAY MAHADEV - COMPLETE D2C STOREFRONT & CHECKOUT SYSTEM (PART 1)
// ==========================================

window.escapeHTML = window.escapeHTML || function(val) {
    return String(val ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
};

let cart = JSON.parse(localStorage.getItem("jayMahadevCart")) || [];
let allStoreProducts = [];

// 1. HEADER CART BUTTON
const navbar = document.querySelector(".navbar");
const cartButton = document.createElement("button");
cartButton.className = "cart-button";
cartButton.innerHTML = "🛒 Cart (0)";
cartButton.style.cssText = `
    background: linear-gradient(135deg,#f5d58a,#b88632);
    color: #111;
    padding: 12px 22px;
    border: none;
    border-radius: 4px;
    font-weight: bold;
    cursor: pointer;
`;

const headerActions = document.querySelector(".header-actions");
if (headerActions) {
    headerActions.appendChild(cartButton);
}

// 2. CART & CHECKOUT MODAL PANEL
const cartPanel = document.createElement("div");
cartPanel.id = "cart-overlay";
cartPanel.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.78);
    backdrop-filter: blur(6px);
    z-index: 99999;
    align-items: center;
    justify-content: center;
    padding: 15px;
    box-sizing: border-box;
    overflow-y: auto;
`;

const cartWindow = document.createElement("div");
cartWindow.style.cssText = `
    width: 100%;
    max-width: 1150px;
    max-height: 92vh;
    overflow-y: auto;
    background: #FAF8F2;
    color: #24372D;
    border: 2px solid #C6A45B;
    border-radius: 22px;
    padding: 25px;
    box-sizing: border-box;
    box-shadow: 0 25px 80px rgba(0,0,0,0.4);
    font-family: Arial, sans-serif;
`;

cartWindow.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #D8C69A;padding-bottom:18px;gap:10px;">
        <div>
            <h2 style="color:#174C38;margin:0;font-size:26px;letter-spacing:0.5px;">🛒 Your Cart</h2>
            <p style="color:#786B51;margin:7px 0 0;font-size:12px;letter-spacing:2px;font-weight:bold;">JAY MAHADEV</p>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:12px;">
            <span style="color:#A17B32;font-size:12px;font-weight:bold;letter-spacing:1px;">PREMIUM COLLECTION</span>
            <button id="close-cart-top" type="button" style="
                width:42px;height:42px;min-width:42px;background:#E00000 !important;color:#FFFFFF !important;
                border:2px solid #FFFFFF !important;border-radius:50%;font-size:28px;font-weight:bold;
                line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;
                box-shadow:0 3px 12px rgba(224,0,0,0.35);
            ">×</button>
        </div>
    </div>

    <div id="cart-items" style="margin-top:22px;color:#24372D;"></div>

    <div style="background:#FFFFFF;border:1px dashed #C6A45B;padding:15px;border-radius:12px;margin-top:18px;">
        <label style="display:block;color:#174C38;font-weight:bold;margin-bottom:8px;">🎟️ Have a Coupon / Festival Offer Code?</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" id="cartCouponInput" placeholder="Enter Coupon Code"
                style="flex:1;min-width:160px;padding:11px;border:1px solid #C6A45B;border-radius:8px;text-transform:uppercase;">
            <button type="button" id="applyCartCouponBtn"
                style="padding:11px 20px;background:#174C38;color:#fff;border:1px solid #C6A45B;border-radius:8px;font-weight:bold;cursor:pointer;">
                APPLY
            </button>
            <button type="button" id="removeCartCouponBtn"
                style="display:none;padding:11px 14px;background:#dc2626;color:#fff;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">
                ✕
            </button>
        </div>
        <p id="cartCouponMsg" style="margin:8px 0 0;font-size:13px;font-weight:bold;"></p>
    </div>

    <div style="background:#F0EBDD;border:1px solid #D2BC83;padding:18px;border-radius:13px;margin-top:16px;">
        <p id="cart-discount-line" style="display:none;color:#15803D;margin:0 0 8px;font-weight:bold;font-size:15px;"></p>
        <h3 id="cart-total" style="color:#174C38;margin:0;font-size:23px;font-weight:bold;">Total: ₹0</h3>
    </div>

    <button id="close-cart" style="
        margin-top:18px;width:100%;padding:14px;background:#174C38;color:#FFFFFF;
        border:1px solid #C6A45B;border-radius:9px;font-weight:bold;cursor:pointer;font-size:15px;
    ">Continue Shopping</button>
`;

cartPanel.appendChild(cartWindow);
document.body.appendChild(cartPanel);

// 3. SILENT ADD TO CART TOAST MESSAGE (NO POPUP INTERRUPT)
function showBottomToast(msg) {
    let toast = document.getElementById("jmBottomToast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "jmBottomToast";
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #0f3d2e, #134E4A);
            color: #FFE08A;
            border: 2px solid #D6A84F;
            padding: 13px 24px;
            border-radius: 30px;
            font-weight: 800;
            font-size: 14px;
            box-shadow: 0 10px 28px rgba(0,0,0,0.35);
            z-index: 99999999;
            white-space: nowrap;
        `;
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.display = "block";
    clearTimeout(window._jmToastTimer);
    window._jmToastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 2800);
}

// 4. ROYAL BOTANICAL, AMAZON/FLIPKART 1:1 SQUARE PRODUCT GRID & RESPONSIVE CSS
(function injectLuxuryStyles() {
    const style = document.createElement("style");
    style.textContent = `
        section.hero#home {
            background: radial-gradient(circle at top right, rgba(214, 168, 79, 0.18), transparent 45%),
                        linear-gradient(135deg, #0b2e23 0%, #134E4A 52%, #0f3d2e 100%);
            color: #ffffff;
            padding: 58px 20px;
            text-align: center;
            border-bottom: 3px solid #D6A84F;
            position: relative;
        }
        section.hero#home .hero-content { max-width: 860px; margin: 0 auto; }
        section.hero#home .hero-badge {
            display: inline-block; background: rgba(214, 168, 79, 0.15); border: 1px solid #D6A84F;
            color: #FFE08A; padding: 6px 18px; border-radius: 30px; font-size: 12px; font-weight: 700;
            letter-spacing: 1.2px; margin-bottom: 16px;
        }
        section.hero#home h1 { margin: 0 0 14px; font-size: clamp(30px, 5vw, 46px); color: #FFE08A; line-height: 1.2; }
        section.hero#home p { max-width: 650px; margin: 0 auto 26px; color: #d1fae5; font-size: clamp(15px, 2vw, 17px); line-height: 1.65; }
        section.hero#home .hero-btn {
            display: inline-block; background: linear-gradient(135deg, #D6A84F, #f59e0b); color: #0f3d2e;
            padding: 14px 32px; border-radius: 30px; font-weight: 900; text-decoration: none; font-size: 15px;
            box-shadow: 0 8px 24px rgba(214, 168, 79, 0.35);
        }
        section.hero#home .hero-highlights {
            display: flex; justify-content: center; gap: 24px; flex-wrap: wrap; font-size: 14px; font-weight: bold;
            color: #FFE08A; border-top: 1px solid rgba(214, 168, 79, 0.25); padding-top: 18px; margin-top: 26px;
        }

        /* Responsive Product Grid: Desktop 3-4 cols, Tablet 3 cols, Mobile 2 cols */
        #websiteProductList {
            display: grid !important;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)) !important;
            gap: 18px !important;
            align-items: stretch !important;
        }

        /* Uniform Product Card */
        #websiteProductList .product-card {
            position: relative !important;
            border: 1px solid #e2e8f0 !important;
            border-radius: 16px !important;
            background: #ffffff !important;
            box-shadow: 0 4px 16px rgba(15, 61, 46, 0.06) !important;
            cursor: pointer !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            overflow: hidden !important;
            padding: 12px !important;
            transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
        }
        #websiteProductList .product-card:hover {
            transform: translateY(-4px);
            border-color: #D6A84F !important;
            box-shadow: 0 12px 28px rgba(15, 61, 46, 0.14) !important;
        }

        /* 1:1 Square Image Container — Zero Cropping, Pure White Background */
        .jm-card-img-wrap {
            width: 100%;
            aspect-ratio: 1 / 1;
            border-radius: 12px;
            overflow: hidden;
            background: #ffffff;
            border: 1px solid #f1f5f9;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;
            box-sizing: border-box;
        }
        .jm-card-img-wrap img {
            width: 100%;
            height: 100%;
            object-fit: contain !important;
            object-position: center !important;
            display: block;
            transition: transform 0.25s ease;
        }
        #websiteProductList .product-card:hover .jm-card-img-wrap img {
            transform: scale(1.04);
        }

        .jm-clean-title {
            margin: 10px 0 6px !important; font-size: 15px !important; font-weight: 800 !important;
            color: #134E4A !important; line-height: 1.35 !important; display: -webkit-box !important;
            -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important;
            min-height: 40px; text-align: left;
        }
        .jm-clean-price-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .jm-clean-final-price { font-size: 17px; font-weight: 900; color: #0F766E; }
        .jm-clean-mrp { font-size: 12.5px; color: #94a3b8; text-decoration: line-through; }
        .jm-clean-off-tag { background: #fee2e2; color: #dc2626; font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 6px; }
        .jm-clean-btn-group { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: auto; }
        .jm-clean-add-btn {
            padding: 9px 6px !important; background: #f0fdf4 !important; color: #134E4A !important;
            border: 1.5px solid #0F766E !important; border-radius: 9px !important; font-weight: 800 !important;
            font-size: 12px !important; cursor: pointer !important; width: 100% !important;
        }
        .jm-clean-buy-btn {
            padding: 9px 6px !important; background: linear-gradient(135deg, #D6A84F, #f59e0b) !important;
            color: #0f3d2e !important; border: 1.5px solid #b45309 !important; border-radius: 9px !important;
            font-weight: 900 !important; font-size: 12px !important; cursor: pointer !important; width: 100% !important;
        }

        /* Product Detail Modal Gallery & Thumbnails */
        .jm-detail-main-stage {
            width: 100%;
            aspect-ratio: 1 / 1;
            max-height: 380px;
            background: #ffffff;
            border: 1.5px solid #e2e8f0;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 12px;
            box-sizing: border-box;
            position: relative;
            cursor: zoom-in;
        }
        .jm-detail-main-stage img {
            width: 100%;
            height: 100%;
            object-fit: contain !important;
            object-position: center !important;
            display: block;
        }
        .jm-thumb-btn {
            width: 58px;
            height: 58px;
            padding: 4px;
            background: #ffffff;
            border: 2px solid #cbd5e1;
            border-radius: 10px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            transition: border-color 0.2s ease, transform 0.15s ease;
        }
        .jm-thumb-btn.active {
            border-color: #0F766E;
            box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.2);
        }
        .jm-thumb-btn img {
            width: 100%;
            height: 100%;
            object-fit: contain !important;
        }

        /* FAQ Accordion */
        .jm-faq-item { background: #ffffff; border: 1px solid #d1fae5; border-left: 4px solid #D6A84F; border-radius: 12px; margin-bottom: 10px; overflow: hidden; }
        .jm-faq-q { width: 100%; text-align: left; background: #f8fafc; border: none; padding: 14px 18px; font-weight: 700; color: #134E4A; font-size: 15px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
        .jm-faq-a { display: none; padding: 14px 18px; color: #334155; font-size: 14px; line-height: 1.65; background: #ffffff; border-top: 1px solid #f1f5f9; }

        /* Tablet Grid */
        @media (max-width: 1024px) {
            #websiteProductList {
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                gap: 14px !important;
            }
        }

        /* Mobile 2-Column Responsive Grid */
        @media (max-width: 768px) {
            header.navbar .logo span { font-size: 12px !important; letter-spacing: 0.8px !important; line-height: 1.25 !important; display: inline-block !important; }
            #websiteProductList {
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                gap: 10px !important;
                padding: 0 8px !important;
            }
            #websiteProductList .product-card { padding: 8px !important; }
            .jm-card-img-wrap { padding: 6px; }
            .jm-clean-title { font-size: 13px !important; min-height: 35px; }
            .jm-clean-final-price { font-size: 15px !important; }
            .jm-clean-mrp { font-size: 11px !important; }
            .jm-clean-off-tag { font-size: 9.5px !important; padding: 1px 5px !important; }
            .jm-clean-btn-group { grid-template-columns: 1fr !important; gap: 5px !important; }
            .jm-clean-add-btn, .jm-clean-buy-btn { padding: 7px 6px !important; font-size: 11.5px !important; }
            #jmFloatingQuickBar { bottom: 72px !important; right: 10px !important; gap: 6px !important; }
            #jmFloatingQuickBar button { padding: 8px 12px !important; font-size: 11.5px !important; }
        }
    `;
    document.head.appendChild(style);
})();

// 5. WISHLIST & FLOATING QUICK BAR
const WISHLIST_KEY = "jay_mahadev_wishlist_v1";
function getWishlist() {
    try { return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]").map(String); } catch { return []; }
}
function saveWishlist(list) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    const badge = document.getElementById("headerWishlistCount");
    if (badge) badge.textContent = list.length;
}
window.toggleProductWishlist = function(pid) {
    const idStr = String(pid);
    let list = getWishlist();
    list = list.includes(idStr) ? list.filter(x => x !== idStr) : [...list, idStr];
    saveWishlist(list);
    document.querySelectorAll(".jm-wishlist-btn").forEach(btn => {
        const active = list.includes(String(btn.dataset.pid || ""));
        btn.innerHTML = active ? "❤️" : "🤍";
        btn.style.background = active ? "#fee2e2" : "#ffffff";
        btn.style.borderColor = active ? "#ef4444" : "#D6A84F";
    });
};

if (!document.getElementById("jmFloatingQuickBar")) {
    const bar = document.createElement("div");
    bar.id = "jmFloatingQuickBar";
    bar.style.cssText = "position:fixed;bottom:85px;right:18px;z-index:9990;display:flex;flex-direction:column;gap:10px;";
    bar.innerHTML = `
        <button type="button" id="openWishlistModalBtn" style="background:linear-gradient(135deg,#0f3d2e,#174d37);color:#FFE08A;border:2px solid #D6A84F;padding:11px 16px;border-radius:30px;font-weight:bold;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.25);font-size:13px;">
            ❤️ Wishlist (<span id="headerWishlistCount">${getWishlist().length}</span>)
        </button>
        <button type="button" id="openLiveTrackModalBtn" style="background:linear-gradient(135deg,#D6A84F,#b8860b);color:#0f3d2e;border:2px solid #0f3d2e;padding:11px 16px;border-radius:30px;font-weight:900;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.25);font-size:13px;">
            🚚 Track Order
        </button>
    `;
    document.body.appendChild(bar);
}

// 6. CORE HELPER: ADD TO CART (SILENT OR DIRECT ORDER PLACEMENT)
function handleProductCartAction(product, isBuyNow) {
    const availableStock = Number(product.stock) || 0;
    if (availableStock <= 0) {
        alert("Sorry, this product is currently out of stock.");
        return;
    }

    const origPrice = Number(product.price) || 0;
    const discPrice = Number(product.discountPrice) || 0;
    const unitPrice = (discPrice > 0 && discPrice < origPrice) ? discPrice : origPrice;
    const images = Array.isArray(product.images) ? product.images : (product.image ? [product.image] : []);
    const imageSrc = images[0] || "";

    const existing = cart.find(item => String(item.id) === String(product.id) || item.name === product.name);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: String(product.id),
            name: product.name,
            price: unitPrice,
            quantity: 1,
            image: imageSrc
        });
    }

    saveCart();
    updateCart();

    if (!isBuyNow) {
        // Silent Add to Cart: Do NOT open cart, just show bottom success message
        showBottomToast("✅ Product added to cart successfully!");
    } else {
        // Buy Now: Open Cart & immediately show Customer Order Placement Form
        cartPanel.style.display = "flex";
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

        if (typeof customerForm !== "undefined" && typeof whatsappButton !== "undefined") {
            customerForm.style.display = "block";
            whatsappButton.style.display = "none";
            setTimeout(() => {
                customerForm.scrollIntoView({ behavior: "smooth", block: "start" });
                document.getElementById("customer-name")?.focus();
            }, 120);
        }
    }
}

// 7. FULL PRODUCT DETAIL MODAL + FULL-SCREEN ZOOM & SWIPE LIGHTBOX
function openImageLightbox(images, startIndex, productName) {
    document.getElementById("jmFullScreenLightbox")?.remove();
    if (!Array.isArray(images) || images.length === 0) return;

    let currentIdx = Math.max(0, Math.min(images.length - 1, Number(startIndex) || 0));
    let zoomLevel = 1;
    let panX = 0;
    let panY = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let touchStartX = 0;

    const esc = window.escapeHTML;
    const lb = document.createElement("div");
    lb.id = "jmFullScreenLightbox";
    lb.style.cssText = "position:fixed;inset:0;background:rgba(10,15,25,0.96);z-index:9999999;display:flex;flex-direction:column;justify-content:space-between;user-select:none;touch-action:none;";

    lb.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:rgba(255,255,255,0.06);border-bottom:1px solid rgba(255,255,255,0.12);color:#fff;gap:10px;flex-wrap:wrap;">
            <div style="font-weight:700;font-size:14px;color:#FFE08A;">
                ${esc(productName || "Product")} <span id="jmLbCounter" style="color:#cbd5e1;font-weight:normal;margin-left:8px;">(${currentIdx + 1} / ${images.length})</span>
            </div>

            <div style="display:flex;align-items:center;gap:8px;">
                <button type="button" id="jmLbZoomOut" title="Zoom Out" style="background:#1e293b;color:#fff;border:1px solid #475569;padding:7px 13px;border-radius:8px;font-weight:bold;font-size:16px;cursor:pointer;">−</button>
                <span id="jmLbZoomLabel" style="color:#FFE08A;font-size:13px;min-width:46px;text-align:center;font-weight:bold;">100%</span>
                <button type="button" id="jmLbZoomIn" title="Zoom In" style="background:#1e293b;color:#fff;border:1px solid #475569;padding:7px 13px;border-radius:8px;font-weight:bold;font-size:16px;cursor:pointer;">+</button>
                <button type="button" id="jmLbReset" title="Reset Zoom" style="background:#1e293b;color:#cbd5e1;border:1px solid #475569;padding:7px 11px;border-radius:8px;font-size:12px;cursor:pointer;">Reset</button>
                <button type="button" id="jmLbClose" title="Close" style="background:#dc2626;color:#fff;border:none;padding:8px 15px;border-radius:8px;font-weight:bold;font-size:15px;cursor:pointer;margin-left:6px;">✕</button>
            </div>
        </div>

        <div id="jmLbStage" style="flex:1;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:16px;">
            ${images.length > 1 ? `
                <button type="button" id="jmLbPrev" style="position:absolute;left:14px;z-index:10;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,0.9);color:#0f3d2e;border:2px solid #D6A84F;font-size:22px;font-weight:bold;cursor:pointer;display:grid;place-items:center;">‹</button>
                <button type="button" id="jmLbNext" style="position:absolute;right:14px;z-index:10;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,0.9);color:#0f3d2e;border:2px solid #D6A84F;font-size:22px;font-weight:bold;cursor:pointer;display:grid;place-items:center;">›</button>
            ` : ""}

            <div style="background:#ffffff;border-radius:14px;padding:12px;max-width:90vw;max-height:74vh;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.6);">
                <img id="jmLbImg" src="${esc(images[currentIdx])}" alt="${esc(productName || 'Product')}"
                    style="max-width:84vw;max-height:70vh;width:auto;height:auto;object-fit:contain;transform-origin:center center;transition:transform 0.18s ease;cursor:zoom-in;">
            </div>
        </div>

        ${images.length > 1 ? `
            <div id="jmLbThumbs" style="display:flex;justify-content:center;gap:8px;padding:12px;background:rgba(255,255,255,0.05);overflow-x:auto;">
                ${images.map((src, i) => `
                    <button type="button" class="jm-lb-thumb" data-idx="${i}"
                        style="width:52px;height:52px;padding:3px;background:#fff;border-radius:8px;border:2px solid ${i === currentIdx ? '#D6A84F' : 'transparent'};cursor:pointer;flex-shrink:0;">
                        <img src="${esc(src)}" style="width:100%;height:100%;object-fit:contain;">
                    </button>
                `).join("")}
            </div>
        ` : ""}
    `;

    document.body.appendChild(lb);

    const imgEl = lb.querySelector("#jmLbImg");
    const zoomLabel = lb.querySelector("#jmLbZoomLabel");
    const counterEl = lb.querySelector("#jmLbCounter");

    function applyTransform() {
        imgEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
        imgEl.style.cursor = zoomLevel > 1 ? "grab" : "zoom-in";
        zoomLabel.textContent = Math.round(zoomLevel * 100) + "%";
    }

    function resetZoom() {
        zoomLevel = 1;
        panX = 0;
        panY = 0;
        applyTransform();
    }

    function showSlide(newIdx) {
        currentIdx = (newIdx + images.length) % images.length;
        imgEl.src = images[currentIdx];
        counterEl.textContent = `(${currentIdx + 1} / ${images.length})`;
        lb.querySelectorAll(".jm-lb-thumb").forEach((t, idx) => {
            t.style.borderColor = idx === currentIdx ? "#D6A84F" : "transparent";
        });
        resetZoom();
    }

    lb.querySelector("#jmLbZoomIn").onclick = () => {
        zoomLevel = Math.min(3.5, zoomLevel + 0.5);
        applyTransform();
    };
    lb.querySelector("#jmLbZoomOut").onclick = () => {
        zoomLevel = Math.max(1, zoomLevel - 0.5);
        if (zoomLevel === 1) { panX = 0; panY = 0; }
        applyTransform();
    };
    lb.querySelector("#jmLbReset").onclick = resetZoom;

    imgEl.addEventListener("dblclick", () => {
        if (zoomLevel > 1) resetZoom();
        else { zoomLevel = 2.2; applyTransform(); }
    });

    // Mouse drag when zoomed in
    imgEl.addEventListener("mousedown", e => {
        if (zoomLevel <= 1) return;
        isDragging = true;
        startX = e.clientX - panX;
        startY = e.clientY - panY;
        imgEl.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", e => {
        if (!isDragging) return;
        panX = e.clientX - startX;
        panY = e.clientY - startY;
        applyTransform();
    });
    window.addEventListener("mouseup", () => {
        isDragging = false;
        if (zoomLevel > 1) imgEl.style.cursor = "grab";
    });

    // Touch gestures for Mobile (Swipe left/right when 1x, drag when zoomed)
    const stageEl = lb.querySelector("#jmLbStage");
    stageEl.addEventListener("touchstart", e => {
        if (e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            if (zoomLevel > 1) {
                isDragging = true;
                startX = e.touches[0].clientX - panX;
                startY = e.touches[0].clientY - panY;
            }
        }
    }, { passive: true });

    stageEl.addEventListener("touchmove", e => {
        if (isDragging && zoomLevel > 1 && e.touches.length === 1) {
            panX = e.touches[0].clientX - startX;
            panY = e.touches[0].clientY - startY;
            applyTransform();
        }
    }, { passive: true });

    stageEl.addEventListener("touchend", e => {
        isDragging = false;
        if (zoomLevel === 1 && e.changedTouches.length === 1 && images.length > 1) {
            const diffX = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(diffX) > 45) {
                showSlide(diffX < 0 ? currentIdx + 1 : currentIdx - 1);
            }
        }
    });

    lb.querySelector("#jmLbPrev")?.addEventListener("click", () => showSlide(currentIdx - 1));
    lb.querySelector("#jmLbNext")?.addEventListener("click", () => showSlide(currentIdx + 1));
    lb.querySelectorAll(".jm-lb-thumb").forEach(btn => {
        btn.addEventListener("click", () => showSlide(Number(btn.dataset.idx)));
    });

    function closeLightbox() {
        document.removeEventListener("keydown", onKey);
        lb.remove();
    }

    function onKey(e) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowRight" && images.length > 1) showSlide(currentIdx + 1);
        else if (e.key === "ArrowLeft" && images.length > 1) showSlide(currentIdx - 1);
    }

    document.addEventListener("keydown", onKey);
    lb.querySelector("#jmLbClose").onclick = closeLightbox;
}

function openFullProductModal(product) {
    document.getElementById("jmCleanDetailOverlay")?.remove();
    const esc = window.escapeHTML;

    const images = Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : (product.image ? [product.image] : ["https://placehold.co/800x800/FFFFFF/0F766E?text=Product"]);
    let activeImgIdx = 0;

    const origPrice = Number(product.price) || 0;
    const discPrice = Number(product.discountPrice) || 0;
    const finalPrice = (discPrice > 0 && discPrice < origPrice) ? discPrice : origPrice;
    const savePct = (discPrice > 0 && discPrice < origPrice) ? Math.round(((origPrice - discPrice) / origPrice) * 100) : 0;
    const stock = Number(product.stock) || 0;

    document.body.style.overflow = "hidden";
    const overlay = document.createElement("div");
    overlay.id = "jmCleanDetailOverlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:999999;display:flex;align-items:center;justify-content:center;padding:14px;";

    overlay.innerHTML = `
        <div style="background:#fff;width:100%;max-width:820px;max-height:92vh;overflow-y:auto;border-radius:20px;padding:22px;border:2px solid #D6A84F;position:relative;">
            <button type="button" id="jmDetailModalCloseBtn"
                style="float:right;background:#dc2626;color:#fff;border:none;padding:8px 14px;border-radius:10px;font-weight:bold;font-size:16px;cursor:pointer;">
                ✕
            </button>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:22px;align-items:start;clear:both;padding-top:10px;">
                <div>
                    <div id="jmDetailMainStage" class="jm-detail-main-stage" title="Click to Full-Screen Zoom">
                        <img id="jmDetailMainPhoto" src="${esc(images[0])}" alt="${esc(product.name || 'Product')}">
                        <span style="position:absolute;bottom:10px;right:10px;background:rgba(15,61,46,0.88);color:#FFE08A;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:bold;pointer-events:none;">
                            🔍 Tap to Zoom
                        </span>
                    </div>

                    ${images.length > 1 ? `
                        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center;">
                            ${images.map((img, i) => `
                                <button type="button" class="jm-thumb-btn ${i === 0 ? 'active' : ''}" data-idx="${i}">
                                    <img src="${esc(img)}" alt="Thumbnail ${i + 1}" loading="lazy">
                                </button>
                            `).join("")}
                        </div>
                    ` : ""}
                </div>

                <div>
                    <h2 style="margin:0 0 8px;color:#134E4A;font-size:22px;line-height:1.3;">${esc(product.name)}</h2>

                    <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                        <strong style="font-size:26px;color:#0F766E;">₹${finalPrice}</strong>
                        ${savePct > 0 ? `
                            <span style="text-decoration:line-through;color:#94a3b8;font-size:15px;">₹${origPrice}</span>
                            <span style="background:#fee2e2;color:#dc2626;padding:3px 9px;border-radius:10px;font-size:12px;font-weight:bold;">${savePct}% OFF</span>
                        ` : ""}
                    </div>

                    <p style="font-size:13px;font-weight:bold;color:${stock > 0 ? "#15803d" : "#dc2626"};margin:0 0 12px;">
                        ${stock > 0 ? `📦 Available Stock: ${stock}` : "❌ Out of Stock"}
                    </p>

                    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:13.5px;color:#334155;line-height:1.65;margin-bottom:12px;">
                        <strong style="color:#134E4A;">🌿 Product Description:</strong><br>
                        ${esc(product.description || "100% Pure & Authentic Ayurvedic Formulation.").replace(/\n/g, "<br>")}
                    </div>

                    ${product.terms ? `
                        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px;font-size:12.5px;color:#78350f;margin-bottom:12px;">
                            <strong>📋 Terms & Conditions:</strong><br>
                            ${esc(product.terms).replace(/\n/g, "<br>")}
                        </div>
                    ` : ""}

                    ${product.manufacturer ? `
                        <p style="font-size:12.5px;color:#475569;margin:0 0 14px;">
                            <strong>🏭 Manufacturer Info:</strong> ${esc(product.manufacturer)}
                        </p>
                    ` : ""}

                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                        <button type="button" id="jmModalAddBtn"
                            style="padding:13px;background:#f0fdf4;color:#134E4A;border:2px solid #0F766E;border-radius:10px;font-weight:bold;cursor:pointer;">
                            🛒 Add to Cart
                        </button>
                        <button type="button" id="jmModalBuyBtn"
                            style="padding:13px;background:linear-gradient(135deg,#D6A84F,#f59e0b);color:#0f3d2e;border:none;border-radius:10px;font-weight:900;cursor:pointer;">
                            ⚡ Buy Now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    function closeDetailOverlay(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        overlay.remove();
        document.body.style.overflow = "";
    }

    const mainPhotoEl = overlay.querySelector("#jmDetailMainPhoto");
    overlay.querySelectorAll(".jm-thumb-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            activeImgIdx = Number(this.dataset.idx) || 0;
            mainPhotoEl.src = images[activeImgIdx];
            overlay.querySelectorAll(".jm-thumb-btn").forEach(b => b.classList.remove("active"));
            this.classList.add("active");
        });
    });

    overlay.querySelector("#jmDetailMainStage").addEventListener("click", function() {
        openImageLightbox(images, activeImgIdx, product.name);
    });

    overlay.querySelector("#jmDetailModalCloseBtn").addEventListener("click", closeDetailOverlay);
    overlay.addEventListener("click", function(e) {
        if (e.target === overlay) closeDetailOverlay(e);
    });
    overlay.querySelector("#jmModalAddBtn").addEventListener("click", function(e) {
        closeDetailOverlay(e);
        handleProductCartAction(product, false);
    });
    overlay.querySelector("#jmModalBuyBtn").addEventListener("click", function(e) {
        closeDetailOverlay(e);
        handleProductCartAction(product, true);
    });

    document.body.appendChild(overlay);
}

// 8. LOAD PRODUCTS ON HOME PAGE (MINIMALIST CARDS)
const productContainer = document.getElementById("websiteProductList");

if (productContainer && !document.getElementById("jmComboOfferBanner")) {
    const comboBar = document.createElement("div");
    comboBar.id = "jmComboOfferBanner";
    comboBar.style.cssText = "max-width:1150px;margin:14px auto 20px;padding:14px 18px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid #D6A84F;border-radius:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;";
    comboBar.innerHTML = `
        <div style="color:#78350f;font-size:14px;">
            <strong>🔥 COMBO & LOYALTY BENEFIT:</strong> Order 2+ Ayurvedic essentials & earn instant <strong>Wallet Coins (1 Coin = ₹1)</strong> on every order!
        </div>
        <span style="background:#0f3d2e;color:#FFE08A;padding:5px 12px;border-radius:20px;font-size:12px;font-weight:bold;">
            🌿 100% Pure & Lab-Tested
        </span>
    `;
    productContainer.parentNode.insertBefore(comboBar, productContainer);
}

async function loadWebsiteProducts() {
    let savedProducts = [];
    try {
        const response = await fetch("/api/products");
        if (!response.ok) throw new Error("Products load failed");
        savedProducts = await response.json();
        allStoreProducts = Array.isArray(savedProducts) ? savedProducts : [];
        window.products = allStoreProducts;
    } catch (error) {
        console.error("Customer Products Load Error:", error);
        if (productContainer) {
            productContainer.textContent = "Products load થઈ શક્યા નથી. Please refresh the page.";
        }
        return;
    }

    if (!productContainer) return;
    productContainer.innerHTML = "";

    if (allStoreProducts.length === 0) {
        productContainer.textContent = "No products available yet.";
        return;
    }

    const esc = window.escapeHTML;
    const savedWishlist = getWishlist();

    allStoreProducts.forEach(function(product, idx) {
        const card = document.createElement("div");
        card.className = "product-card";
        card.dataset.productId = String(product.id);
        card.dataset.category = product.category || "other";

        const images = Array.isArray(product.images) ? product.images : (product.image ? [product.image] : []);
        const imgSrc = images[0] || "https://placehold.co/500x350/E6FFFB/0F766E?text=Product";
        const origPrice = Number(product.price) || 0;
        const discPrice = Number(product.discountPrice) || 0;
        const finalPrice = (discPrice > 0 && discPrice < origPrice) ? discPrice : origPrice;
        const savePct = (discPrice > 0 && discPrice < origPrice) ? Math.round(((origPrice - discPrice) / origPrice) * 100) : 0;
        const stock = Number(product.stock) || 0;
        const pid = String(product.id);
        const isSaved = savedWishlist.includes(pid);

        card.dataset.finalPrice = String(finalPrice);
        card.dataset.discountPct = String(savePct);
        card.dataset.stock = String(stock);

        card.innerHTML = `
            <button type="button" class="jm-wishlist-btn" data-pid="${esc(pid)}"
                style="position:absolute;top:8px;right:8px;width:30px;height:30px;border-radius:50%;border:1.5px solid #D6A84F;background:${isSaved ? "#fee2e2" : "#ffffff"};font-size:14px;cursor:pointer;z-index:10;display:flex;align-items:center;justify-content:center;">
                ${isSaved ? "❤️" : "🤍"}
            </button>

            <div style="position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:4px;z-index:9;pointer-events:none;">
                ${savePct > 0 ? `<span style="background:#dc2626;color:#fff;font-size:10px;font-weight:800;padding:3px 8px;border-radius:12px;">SAVE ${savePct}%</span>` : ""}
                ${idx < 3 ? `<span style="background:#0f3d2e;color:#FFE08A;border:1px solid #D6A84F;font-size:9px;font-weight:800;padding:2px 7px;border-radius:12px;">🔥 BESTSELLER</span>` : ""}
            </div>

            <div class="jm-card-img-wrap">
                <img src="${esc(imgSrc)}" alt="${esc(product.name || "Product")}" loading="lazy" decoding="async">
            </div>

            <div style="padding-top:6px;text-align:left;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                    <h3 class="jm-clean-title">${esc(product.name || "")}</h3>
                    <div class="jm-clean-price-row">
                        <span class="jm-clean-final-price">₹${finalPrice}</span>
                        ${savePct > 0 ? `
                            <span class="jm-clean-mrp">₹${origPrice}</span>
                            <span class="jm-clean-off-tag">${savePct}% OFF</span>
                        ` : ""}
                    </div>
                </div>

                <div class="jm-clean-btn-group">
                    <button type="button" class="jm-clean-buy-btn" ${stock <= 0 ? "disabled" : ""}>
                        ${stock > 0 ? "⚡ Buy Now" : "Out of Stock"}
                    </button>
                    <button type="button" class="jm-clean-add-btn" ${stock <= 0 ? "disabled" : ""}>
                        🛒 Add to Cart
                    </button>
                </div>
            </div>
        `;

        card.querySelector(".jm-wishlist-btn").addEventListener("click", function(e) {
            e.stopPropagation();
            window.toggleProductWishlist(pid);
        });

        card.querySelector(".jm-clean-buy-btn").addEventListener("click", function(e) {
            e.stopPropagation();
            handleProductCartAction(product, true);
        });

        card.querySelector(".jm-clean-add-btn").addEventListener("click", function(e) {
            e.stopPropagation();
            handleProductCartAction(product, false);
        });

        card.addEventListener("click", function() {
            openFullProductModal(product);
        });

        productContainer.appendChild(card);
    });

    if (typeof applyAllProductFilters === "function") applyAllProductFilters();
}

loadWebsiteProducts();

// 9. UNIFIED SEARCH + FILTER PANEL (SORT, CATEGORY, PRICE, STOCK, OFFER + GO BUTTON)
const productSearchInput = document.getElementById("productSearchInput");
const clearProductSearch = document.getElementById("clearProductSearch");
const productSort = document.getElementById("productSort");
const productCategory = document.getElementById("productCategory");
const productPriceRange = document.getElementById("productPriceRange");
const filterInStockOnly = document.getElementById("filterInStockOnly");
const filterOnOfferOnly = document.getElementById("filterOnOfferOnly");
const toggleProductFilterBtn = document.getElementById("toggleProductFilterBtn");
const productFilterPanel = document.getElementById("productFilterPanel");
const applyProductFilterGoBtn = document.getElementById("applyProductFilterGoBtn");
const resetAllFiltersBtn = document.getElementById("resetAllFiltersBtn");
const activeFilterCountBadge = document.getElementById("activeFilterCountBadge");

const noSearchResults = document.createElement("p");
noSearchResults.textContent = "No matching products found. Please try another search.";
noSearchResults.style.cssText = "display:none;width:100%;grid-column:1/-1;text-align:center;padding:25px;color:#0F766E;font-size:16px;font-weight:600;";
if (productContainer) productContainer.appendChild(noSearchResults);

function applyAllProductFilters() {
    if (!productContainer) return;

    const searchText = (productSearchInput?.value || "").trim().toLowerCase();
    const selectedCategory = (productCategory?.value || "all").trim().toLowerCase();
    const sortValue = productSort?.value || "default";
    const priceRange = productPriceRange?.value || "all";
    const onlyStock = Boolean(filterInStockOnly?.checked);
    const onlyOffer = Boolean(filterOnOfferOnly?.checked);

    let activeCount = 0;
    if (sortValue !== "default") activeCount++;
    if (selectedCategory !== "all") activeCount++;
    if (priceRange !== "all") activeCount++;
    if (onlyStock) activeCount++;
    if (onlyOffer) activeCount++;
    if (activeFilterCountBadge) {
        activeFilterCountBadge.textContent = String(activeCount);
        activeFilterCountBadge.style.display = activeCount > 0 ? "inline-block" : "none";
    }

    let productCards = Array.from(productContainer.querySelectorAll(".product-card"));

    if (sortValue !== "default") {
        productCards.sort(function(a, b) {
            const nameA = (a.querySelector("h3")?.textContent || "").trim().toLowerCase();
            const nameB = (b.querySelector("h3")?.textContent || "").trim().toLowerCase();
            const priceA = Number(a.dataset.finalPrice) || 0;
            const priceB = Number(b.dataset.finalPrice) || 0;
            const discA = Number(a.dataset.discountPct) || 0;
            const discB = Number(b.dataset.discountPct) || 0;

            switch (sortValue) {
                case "price-low": return priceA - priceB;
                case "price-high": return priceB - priceA;
                case "discount-high": return discB - discA;
                case "name-az": return nameA.localeCompare(nameB);
                case "name-za": return nameB.localeCompare(nameA);
                default: return 0;
            }
        });
        productCards.forEach(card => productContainer.appendChild(card));
    }

    let visibleCount = 0;
    productCards.forEach(function(card) {
        const title = (card.querySelector("h3")?.textContent || "").toLowerCase();
        const cat = (card.dataset.category || "other").trim().toLowerCase();
        const price = Number(card.dataset.finalPrice) || 0;
        const stock = Number(card.dataset.stock) || 0;
        const disc = Number(card.dataset.discountPct) || 0;

        let match = true;
        if (searchText && !title.includes(searchText)) match = false;
        if (match && selectedCategory !== "all" && cat !== selectedCategory) match = false;
        if (match && priceRange !== "all") {
            if (priceRange === "0-299" && price > 299) match = false;
            else if (priceRange === "300-599" && (price < 300 || price > 599)) match = false;
            else if (priceRange === "600-999" && (price < 600 || price > 999)) match = false;
            else if (priceRange === "1000+" && price < 1000) match = false;
        }
        if (match && onlyStock && stock <= 0) match = false;
        if (match && onlyOffer && disc <= 0) match = false;

        card.style.display = match ? "" : "none";
        if (match) visibleCount++;
    });

    noSearchResults.style.display = (visibleCount === 0 && productCards.length > 0) ? "block" : "none";
}

toggleProductFilterBtn?.addEventListener("click", function(e) {
    e.stopPropagation();
    if (productFilterPanel) {
        productFilterPanel.style.display = productFilterPanel.style.display === "none" ? "block" : "none";
    }
});

applyProductFilterGoBtn?.addEventListener("click", function() {
    applyAllProductFilters();
    if (productFilterPanel) productFilterPanel.style.display = "none";
});

resetAllFiltersBtn?.addEventListener("click", function() {
    if (productSearchInput) productSearchInput.value = "";
    if (productSort) productSort.value = "default";
    if (productCategory) productCategory.value = "all";
    if (productPriceRange) productPriceRange.value = "all";
    if (filterInStockOnly) filterInStockOnly.checked = false;
    if (filterOnOfferOnly) filterOnOfferOnly.checked = false;
    applyAllProductFilters();
});

productSearchInput?.addEventListener("input", applyAllProductFilters);
clearProductSearch?.addEventListener("click", function() {
    productSearchInput.value = "";
    applyAllProductFilters();
    productSearchInput.focus();
});

// 10. CART DISPLAY, COUPON & QUANTITY CONTROLS
function updateCart() {
    const cartItems = document.getElementById("cart-items");
    if (!cartItems) return;

    let total = 0;
    let count = 0;
    cartItems.innerHTML = "";

    cartItems.style.display = "grid";
    cartItems.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 150px), 1fr))";
    cartItems.style.gap = "16px";

    if (cart.length === 0) {
        cartItems.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:35px 10px;color:#A17B32;font-size:17px;font-weight:bold;">Your Cart is Empty 🛒</p>`;
    }

    cart.forEach(function(item, index) {
        total += item.price * item.quantity;
        count += item.quantity;

        const card = document.createElement("div");
        card.style.cssText = "background:#FFFFFF;border:1px solid #D8C69A;border-radius:16px;padding:15px;box-sizing:border-box;text-align:center;min-width:0;box-shadow:0 5px 18px rgba(35,55,40,0.08);";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name || "Product";
            image.style.cssText = "width:100%;height:145px;object-fit:cover;border-radius:9px;margin-bottom:10px;";
            card.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent = item.name;
        name.style.cssText = "color:#174C38;font-size:16px;font-weight:bold;margin:5px 0 10px;overflow-wrap:anywhere;";
        card.appendChild(name);

        const price = document.createElement("p");
        price.textContent = "₹" + item.price + " × " + item.quantity;
        price.style.cssText = "color:#A17B32;margin:8px 0 14px;font-weight:bold;font-size:15px;";
        card.appendChild(price);

        const controls = document.createElement("div");
        controls.style.cssText = "display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.style.cssText = "background:#174C38;color:#FFFFFF;border:1px solid #C6A45B;border-radius:7px;padding:8px 14px;font-size:18px;font-weight:bold;cursor:pointer;";
        minus.addEventListener("click", () => changeQuantity(index, -1));

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;
        quantity.style.cssText = "color:#174C38;font-weight:bold;font-size:16px;";

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.style.cssText = "background:#C9A44C;color:#10291F;border:none;border-radius:6px;padding:7px 13px;font-size:18px;font-weight:bold;cursor:pointer;";
        plus.addEventListener("click", () => changeQuantity(index, 1));

        controls.appendChild(minus);
        controls.appendChild(quantity);
        controls.appendChild(plus);
        card.appendChild(controls);

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.style.cssText = "margin-top:13px;width:100%;padding:10px;background:#FFF3F0;color:#A52A2A;border:1px solid #E6B8AD;border-radius:8px;font-weight:bold;cursor:pointer;";
        remove.addEventListener("click", () => removeProduct(index));

        card.appendChild(remove);
        cartItems.appendChild(card);
    });

    const discountAmt = window.appliedCartCoupon ? Math.min(total, Number(window.appliedCartCoupon.discount) || 0) : 0;
    const finalTotal = Math.max(0, total - discountAmt);
    const discLine = document.getElementById("cart-discount-line");

    if (discLine) {
        if (discountAmt > 0 && window.appliedCartCoupon) {
            discLine.style.display = "block";
            discLine.textContent = `🎟️ Coupon (${window.appliedCartCoupon.code}) Discount: -₹${discountAmt.toFixed(2)}`;
        } else {
            discLine.style.display = "none";
        }
    }

    document.getElementById("cart-total").textContent = "Total: ₹" + finalTotal.toFixed(2);
    cartButton.textContent = "🛒 Cart (" + count + ")";
}

window.appliedCartCoupon = null;

document.getElementById("applyCartCouponBtn")?.addEventListener("click", async function() {
    const codeInput = document.getElementById("cartCouponInput");
    const msgEl = document.getElementById("cartCouponMsg");
    const removeBtn = document.getElementById("removeCartCouponBtn");
    const code = (codeInput?.value || "").trim().toUpperCase();

    if (!code) {
        msgEl.style.color = "#dc2626";
        msgEl.textContent = "Please enter a coupon code.";
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    const phone = document.getElementById("customer-phone")?.value.trim() || "";

    try {
        const res = await fetch("/api/coupons/apply", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ code, subtotal, phone })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
            window.appliedCartCoupon = null;
            msgEl.style.color = "#dc2626";
            msgEl.textContent = data.message || "Invalid coupon";
            if (removeBtn) removeBtn.style.display = "none";
            updateCart();
            return;
        }

        window.appliedCartCoupon = { code: data.code, discount: data.discount };
        msgEl.style.color = "#15803D";
        msgEl.textContent = "✅ " + data.message;
        if (removeBtn) removeBtn.style.display = "inline-block";
        updateCart();
    } catch {
        msgEl.style.color = "#dc2626";
        msgEl.textContent = "Unable to verify coupon.";
    }
});

document.getElementById("removeCartCouponBtn")?.addEventListener("click", function() {
    window.appliedCartCoupon = null;
    document.getElementById("cartCouponInput").value = "";
    document.getElementById("cartCouponMsg").textContent = "";
    this.style.display = "none";
    updateCart();
});

function changeQuantity(index, amount) {
    cart[index].quantity += amount;
    if (cart[index].quantity <= 0) cart.splice(index, 1);
    saveCart();
    updateCart();
}

function removeProduct(index) {
    cart.splice(index, 1);
    saveCart();
    updateCart();
}

function saveCart() {
    localStorage.setItem("jayMahadevCart", JSON.stringify(cart));
}

cartButton.addEventListener("click", function() {
    updateCart();
    cartPanel.style.display = "flex";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
});

document.getElementById("close-cart").addEventListener("click", function() {
    cartPanel.style.display = "none";
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
});

document.getElementById("close-cart-top").addEventListener("click", function() {
    cartPanel.style.display = "none";
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
});

// 11. CHECKOUT FORM & ORDER SUBMISSION
const whatsappButton = document.createElement("button");
whatsappButton.textContent = "📲 Proceed to Order";
whatsappButton.style.cssText = "width:100%;padding:14px;margin-top:12px;background:linear-gradient(135deg,#176b3a,#25D366);color:white;border:1px solid #dcb45f;border-radius:8px;font-weight:bold;cursor:pointer;";
cartWindow.appendChild(whatsappButton);

const customerForm = document.createElement("form");
customerForm.style.cssText = "display:none;margin-top:20px;padding:20px;border:1px solid #dcb45f;border-radius:10px;background:#102d20;";
customerForm.innerHTML = `
    <h3 style="color:#e7bd69;margin-bottom:18px;">Customer Details</h3>

    <input type="text" id="customer-name" placeholder="Your Full Name" required maxlength="100"
        style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border-radius:6px;">

    <input type="tel" id="customer-phone" placeholder="Mobile Number" required pattern="[0-9]{10}" maxlength="10"
        style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border-radius:6px;">

    <textarea id="customer-address" placeholder="Full Delivery Address" required maxlength="500"
        style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border-radius:6px;" rows="3"></textarea>

    <input type="text" id="customer-pincode" placeholder="6 Digit PIN Code" required pattern="[0-9]{6}" maxlength="6"
        style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:18px;border-radius:6px;">

    <button type="button" id="whatsappOrderButton"
        style="width:100%;padding:14px;margin-bottom:12px;background:#25D366;color:white;border:none;border-radius:7px;font-weight:bold;cursor:pointer;">
        📲 Order on WhatsApp
    </button>

    <button type="button" id="placeOrderButton"
        style="width:100%;padding:14px;background:linear-gradient(135deg,#b58a36,#e7bd69);color:#17251b;border:none;border-radius:7px;font-weight:bold;cursor:pointer;">
        ✓ Place Order
    </button>

    <p style="color:#e7bd69;font-size:12px;text-align:center;margin-top:12px;">
        Please verify your delivery details before ordering.
    </p>
`;
cartWindow.appendChild(customerForm);

const whatsappOrderButton = document.getElementById("whatsappOrderButton");
const placeOrderButton = document.getElementById("placeOrderButton");

whatsappButton.addEventListener("click", function() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    customerForm.style.display = "block";
    whatsappButton.style.display = "none";
});

let orderProcessing = false;

async function submitCustomerOrder(orderOnWhatsApp) {
    if (orderProcessing) return;
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    if (!customerForm.reportValidity()) return;

    let whatsappWindow = null;
    if (orderOnWhatsApp) {
        whatsappWindow = window.open("about:blank", "_blank");
        if (!whatsappWindow) {
            alert("Please allow pop-ups in your browser to continue with WhatsApp ordering.");
            return;
        }
    }

    orderProcessing = true;
    whatsappOrderButton.disabled = true;
    placeOrderButton.disabled = true;
    const oldWhatsAppText = whatsappOrderButton.textContent;
    const oldPlaceOrderText = placeOrderButton.textContent;
    whatsappOrderButton.textContent = "Please Wait...";
    placeOrderButton.textContent = "Please Wait...";

    try {
        const orderData = {
            customerName: document.getElementById("customer-name").value.trim(),
            phone: document.getElementById("customer-phone").value.trim(),
            address: document.getElementById("customer-address").value.trim(),
            pincode: document.getElementById("customer-pincode").value.trim(),
            couponCode: window.appliedCartCoupon ? window.appliedCartCoupon.code : "",
            paymentMethod: document.querySelector('input[name="jmPaymentMethod"]:checked')?.value || "COD",
            upiTransactionId: document.getElementById("jmUpiUtrInput")?.value.trim() || "",
            useWalletCoins: Boolean(document.getElementById("jmUseWalletCheckbox")?.checked),
            referralCodeUsed: document.getElementById("jmReferralInput")?.value.trim() || "",
            cartSessionKey: localStorage.getItem("jm_cart_session_key") || "",
            items: cart.map(item => ({
                id: String(item.id),
                quantity: Number(item.quantity)
            }))
        };

        const response = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Order save failed");
        }

        const newOrder = result.order;

        if (orderOnWhatsApp) {
            let message = "🙏 JAY MAHADEV - NEW ORDER\n\n";
            message += "Customer Name: " + newOrder.customerName + "\n";
            message += "Mobile: " + newOrder.phone + "\n";
            message += "Address: " + newOrder.address + "\n";
            message += "PIN Code: " + newOrder.pincode + "\n\nORDER DETAILS:\n";

            newOrder.items.forEach(function(item, index) {
                const subtotal = Number(item.price) * Number(item.quantity);
                message += (index + 1) + ". " + item.name + "\nOffer Price: ₹" + item.price + "\nQuantity: " + item.quantity + "\nSubtotal: ₹" + subtotal + "\n\n";
            });

            message += "--------------------------------\nFINAL TOTAL: ₹" + newOrder.total + "\n--------------------------------\n";
            message += "\n🎫 ORDER TRACKING ID: " + newOrder.id + "\n\nPlease confirm my order.";

            whatsappWindow.location.href = "https://wa.me/919213665010?text=" + encodeURIComponent(message);
        }

        cart = [];
        saveCart();
        updateCart();
        customerForm.reset();
        customerForm.style.display = "none";
        whatsappButton.style.display = "block";

        alert(
            (orderOnWhatsApp ? "Order saved successfully!\n" : "Your order has been placed successfully!\n") +
            "Tracking ID: " + newOrder.id
        );
    } catch (error) {
        console.error("Order Error:", error);
        if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
        alert("Order save થઈ શક્યો નથી.\n" + error.message + "\nPlease try again.");
    } finally {
        orderProcessing = false;
        whatsappOrderButton.disabled = false;
        placeOrderButton.disabled = false;
        whatsappOrderButton.textContent = oldWhatsAppText;
        placeOrderButton.textContent = oldPlaceOrderText;
    }
}

whatsappOrderButton.addEventListener("click", () => submitCustomerOrder(true));
placeOrderButton.addEventListener("click", () => submitCustomerOrder(false));
updateCart();

// ==========================================
// JAY MAHADEV - COMPLETE D2C STOREFRONT & CHECKOUT SYSTEM (PART 2)
// ==========================================

// 12. CUSTOMER REVIEWS SECTION
function openReviewForm() {
    const modal = document.getElementById("reviewFormModal");
    if (modal) modal.style.display = "flex";
}

function closeReviewForm() {
    const modal = document.getElementById("reviewFormModal");
    if (modal) modal.style.display = "none";
}

document.addEventListener("click", function(event) {
    const modal = document.getElementById("reviewFormModal");
    if (modal && event.target === modal) closeReviewForm();
});

document.addEventListener("DOMContentLoaded", function() {
    const reviewForm = document.getElementById("customerReviewForm");
    if (!reviewForm) return;

    reviewForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        const name = document.getElementById("reviewName").value.trim();
        const rating = Number(document.getElementById("reviewRating").value);
        const message = document.getElementById("reviewMessage").value.trim();

        try {
            const response = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, rating, message })
            });
            const result = await response.json();
            if (!response.ok) {
                alert(result.message || "Review submit failed.");
                return;
            }
            alert("Thank you! Your review has been submitted for approval.");
            reviewForm.reset();
            closeReviewForm();
        } catch {
            alert("Server connection failed. Please try again.");
        }
    });
});

async function openAllReviews() {
    const reviewWindow = window.open("", "_blank");
    if (!reviewWindow) {
        alert("Please allow pop-ups for this website.");
        return;
    }

    reviewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>JAY MAHADEV | Customer Reviews</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
                * { box-sizing: border-box; }
                body { font-family: Arial, sans-serif; background: linear-gradient(135deg, #0b2118, #183d2e, #10291f); color: #f8f3e7; margin: 0; padding: 35px 18px; }
                .container { max-width: 900px; margin: auto; }
                .header { text-align: center; padding: 25px 10px 35px; border-bottom: 1px solid #b99750; margin-bottom: 30px; }
                .brand { color: #d4af61; letter-spacing: 5px; font-size: 13px; font-weight: bold; }
                h1 { color: #f2d48b; font-size: 34px; margin: 18px 0 10px; }
                .subtitle { color: #e2e5dc; font-size: 15px; line-height: 1.6; }
                .review-count { color: #d4af61; text-align: center; margin-bottom: 25px; font-size: 14px; }
                .review-card { background: #faf6eb; color: #263b2f; padding: 25px; margin-bottom: 20px; border-radius: 15px; border: 1px solid #d4af61; box-shadow: 0 8px 22px rgba(0,0,0,0.20); }
                .review-card h3 { color: #173b2c; font-size: 18px; margin: 0 0 12px; }
                .stars { color: #b58b32; font-size: 20px; margin-bottom: 12px; }
                .message { font-size: 15px; line-height: 1.8; overflow-wrap: anywhere; }
                .date { display: block; color: #777; font-size: 12px; margin-top: 15px; }
                .footer { text-align: center; color: #d4af61; font-size: 12px; letter-spacing: 2px; margin-top: 35px; }
                .back-button { display: block; margin: 35px auto 10px; padding: 13px 32px; background: linear-gradient(135deg, #e7c77d, #bd9545); color: #183326; border: none; border-radius: 30px; font-weight: bold; cursor: pointer; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="brand">ॐ JAY MAHADEV</div>
                    <h1>✧ Customer Reviews ✧</h1>
                    <p class="subtitle">What Our Customers Say<br>Your trust inspires us to serve you better.</p>
                </div>
                <div id="reviewCount" class="review-count">Loading reviews...</div>
                <div id="allReviews"></div>
                <button class="back-button" onclick="window.close()">CLOSE WINDOW</button>
                <div class="footer">ॐ JAY MAHADEV<br><br>THANK YOU FOR YOUR TRUST</div>
            </div>
        </body>
        </html>
    `);
    reviewWindow.document.close();

    try {
        const response = await fetch("/api/reviews");
        if (!response.ok) throw new Error("Reviews could not load");
        const reviews = await response.json();
        const reviewContainer = reviewWindow.document.getElementById("allReviews");
        const reviewCount = reviewWindow.document.getElementById("reviewCount");

        reviewContainer.innerHTML = "";
        reviewCount.textContent = reviews.length + " Customer Reviews";

        if (reviews.length === 0) {
            reviewContainer.textContent = "No reviews available yet.";
            return;
        }

        reviews.forEach(function(review) {
            const card = reviewWindow.document.createElement("div");
            card.className = "review-card";

            const name = reviewWindow.document.createElement("h3");
            name.textContent = review.name || "Customer";

            const stars = reviewWindow.document.createElement("div");
            stars.className = "stars";
            stars.textContent = "⭐".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)));

            const message = reviewWindow.document.createElement("p");
            message.className = "message";
            message.textContent = review.message || "";

            const date = reviewWindow.document.createElement("small");
            date.className = "date";
            date.textContent = new Date(review.date).toLocaleDateString();

            card.appendChild(name);
            card.appendChild(stars);
            card.appendChild(message);
            card.appendChild(date);
            reviewContainer.appendChild(card);
        });
    } catch {
        reviewWindow.document.getElementById("reviewCount").textContent = "Unable to load reviews. Please try again.";
    }
}

// 13. HAMBURGER MENU & APP SCREEN NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const hamburgerMenu = document.getElementById("hamburgerMenu");
const menuOverlay = document.getElementById("menuOverlay");

function openHamburgerMenu() {
    hamburgerMenu?.classList.add("active");
    menuToggle?.setAttribute("aria-expanded", "true");
}

function closeHamburgerMenu() {
    hamburgerMenu?.classList.remove("active");
    menuOverlay?.classList.remove("active");
    menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", function(event) {
    event.stopPropagation();
    if (hamburgerMenu.classList.contains("active")) closeHamburgerMenu();
    else openHamburgerMenu();
});

document.addEventListener("click", function(event) {
    if (hamburgerMenu?.classList.contains("active") && !hamburgerMenu.contains(event.target) && !menuToggle.contains(event.target)) {
        closeHamburgerMenu();
    }
});

hamburgerMenu?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeHamburgerMenu));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeHamburgerMenu(); });

const appScreen = document.getElementById("appScreen");
const appScreenTitle = document.getElementById("appScreenTitle");
const appScreenContent = document.getElementById("appScreenContent");
const appBackButton = document.getElementById("appBackButton");

const originalMainContent = document.querySelector("main");
const originalSections = document.querySelectorAll("body > section");
const originalFooter = document.querySelector("footer");

function openAppScreen(screenName) {
    closeHamburgerMenu();
    if (!appScreen) return;

    appScreen.hidden = false;
    if (originalMainContent) originalMainContent.hidden = true;
    originalSections.forEach(section => section.hidden = true);
    if (originalFooter) originalFooter.hidden = true;

    const screenTitles = {
        home: "HOME", profile: "MY PROFILE", orders: "MY ORDERS", tracking: "TRACK ORDER",
        addresses: "MY ADDRESS BOOK", products: "OUR PRODUCTS", reviews: "CUSTOMER REVIEWS",
        contact: "CONTACT US", about: "ABOUT US", career: "CAREER"
    };

    appScreenTitle.textContent = screenTitles[screenName] || "JAY MAHADEV";

    if (screenName === "home") {
        appScreen.hidden = true;
        if (originalMainContent) originalMainContent.hidden = false;
        originalSections.forEach(section => section.hidden = false);
        if (originalFooter) originalFooter.hidden = false;
        return;
    }

    if (screenName === "tracking") {
        appScreenContent.innerHTML = `<iframe src="track-order.html" title="Track Your Order" style="width:100%;height:1200px;border:none;display:block;background:#f3f6f1;"></iframe>`;
        return;
    }

    if (screenName === "career") {
        appScreenContent.innerHTML = `
            <div style="padding:30px 20px;max-width:1000px;margin:auto;font-family:Arial,sans-serif;color:#183b2c;">
                <div style="text-align:center;padding:35px 20px;background:linear-gradient(135deg,#102b21,#245b3f);color:white;border-radius:16px;margin-bottom:25px;">
                    <h1 style="margin:0 0 12px;">CAREER AT JAY MAHADEV</h1>
                    <h3 style="color:#e6c56b;">Build Your Career With Us!</h3>
                    <p>Join our team and take the next step in your professional journey.</p>
                </div>
                <div style="background:#fff9e9;border:1px solid #e4c66d;border-radius:14px;padding:25px;margin-bottom:22px;text-align:center;">
                    <h2>Marketing Executive</h2>
                    <h1 style="color:#b18a27;">₹22,500 / Month</h1>
                    <h3 style="color:#21834d;">23 Vacancies Available</h3>
                    <p><b>Department:</b> Marketing</p>
                    <p><b>Experience:</b> Freshers & Experienced</p>
                </div>
                <div style="padding:20px 5px;">
                    <h2>About the Opportunity</h2>
                    <p>We are looking for enthusiastic, hardworking and motivated individuals who want to grow their careers in the Marketing field.</p>
                    <h2>Job Responsibilities</h2>
                    <ul style="line-height:2;">
                        <li>Promote the Jay Mahadev brand and its products.</li>
                        <li>Connect with potential customers and provide accurate product information.</li>
                        <li>Participate in marketing campaigns and handle customer queries professionally.</li>
                        <li>Work with the marketing team to achieve business goals.</li>
                    </ul>
                    <h2>Eligibility & Requirements</h2>
                    <ul style="line-height:2;">
                        <li>Minimum qualification: 12th Pass (Freshers can apply).</li>
                        <li>Gujarati, Hindi and English communication skills preferred.</li>
                    </ul>
                    <h2>Salary & Benefits</h2>
                    <ul style="line-height:2;">
                        <li>Monthly Salary: ₹22,500 with career growth opportunities.</li>
                    </ul>
                    <div style="text-align:center;background:#f3f7f1;padding:30px 15px;border-radius:14px;margin-top:25px;">
                        <h2>Start Your Career With Jay Mahadev!</h2>
                        <a href="https://wa.me/919213665010?text=Hello%20Jay%20Mahadev%2C%20I%20am%20interested%20in%20the%20Marketing%20Executive%20position."
                            target="_blank" rel="noopener noreferrer"
                            style="display:inline-block;background:#21834d;color:white;padding:15px 35px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:12px;">
                            APPLY NOW
                        </a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    if (["about", "contact", "reviews", "products"].includes(screenName)) {
        appScreenContent.innerHTML = `<iframe src="index.html#${screenName}" style="width:100%;height:1200px;border:none;display:block;background:#ffffff;"></iframe>`;
        return;
    }

    if (screenName === "profile") {
        appScreenContent.innerHTML = `<iframe src="account.html" style="width:100%;min-height:850px;border:none;background:#ffffff;"></iframe>`;
        return;
    }

    if (screenName === "orders") {
        appScreenContent.innerHTML = `<div style="padding:20px;"><h2 style="color:#102b21;">MY ORDERS</h2><div id="customerOrdersDashboard"><p>Loading your orders...</p></div></div>`;
        fetch("/api/customer/orders", { method: "GET", credentials: "include" })
            .then(response => response.json())
            .then(data => {
                const dashboard = document.getElementById("customerOrdersDashboard");
                if (!dashboard) return;
                if (!data.success) { dashboard.innerHTML = "<p>Please login to view your orders.</p>"; return; }
                const orders = Array.isArray(data.orders) ? data.orders : [];
                if (orders.length === 0) { dashboard.innerHTML = "<p>You have not placed any orders yet.</p>"; return; }

                const getStatus = order => String(order.status || "Pending").trim().toLowerCase();
                const liveOrders = orders.filter(o => !["delivered", "completed", "rejected", "cancelled", "canceled"].includes(getStatus(o)));
                const completedOrders = orders.filter(o => ["delivered", "completed"].includes(getStatus(o)));
                const esc = window.escapeHTML;

                function createOrderCard(order) {
                    const items = Array.isArray(order.items) ? order.items : [];
                    const itemsHTML = items.map(item => `
                        <div style="padding:7px 0;color:#425447;border-bottom:1px solid #eee;">
                            ${esc(item.name || item.title || "Product")} × ${Number(item.quantity || 1)}
                        </div>
                    `).join("");
                    const safeId = esc(order.id);
                    const showBuyAgain = ["delivered", "completed", "rejected", "cancelled", "canceled"].includes(getStatus(order));

                    return `
                        <div style="background:#fff;padding:18px;margin:15px 0;border:1px solid #d5c49a;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
                            <h3 style="color:#174C38;">Order #${safeId}</h3>
                            <p><b>Date:</b> ${esc(order.date || "")}</p>
                            <p><b>Total:</b> ₹${Number(order.total || 0).toFixed(2)}</p>
                            <p><b>Status:</b> <strong style="color:#A17B32;">${esc(order.status || "Pending")}</strong></p>
                            <div><b>Products:</b>${itemsHTML}</div>
                            ${showBuyAgain ? `
                                <button type="button" class="customer-buy-again" data-order-id="${safeId}"
                                    style="margin-top:15px;width:100%;padding:12px;background:#174C38;color:white;border:1px solid #C6A45B;border-radius:8px;font-weight:bold;cursor:pointer;">
                                    🛒 BUY AGAIN
                                </button>
                            ` : ""}
                        </div>
                    `;
                }

                dashboard.innerHTML = `
                    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:20px 0;">
                        <div style="background:#E7F3EA;padding:12px 5px;border-radius:10px;text-align:center;"><h2 style="color:#174C38;">${liveOrders.length}</h2><small>Live Orders</small></div>
                        <div style="background:#E8EFF8;padding:12px 5px;border-radius:10px;text-align:center;"><h2 style="color:#315C8A;">${orders.length}</h2><small>All Orders</small></div>
                        <div style="background:#F5EFDE;padding:12px 5px;border-radius:10px;text-align:center;"><h2 style="color:#98702B;">${completedOrders.length}</h2><small>Completed</small></div>
                    </div>
                    <div style="margin-top:25px;"><h3 style="color:#174C38;">1. LIVE ORDERS</h3>${liveOrders.length ? liveOrders.map(createOrderCard).join("") : "<p>No live orders.</p>"}</div>
                    <div style="margin-top:30px;"><h3 style="color:#174C38;">2. ORDER STATUS - ALL ORDERS</h3>${orders.map(createOrderCard).join("")}</div>
                    <div style="margin-top:30px;"><h3 style="color:#174C38;">3. ORDER HISTORY</h3>${completedOrders.length ? completedOrders.map(createOrderCard).join("") : "<p>No completed orders yet.</p>"}</div>
                `;

                dashboard.querySelectorAll(".customer-buy-again").forEach(button => {
                    button.addEventListener("click", function() {
                        const order = orders.find(item => String(item.id) === button.dataset.orderId);
                        if (!order || !Array.isArray(order.items)) return;
                        order.items.forEach(item => {
                            const productId = String(item.id || "");
                            const quantity = Number(item.quantity || 1);
                            if (!productId || quantity < 1) return;
                            const existing = cart.find(p => String(p.id) === productId);
                            if (existing) existing.quantity += quantity;
                            else cart.push({ id: productId, name: item.name || "Product", price: Number(item.price || 0), quantity, image: item.image || "" });
                        });
                        saveCart();
                        updateCart();
                        cartPanel.style.display = "flex";
                    });
                });
            })
            .catch(() => {
                const dashboard = document.getElementById("customerOrdersDashboard");
                if (dashboard) dashboard.innerHTML = "<p>Unable to load orders. Please try again.</p>";
            });
        return;
    }

    if (screenName === "addresses") {
        appScreenContent.innerHTML = `<div style="padding:20px;"><h2 style="color:#102b21;">MY ADDRESS BOOK</h2><div id="customerAddressList"><p>Loading addresses...</p></div></div>`;
        fetch("/api/customer/addresses", { method: "GET", credentials: "include" })
            .then(response => response.json())
            .then(data => {
                const addressBox = document.getElementById("customerAddressList");
                if (!addressBox) return;
                if (!data.success) { addressBox.innerHTML = "<p>Please login to view your addresses.</p>"; return; }
                const addresses = Array.isArray(data.addresses) ? data.addresses : [];
                const esc = window.escapeHTML;

                addressBox.innerHTML = `
                    <button id="addNewAddressBtn" style="width:100%;padding:13px;background:#174C38;color:white;border:1px solid #C6A45B;border-radius:8px;font-weight:bold;cursor:pointer;">+ ADD NEW ADDRESS</button>
                    <div id="addressFormBox" style="display:none;margin-top:20px;">
                        <h3 id="addressFormTitle">Add New Address</h3>
                        <input id="addressLabel" placeholder="Address Type (Home / Office)" style="width:100%;padding:12px;margin:6px 0;">
                        <input id="addressFullName" placeholder="Full Name" style="width:100%;padding:12px;margin:6px 0;">
                        <input id="addressPhone" placeholder="Mobile Number (10 digits)" maxlength="10" style="width:100%;padding:12px;margin:6px 0;">
                        <textarea id="addressLine" placeholder="Full Address" maxlength="300" style="width:100%;padding:12px;margin:6px 0;"></textarea>
                        <input id="addressLandmark" placeholder="Landmark (Optional)" style="width:100%;padding:12px;margin:6px 0;">
                        <input id="addressCity" placeholder="City" style="width:100%;padding:12px;margin:6px 0;">
                        <input id="addressState" placeholder="State" style="width:100%;padding:12px;margin:6px 0;">
                        <input id="addressPincode" placeholder="PIN Code" maxlength="6" style="width:100%;padding:12px;margin:6px 0;">
                        <button id="saveAddressBtn" style="padding:12px;background:#174C38;color:white;border:0;border-radius:7px;">SAVE ADDRESS</button>
                        <button id="cancelAddressBtn" style="padding:12px;background:#777;color:white;border:0;border-radius:7px;">CANCEL</button>
                    </div>
                    <div id="savedAddresses" style="margin-top:20px;"></div>
                `;

                let editingAddressId = null;
                const formBox = document.getElementById("addressFormBox");

                function renderAddresses() {
                    const savedBox = document.getElementById("savedAddresses");
                    if (!addresses.length) { savedBox.innerHTML = "<p>No saved addresses yet.</p>"; return; }
                    savedBox.innerHTML = addresses.map(address => `
                        <div style="background:white;padding:15px;margin:12px 0;border:1px solid #d5c49a;border-radius:10px;">
                            <h3>${esc(address.label || "Address")}</h3>
                            <p>${esc(address.fullName || address.name)} | ${esc(address.phone)}</p>
                            <p>${esc(address.address)}${address.landmark ? ", " + esc(address.landmark) : ""}, ${esc(address.city)}, ${esc(address.state)} - ${esc(address.pincode)}</p>
                            ${address.isDefault ? "<strong style='color:#174C38;'>✓ DEFAULT ADDRESS</strong>" : ""}
                            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                                <button class="editAddressBtn" data-id="${esc(address.id)}" style="padding:9px;border-radius:6px;cursor:pointer;">EDIT</button>
                                <button class="deleteAddressBtn" data-id="${esc(address.id)}" style="padding:9px;border-radius:6px;cursor:pointer;">DELETE</button>
                                ${!address.isDefault ? `<button class="defaultAddressBtn" data-id="${esc(address.id)}" style="padding:9px;border-radius:6px;cursor:pointer;">SET DEFAULT</button>` : ""}
                            </div>
                        </div>
                    `).join("");

                    savedBox.querySelectorAll(".editAddressBtn").forEach(button => {
                        button.onclick = () => {
                            const address = addresses.find(item => String(item.id) === button.dataset.id);
                            if (!address) return;
                            editingAddressId = address.id;
                            document.getElementById("addressFormTitle").textContent = "Edit Address";
                            document.getElementById("addressLabel").value = address.label || "Home";
                            document.getElementById("addressFullName").value = address.fullName || address.name || "";
                            document.getElementById("addressPhone").value = address.phone || "";
                            document.getElementById("addressLine").value = address.address || "";
                            document.getElementById("addressLandmark").value = address.landmark || "";
                            document.getElementById("addressCity").value = address.city || "";
                            document.getElementById("addressState").value = address.state || "";
                            document.getElementById("addressPincode").value = address.pincode || "";
                            formBox.style.display = "block";
                        };
                    });

                    savedBox.querySelectorAll(".deleteAddressBtn").forEach(button => {
                        button.onclick = async () => {
                            if (!confirm("Delete this address?")) return;
                            const response = await fetch("/api/customer/addresses/" + encodeURIComponent(button.dataset.id), { method: "DELETE", credentials: "include" });
                            const result = await response.json();
                            if (!response.ok || !result.success) { alert(result.message || "Unable to delete address."); return; }
                            const index = addresses.findIndex(item => String(item.id) === button.dataset.id);
                            if (index !== -1) addresses.splice(index, 1);
                            renderAddresses();
                        };
                    });

                    savedBox.querySelectorAll(".defaultAddressBtn").forEach(button => {
                        button.onclick = async () => {
                            const response = await fetch("/api/customer/addresses/" + encodeURIComponent(button.dataset.id) + "/default", { method: "PUT", credentials: "include" });
                            const result = await response.json();
                            if (!response.ok || !result.success) { alert(result.message || "Unable to set default address."); return; }
                            addresses.forEach(item => { item.isDefault = String(item.id) === button.dataset.id; });
                            renderAddresses();
                        };
                    });
                }

                document.getElementById("addNewAddressBtn").onclick = () => {
                    editingAddressId = null;
                    document.getElementById("addressFormTitle").textContent = "Add New Address";
                    formBox.querySelectorAll("input, textarea").forEach(field => field.value = "");
                    formBox.style.display = "block";
                };
                document.getElementById("cancelAddressBtn").onclick = () => { formBox.style.display = "none"; };
                document.getElementById("saveAddressBtn").onclick = async () => {
                    const payload = {
                        label: document.getElementById("addressLabel").value.trim() || "Home",
                        fullName: document.getElementById("addressFullName").value.trim(),
                        phone: document.getElementById("addressPhone").value.trim(),
                        address: document.getElementById("addressLine").value.trim(),
                        landmark: document.getElementById("addressLandmark").value.trim(),
                        city: document.getElementById("addressCity").value.trim(),
                        state: document.getElementById("addressState").value.trim(),
                        pincode: document.getElementById("addressPincode").value.trim()
                    };
                    if (!payload.fullName || !/^\d{10}$/.test(payload.phone) || !payload.address || !payload.city || !payload.state || !/^\d{6}$/.test(payload.pincode)) {
                        alert("Please enter valid details.");
                        return;
                    }
                    const isEditing = editingAddressId !== null;
                    const response = await fetch(isEditing ? "/api/customer/addresses/" + encodeURIComponent(editingAddressId) : "/api/customer/addresses", {
                        method: isEditing ? "PUT" : "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify(payload)
                    });
                    const result = await response.json();
                    if (!response.ok || !result.success) { alert(result.message || "Unable to save address."); return; }
                    if (isEditing) {
                        const index = addresses.findIndex(item => String(item.id) === String(editingAddressId));
                        if (index !== -1) addresses[index] = { ...addresses[index], ...payload };
                    } else {
                        addresses.push(result.address);
                    }
                    editingAddressId = null;
                    formBox.style.display = "none";
                    renderAddresses();
                    alert("Address saved successfully!");
                };

                renderAddresses();
            })
            .catch(() => {
                const addressBox = document.getElementById("customerAddressList");
                if (addressBox) addressBox.innerHTML = "<p>Unable to load addresses.</p>";
            });
        return;
    }
}

// 14. CUSTOMER LOGIN / LOGOUT MENU
const customerLoginMenuItem = document.getElementById("customerLoginMenuItem");
const customerLogoutMenuItem = document.getElementById("customerLogoutMenuItem");
const customerMenuHeader = document.getElementById("customerMenuHeader");
const customerMenuName = document.getElementById("customerMenuName");
const customerMenuPhoto = document.getElementById("customerMenuPhoto");
const customerMenuInitial = document.getElementById("customerMenuInitial");

async function updateCustomerAuthMenu() {
    try {
        const response = await fetch("/api/customer/profile", { credentials: "include" });
        const data = await response.json();
        if (response.ok && data.success) {
            const customer = data.customer;
            customerLoginMenuItem.style.display = "none";
            customerMenuHeader.style.display = "block";
            customerMenuName.textContent = customer.name || "Customer";
            customerMenuInitial.textContent = (customer.name || "C").charAt(0).toUpperCase();
            if (customer.photo) {
                customerMenuPhoto.src = customer.photo;
                customerMenuPhoto.style.display = "block";
                customerMenuInitial.style.display = "none";
            } else {
                customerMenuPhoto.style.display = "none";
                customerMenuInitial.style.display = "flex";
            }
            customerLogoutMenuItem.style.display = "block";
        } else {
            customerLoginMenuItem.style.display = "block";
            customerMenuHeader.style.display = "none";
            customerLogoutMenuItem.style.display = "none";
        }
    } catch {
        if (customerLoginMenuItem) customerLoginMenuItem.style.display = "block";
        if (customerMenuHeader) customerMenuHeader.style.display = "none";
        if (customerLogoutMenuItem) customerLogoutMenuItem.style.display = "none";
    }
}

updateCustomerAuthMenu();
menuToggle?.addEventListener("click", updateCustomerAuthMenu);

customerLoginMenuItem?.addEventListener("click", function(event) {
    event.preventDefault();
    closeHamburgerMenu();
    openAppScreen("profile");
});

customerLogoutMenuItem?.addEventListener("click", async function(event) {
    event.preventDefault();
    closeHamburgerMenu();
    if (!confirm("Are you sure you want to logout?")) return;
    try {
        const response = await fetch("/api/customer/logout", { method: "POST", credentials: "include" });
        const data = await response.json();
        if (response.ok && data.success) {
            alert("Logged out successfully!");
            window.location.reload();
        }
    } catch {
        alert("Unable to logout. Please try again.");
    }
});

hamburgerMenu?.querySelectorAll("a[data-screen]").forEach(function(link) {
    if (link.id === "customerLoginMenuItem" || link.id === "customerLogoutMenuItem") return;
    link.addEventListener("click", function(event) {
        event.preventDefault();
        closeHamburgerMenu();
        openAppScreen(link.dataset.screen);
    });
});

appBackButton?.addEventListener("click", function() {
    appScreen.hidden = true;
    if (originalMainContent) originalMainContent.hidden = false;
    originalSections.forEach(section => section.hidden = false);
    if (originalFooter) originalFooter.hidden = false;
});

// 15. CMS SETTINGS (MAINTENANCE, BANNERS & FOOTER POLICIES — TOP BAR CLEANLY HIDDEN)
async function applyWebsiteCmsSettings() {
    try {
        const res = await fetch("/api/website-settings");
        const data = await res.json();
        if (!data.success || !data.settings) return;
        const s = data.settings;

        if (s.maintenanceMode === true) {
            document.body.innerHTML = `
                <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0f3d2e,#174d37);color:#fff;padding:24px;text-align:center;font-family:Arial,sans-serif;">
                    <div style="max-width:520px;background:rgba(255,255,255,0.08);padding:40px 28px;border-radius:20px;border:2px solid #D6A84F;">
                        <div style="font-size:48px;color:#FFE08A;">ॐ</div>
                        <h1 style="color:#FFE08A;letter-spacing:2px;margin:10px 0;">JAY MAHADEV</h1>
                        <h2 style="margin:10px 0;">🚧 Website Under Maintenance</h2>
                        <p style="line-height:1.7;color:#e2e8f0;font-size:16px;">${window.escapeHTML(s.maintenanceMessage || "We will be back shortly!")}</p>
                    </div>
                </div>
            `;
            return;
        }

        // Hide duplicate language toggle buttons if any
        const langBtns = Array.from(document.querySelectorAll("#languageToggle, .language-toggle, button"))
            .filter(b => b.textContent.trim() === "ગુજરાતી" || b.textContent.trim() === "English");
        if (langBtns.length > 1) langBtns.slice(1).forEach(btn => { btn.style.display = "none"; });

        if (Array.isArray(s.banners) && s.banners.length > 0) {
            const productsSection = document.getElementById("products");
            if (productsSection) {
                const bannerWrap = document.createElement("div");
                bannerWrap.style.cssText = "max-width:1200px;margin:18px auto;padding:0 15px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;";
                bannerWrap.innerHTML = s.banners.map(b => `
                    <div style="background:linear-gradient(135deg,#134E4A,#0F766E);color:#fff;border:2px solid #D6A84F;border-radius:16px;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,0.12);">
                        ${b.image ? `<img src="${window.escapeHTML(b.image)}" alt="${window.escapeHTML(b.title || 'Offer')}" style="width:100%;height:170px;object-fit:cover;display:block;">` : ""}
                        <div style="padding:16px;text-align:center;">
                            ${b.title ? `<h3 style="margin:0 0 6px;color:#FFE08A;font-size:20px;">${window.escapeHTML(b.title)}</h3>` : ""}
                            ${b.subtitle ? `<p style="margin:0;color:#ecfdf5;font-size:14px;">${window.escapeHTML(b.subtitle)}</p>` : ""}
                        </div>
                    </div>
                `).join("");
                productsSection.parentNode.insertBefore(bannerWrap, productsSection);
            }
        }

        const footer = document.querySelector("footer");
        if (footer) {
            const links = s.socialLinks || {};
            const socialHtml = [
                links.instagram ? `<a href="${window.escapeHTML(links.instagram)}" target="_blank" rel="noopener" style="color:#FFE08A;margin:0 10px;text-decoration:none;font-weight:bold;">📸 Instagram</a>` : "",
                links.facebook ? `<a href="${window.escapeHTML(links.facebook)}" target="_blank" rel="noopener" style="color:#FFE08A;margin:0 10px;text-decoration:none;font-weight:bold;">📘 Facebook</a>` : "",
                links.youtube ? `<a href="${window.escapeHTML(links.youtube)}" target="_blank" rel="noopener" style="color:#FFE08A;margin:0 10px;text-decoration:none;font-weight:bold;">▶️ YouTube</a>` : "",
                links.whatsapp ? `<a href="${window.escapeHTML(links.whatsapp)}" target="_blank" rel="noopener" style="color:#FFE08A;margin:0 10px;text-decoration:none;font-weight:bold;">💬 WhatsApp</a>` : ""
            ].filter(Boolean).join(" | ");

            const cmsFooterDiv = document.createElement("div");
            cmsFooterDiv.style.cssText = "margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.2);text-align:center;";
            cmsFooterDiv.innerHTML = `
                ${socialHtml ? `<div style="margin-bottom:12px;">${socialHtml}</div>` : ""}
                <div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap;font-size:13px;">
                    <a href="javascript:void(0)" id="openPrivacyPolicyBtn" style="color:#d1fae5;text-decoration:underline;">Privacy Policy</a>
                    <a href="javascript:void(0)" id="openTermsBtn" style="color:#d1fae5;text-decoration:underline;">Terms & Conditions</a>
                    <a href="javascript:void(0)" id="openReturnPolicyBtn" style="color:#d1fae5;text-decoration:underline;">Return & Refund Policy</a>
                </div>
            `;
            footer.appendChild(cmsFooterDiv);

            const showPolicyModal = (title, bodyText) => {
                const m = document.createElement("div");
                m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:999999;display:flex;align-items:center;justify-content:center;padding:15px;";
                m.innerHTML = `
                    <div style="background:#fff;color:#1e293b;max-width:550px;width:100%;padding:25px;border-radius:16px;border:2px solid #D6A84F;max-height:85vh;overflow-y:auto;">
                        <h2 style="color:#134E4A;margin-top:0;">${window.escapeHTML(title)}</h2>
                        <p style="line-height:1.7;white-space:pre-line;">${window.escapeHTML(bodyText || "Details coming soon.")}</p>
                        <button type="button" onclick="this.closest('div').parentElement.remove()" style="margin-top:15px;padding:10px 22px;background:#0F766E;color:#fff;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">Close</button>
                    </div>
                `;
                document.body.appendChild(m);
            };

            document.getElementById("openPrivacyPolicyBtn")?.addEventListener("click", () => showPolicyModal("Privacy Policy", s.privacyPolicy));
            document.getElementById("openTermsBtn")?.addEventListener("click", () => showPolicyModal("Terms & Conditions", s.termsConditions));
            document.getElementById("openReturnPolicyBtn")?.addEventListener("click", () => showPolicyModal("Return & Refund Policy", s.returnPolicy));
        }
    } catch {}
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyWebsiteCmsSettings);
} else {
    applyWebsiteCmsSettings();
}

// 16. LIVE SHIPPING, UPI QR/COD & LOYALTY WALLET IN CHECKOUT
document.getElementById("customer-pincode")?.addEventListener("input", async function() {
    const pin = this.value.trim();
    if (pin.length !== 6) return;

    const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    const disc = window.appliedCartCoupon ? Number(window.appliedCartCoupon.discount) || 0 : 0;

    try {
        const res = await fetch(`/api/shipping-info?pincode=${encodeURIComponent(pin)}&subtotal=${Math.max(0, subtotal - disc)}`);
        const data = await res.json();
        if (data.success && data.check) {
            let shipNote = document.getElementById("cartShippingLiveNote");
            if (!shipNote) {
                shipNote = document.createElement("p");
                shipNote.id = "cartShippingLiveNote";
                shipNote.style.cssText = "margin:8px 0;font-size:13px;font-weight:bold;";
                this.parentNode.insertBefore(shipNote, this.nextSibling);
            }
            shipNote.style.color = data.check.serviceable ? "#15803D" : "#DC2626";
            shipNote.textContent = data.check.message;
        }
    } catch {}
});

(async function initCustomerUpiCheckout() {
    try {
        const res = await fetch("/api/payment-settings");
        const data = await res.json();
        if (!data.success || !data.payment) return;

        const pay = data.payment;
        const pinInput = document.getElementById("customer-pincode");
        if (!pinInput || document.getElementById("jmPaymentMethodBox")) return;

        const box = document.createElement("div");
        box.id = "jmPaymentMethodBox";
        box.style.cssText = "background:#FFFFFF;border:2px solid #D6A84F;border-radius:14px;padding:16px;margin:16px 0;";

        const defaultMethod = pay.codEnabled ? "COD" : "UPI";
        box.innerHTML = `
            <h4 style="margin:0 0 12px;color:#134E4A;font-size:16px;">💳 Select Payment Method</h4>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
                ${pay.codEnabled ? `
                    <label style="flex:1;min-width:140px;display:flex;align-items:center;gap:8px;padding:11px 14px;border:2px solid #0F766E;border-radius:10px;background:#f0fdf4;cursor:pointer;font-weight:bold;color:#134E4A;">
                        <input type="radio" name="jmPaymentMethod" value="COD" ${defaultMethod === "COD" ? "checked" : ""}>
                        💵 Cash on Delivery
                    </label>
                ` : ""}
                ${pay.upiEnabled ? `
                    <label style="flex:1;min-width:140px;display:flex;align-items:center;gap:8px;padding:11px 14px;border:2px solid #1d4ed8;border-radius:10px;background:#eff6ff;cursor:pointer;font-weight:bold;color:#1e3a8a;">
                        <input type="radio" name="jmPaymentMethod" value="UPI" ${defaultMethod === "UPI" ? "checked" : ""}>
                        📱 UPI / QR Code
                    </label>
                ` : ""}
            </div>
            <div id="jmUpiDetailsPanel" style="display:${defaultMethod === "UPI" ? "block" : "none"};background:#f8fafc;border:1px dashed #2563eb;border-radius:12px;padding:15px;text-align:center;">
                <p style="margin:0 0 10px;font-size:13px;color:#334155;">${window.escapeHTML(pay.upiInstructions || "")}</p>
                ${pay.upiQrImage ? `<img src="${window.escapeHTML(pay.upiQrImage)}" alt="Scan UPI QR" style="width:190px;height:190px;object-fit:contain;border:2px solid #D6A84F;border-radius:12px;background:#fff;padding:6px;margin:0 auto 10px;display:block;">` : ""}
                <div style="background:#fff;border:1px solid #cbd5e1;padding:9px 12px;border-radius:8px;display:inline-flex;align-items:center;gap:10px;margin-bottom:12px;">
                    <strong style="color:#0f766e;font-size:14px;">UPI ID: <span id="jmDisplayUpiId">${window.escapeHTML(pay.upiId || "")}</span></strong>
                    <button type="button" id="jmCopyUpiBtn" style="padding:5px 10px;background:#134E4A;color:#FFE08A;border:none;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;">Copy</button>
                </div>
                <div style="text-align:left;">
                    <label style="display:block;font-weight:bold;color:#1e3a8a;margin-bottom:6px;font-size:13px;">Enter 12-Digit UPI Transaction / UTR Number *</label>
                    <input type="text" id="jmUpiUtrInput" placeholder="e.g. 412345678901" maxlength="30" style="width:100%;padding:11px;border:2px solid #93c5fd;border-radius:9px;font-size:14px;box-sizing:border-box;">
                </div>
            </div>
        `;
        pinInput.parentNode.insertBefore(box, pinInput.nextSibling);

        box.querySelectorAll('input[name="jmPaymentMethod"]').forEach(radio => {
            radio.addEventListener("change", function() {
                const panel = document.getElementById("jmUpiDetailsPanel");
                if (panel) panel.style.display = this.value === "UPI" ? "block" : "none";
            });
        });

        document.getElementById("jmCopyUpiBtn")?.addEventListener("click", function() {
            const upiText = document.getElementById("jmDisplayUpiId")?.textContent || "";
            navigator.clipboard?.writeText(upiText);
            this.textContent = "Copied!";
            setTimeout(() => { this.textContent = "Copy"; }, 1500);
        });
    } catch {}
})();

(function initLoyaltyAndAbandonedCart() {
    let sessionKey = localStorage.getItem("jm_cart_session_key");
    if (!sessionKey) {
        sessionKey = "CART-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
        localStorage.setItem("jm_cart_session_key", sessionKey);
    }

    function syncAbandonedCartToServer() {
        if (!Array.isArray(cart) || cart.length === 0) return;
        const customerName = document.getElementById("customer-name")?.value.trim() || "";
        const phone = document.getElementById("customer-phone")?.value.trim() || "";
        const total = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);

        fetch("/api/cart/track-abandoned", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ sessionKey, customerName, phone, items: cart, total })
        }).catch(() => {});
    }

    document.getElementById("customer-phone")?.addEventListener("blur", syncAbandonedCartToServer);
    document.getElementById("customer-name")?.addEventListener("blur", syncAbandonedCartToServer);

    async function renderWalletAndReferralBox() {
        const payBox = document.getElementById("jmPaymentMethodBox") || document.getElementById("customer-pincode");
        if (!payBox || document.getElementById("jmLoyaltyWalletBox")) return;

        const phone = document.getElementById("customer-phone")?.value.trim() || "";
        try {
            const res = await fetch(`/api/loyalty/status?phone=${encodeURIComponent(phone)}`, { credentials: "include" });
            const data = await res.json();
            if (!data.success || !data.walletEnabled) return;

            const box = document.createElement("div");
            box.id = "jmLoyaltyWalletBox";
            box.style.cssText = "background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:14px;margin:14px 0;";
            box.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <strong style="color:#14532d;">🪙 Loyalty Wallet Balance: <span id="jmWalletBalDisplay">${data.walletBalance || 0}</span> Coins (₹${data.walletBalance || 0})</strong>
                    <small style="color:#15803d;">Earn ${data.cashbackPercent}% Coins on this order!</small>
                </div>
                <label id="jmUseWalletLabel" style="display:${(data.walletBalance || 0) > 0 ? "flex" : "none"};align-items:center;gap:8px;margin-top:10px;font-weight:bold;color:#0f766e;cursor:pointer;">
                    <input type="checkbox" id="jmUseWalletCheckbox" style="width:18px;height:18px;">
                    Use Wallet Coins (Up to ${data.maxRedeemPercent}% of order value)
                </label>
                <div style="margin-top:12px;padding-top:10px;border-top:1px dashed #86efac;">
                    ${data.referralCode ? `<div style="font-size:13px;color:#14532d;margin-bottom:8px;">🎁 <strong>Your Refer & Earn Code:</strong> <code style="background:#fff;padding:3px 8px;border-radius:6px;border:1px solid #86efac;">${data.referralCode}</code> (Share & earn ${data.referralBonusCoins} Coins!)</div>` : ""}
                    <input type="text" id="jmReferralInput" placeholder="Have a Friend's Referral Code? (Optional)"
                        style="width:100%;padding:9px 12px;border:1px solid #86efac;border-radius:8px;font-size:13px;box-sizing:border-box;text-transform:uppercase;">
                </div>
            `;
            payBox.parentNode.insertBefore(box, payBox);
        } catch {}
    }

    setTimeout(renderWalletAndReferralBox, 900);

    document.getElementById("customer-phone")?.addEventListener("change", async function() {
        const phone = this.value.trim();
        if (phone.length !== 10) return;
        try {
            const res = await fetch(`/api/loyalty/status?phone=${encodeURIComponent(phone)}`, { credentials: "include" });
            const data = await res.json();
            if (data.success) {
                const balEl = document.getElementById("jmWalletBalDisplay");
                const lblEl = document.getElementById("jmUseWalletLabel");
                if (balEl) balEl.textContent = data.walletBalance || 0;
                if (lblEl) lblEl.style.display = (data.walletBalance || 0) > 0 ? "flex" : "none";
            }
        } catch {}
    });
})();

// 17. WISHLIST MODAL, LIVE ORDER TRACKING MODAL & FAQ / ENQUIRY ACCORDION
function openLockedModal(modalEl) {
    document.body.style.overflow = "hidden";
    const closeModal = () => {
        modalEl.remove();
        document.body.style.overflow = "";
    };
    modalEl.addEventListener("click", e => { if (e.target === modalEl) closeModal(); });
    modalEl.querySelectorAll(".jm-modal-close-btn").forEach(b => b.addEventListener("click", closeModal));
    document.body.appendChild(modalEl);
    return closeModal;
}

document.getElementById("openWishlistModalBtn")?.addEventListener("click", async () => {
    const esc = window.escapeHTML;
    const savedIds = getWishlist().map(String);
    if (allStoreProducts.length === 0) {
        try {
            const res = await fetch("/api/products");
            const data = await res.json();
            allStoreProducts = Array.isArray(data) ? data : (data.products || []);
        } catch {}
    }
    const savedItems = allStoreProducts.filter(p => savedIds.includes(String(p.id)));
    const modal = document.createElement("div");
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:999999;display:flex;align-items:center;justify-content:center;padding:15px;";
    modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:520px;max-height:85vh;overflow-y:auto;border-radius:18px;padding:24px;border:2px solid #D6A84F;">
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #f1f5f9;padding-bottom:12px;margin-bottom:16px;">
                <h2 style="margin:0;color:#134E4A;">❤️ My Saved Wishlist</h2>
                <button type="button" class="jm-modal-close-btn" style="background:#dc2626;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:bold;cursor:pointer;">✕</button>
            </div>
            ${savedItems.length === 0
                ? "<p style='text-align:center;color:#64748b;padding:20px 0;'>Your wishlist is empty. Tap 🤍 on any product to save it!</p>"
                : savedItems.map(p => {
                    const img = (Array.isArray(p.images) && p.images[0]) || p.image || "";
                    const price = Number(p.discountPrice) > 0 ? p.discountPrice : p.price;
                    return `
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:10px;">
                            <div style="display:flex;align-items:center;gap:12px;">
                                ${img ? `<img src="${esc(img)}" style="width:55px;height:55px;object-fit:cover;border-radius:8px;">` : ""}
                                <div>
                                    <strong style="color:#134E4A;">${esc(p.name)}</strong><br>
                                    <span style="color:#0f766e;font-weight:bold;">₹${Number(price) || 0}</span>
                                </div>
                            </div>
                            <button type="button" onclick="toggleProductWishlist('${esc(String(p.id))}'); this.closest('div').remove();"
                                style="background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;padding:7px 12px;border-radius:8px;font-weight:bold;cursor:pointer;">
                                Remove
                            </button>
                        </div>
                    `;
                }).join("")
            }
        </div>
    `;
    openLockedModal(modal);
});

document.getElementById("openLiveTrackModalBtn")?.addEventListener("click", () => {
    const esc = window.escapeHTML;
    const modal = document.createElement("div");
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:999999;display:flex;align-items:center;justify-content:center;padding:15px;";
    modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:600px;max-height:88vh;overflow-y:auto;border-radius:18px;padding:24px;border:2px solid #D6A84F;">
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #f1f5f9;padding-bottom:12px;margin-bottom:16px;">
                <h2 style="margin:0;color:#134E4A;">🚚 Live Order Tracking</h2>
                <button type="button" class="jm-modal-close-btn" style="background:#dc2626;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:bold;cursor:pointer;">✕</button>
            </div>
            <div style="display:flex;gap:8px;margin-bottom:16px;">
                <input type="text" id="jmTrackQueryInput" placeholder="Enter 10-Digit Mobile Number or Order ID"
                    style="flex:1;padding:12px;border:2px solid #D6A84F;border-radius:10px;font-size:14px;">
                <button type="button" id="jmTrackSearchBtn"
                    style="padding:12px 20px;background:#0F766E;color:#fff;border:none;border-radius:10px;font-weight:bold;cursor:pointer;">
                    Track
                </button>
            </div>
            <div id="jmTrackResultBox">
                <p style="color:#64748b;font-size:13px;text-align:center;">Enter your mobile number to see live status, courier partner & tracking ID.</p>
            </div>
        </div>
    `;
    openLockedModal(modal);

    document.getElementById("jmTrackSearchBtn").onclick = async () => {
        const q = document.getElementById("jmTrackQueryInput").value.trim();
        const resBox = document.getElementById("jmTrackResultBox");
        if (!q) return;

        resBox.innerHTML = "<p style='text-align:center;'>Searching your order...</p>";
        try {
            const res = await fetch(`/api/track-order?q=${encodeURIComponent(q)}`);
            const data = await res.json();
            if (!res.ok || !data.success) {
                resBox.innerHTML = `<p style="color:#dc2626;font-weight:bold;text-align:center;">${esc(data.message || "Order not found")}</p>`;
                return;
            }

            const steps = ["Pending", "Confirmed", "Shipped", "Delivered"];
            resBox.innerHTML = data.orders.map(o => {
                const isCancelled = o.status === "Cancelled" || o.status === "Rejected";
                const currentIdx = steps.indexOf(o.status);

                const stepperHTML = isCancelled
                    ? `<div style="background:#fee2e2;color:#b91c1c;padding:10px;border-radius:8px;font-weight:bold;text-align:center;margin:10px 0;">❌ Order ${esc(o.status)}</div>`
                    : `<div style="display:flex;justify-content:space-between;margin:16px 0;">
                        ${steps.map((st, idx) => {
                            const done = idx <= currentIdx;
                            return `
                                <div style="flex:1;text-align:center;">
                                    <div style="width:28px;height:28px;margin:0 auto 6px;border-radius:50%;background:${done ? "#16a34a" : "#e2e8f0"};color:${done ? "#fff" : "#64748b"};display:grid;place-items:center;font-weight:bold;font-size:13px;">
                                        ${done ? "✓" : idx + 1}
                                    </div>
                                    <small style="font-weight:${done ? "bold" : "normal"};color:${done ? "#15803d" : "#64748b"};">${st}</small>
                                </div>
                            `;
                        }).join("")}
                       </div>`;

                return `
                    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:5px solid #0F766E;border-radius:12px;padding:15px;margin-bottom:14px;">
                        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;">
                            <strong style="color:#134E4A;">Order #${esc(String(o.id))}</strong>
                            <strong style="color:#0f766e;">₹${Number(o.total || 0).toFixed(2)}</strong>
                        </div>
                        <small style="color:#64748b;">Date: ${esc(o.date || "")}</small>
                        ${stepperHTML}
                        ${o.courierCompany || o.trackingId ? `
                            <div style="background:#eff6ff;padding:10px;border-radius:8px;font-size:13px;color:#1e3a8a;margin-top:8px;">
                                🚚 <strong>Courier:</strong> ${esc(o.courierCompany || "Assigned")} &nbsp;|&nbsp;
                                🔖 <strong>Tracking ID:</strong> ${esc(o.trackingId || "Updating soon")}
                            </div>
                        ` : ""}
                    </div>
                `;
            }).join("");
        } catch {
            resBox.innerHTML = `<p style='color:#dc2626;text-align:center;'>Unable to fetch tracking details.</p>`;
        }
    };
});

const contactSection = document.getElementById("contact");
if (contactSection && !document.getElementById("jmFaqAndEnquiryGrid")) {
    const wrap = document.createElement("div");
    wrap.id = "jmFaqAndEnquiryGrid";
    wrap.style.cssText = "max-width:1050px;margin:28px auto 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:22px;text-align:left;";
    wrap.innerHTML = `
        <div>
            <h3 style="color:#134E4A;margin-top:0;font-size:20px;">❓ Frequently Asked Questions</h3>
            <div class="jm-faq-item">
                <button type="button" class="jm-faq-q">1. ઓર્ડર કેટલા દિવસમાં ડિલિવર થાય છે? <span>+</span></button>
                <div class="jm-faq-a">ગુજરાતમાં સામાન્ય રીતે ૨ થી ૩ દિવસમાં અને ભારતના અન્ય શહેરોમાં ૩ થી ૫ કામકાજના દિવસોમાં ડિલિવરી થઈ જાય છે.</div>
            </div>
            <div class="jm-faq-item">
                <button type="button" class="jm-faq-q">2. શું Cash on Delivery (COD) અને UPI ઉપલબ્ધ છે? <span>+</span></button>
                <div class="jm-faq-a">હા, તમે Cash on Delivery (COD) અથવા GPay / PhonePe / Paytm UPI QR Code દ્વારા સુરક્ષિત પેમેન્ટ કરી શકો છો.</div>
            </div>
            <div class="jm-faq-item">
                <button type="button" class="jm-faq-q">3. મારો ઓર્ડર લાઈવ કેવી રીતે ટ્રેક કરવો? <span>+</span></button>
                <div class="jm-faq-a">જમણી બાજુ નીચે આપેલા "🚚 Track Order" બટન પર ક્લિક કરીને તમારો ૧૦ અંકનો મોબાઈલ નંબર નાખતા જ લાઈવ સ્ટેટસ દેખાશે.</div>
            </div>
        </div>

        <div style="background:#f0fdf4;border:2px solid #D6A84F;border-radius:16px;padding:20px;">
            <h3 style="color:#134E4A;margin-top:0;font-size:20px;">📩 Have a Question? Ask Us!</h3>
            <input type="text" id="jmEnqName" placeholder="Your Full Name *"
                style="width:100%;padding:11px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:10px;box-sizing:border-box;">
            <input type="tel" id="jmEnqPhone" placeholder="10-Digit Mobile / WhatsApp Number *" maxlength="10"
                style="width:100%;padding:11px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:10px;box-sizing:border-box;">
            <textarea id="jmEnqMsg" rows="3" placeholder="Write your question or bulk order requirement... *"
                style="width:100%;padding:11px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:12px;box-sizing:border-box;"></textarea>
            <button type="button" id="jmEnqSubmitBtn"
                style="width:100%;padding:13px;background:linear-gradient(135deg,#0F766E,#14B8A6);color:#fff;border:none;border-radius:10px;font-weight:bold;font-size:15px;cursor:pointer;">
                🚀 Send Enquiry
            </button>
            <p id="jmEnqStatusMsg" style="margin:10px 0 0;font-size:13px;font-weight:bold;"></p>
        </div>
    `;
    contactSection.appendChild(wrap);

    wrap.querySelectorAll(".jm-faq-q").forEach(btn => {
        btn.addEventListener("click", () => {
            const ans = btn.nextElementSibling;
            const open = ans.style.display === "block";
            ans.style.display = open ? "none" : "block";
            btn.querySelector("span").textContent = open ? "+" : "−";
        });
    });

    document.getElementById("jmEnqSubmitBtn")?.addEventListener("click", async () => {
        const name = document.getElementById("jmEnqName").value.trim();
        const phone = document.getElementById("jmEnqPhone").value.trim();
        const message = document.getElementById("jmEnqMsg").value.trim();
        const statusEl = document.getElementById("jmEnqStatusMsg");

        if (!name || phone.length < 10 || !message) {
            statusEl.style.color = "#dc2626";
            statusEl.textContent = "Please enter your name, 10-digit mobile number, and message.";
            return;
        }
        statusEl.style.color = "#0f766e";
        statusEl.textContent = "Sending enquiry...";
        try {
            const res = await fetch("/api/enquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, phone, message })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                statusEl.style.color = "#dc2626";
                statusEl.textContent = data.message || "Unable to send enquiry.";
                return;
            }
            statusEl.style.color = "#15803d";
            statusEl.textContent = "✅ " + data.message;
            document.getElementById("jmEnqName").value = "";
            document.getElementById("jmEnqPhone").value = "";
            document.getElementById("jmEnqMsg").value = "";
        } catch {
            statusEl.style.color = "#dc2626";
            statusEl.textContent = "Network error. Please try again.";
        }
    });
}