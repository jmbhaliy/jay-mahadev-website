
// JAY MAHADEV - Shopping Cart System

let cart = JSON.parse(localStorage.getItem("jayMahadevCart")) || [];

// Create Cart Button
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

headerActions.appendChild(cartButton);



// Create Cart Panel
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
    <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        border-bottom:2px solid #D8C69A;
        padding-bottom:18px;
        gap:10px;
    ">
        <div>
            <h2 style="
                color:#174C38;
                margin:0;
                font-size:26px;
                letter-spacing:0.5px;
            ">
                🛒 Your Cart
            </h2>
            <p style="
                color:#786B51;
                margin:7px 0 0;
                font-size:12px;
                letter-spacing:2px;
                font-weight:bold;
            ">
                JAY MAHADEV
            </p>
        </div>

        
<div style="
    display:flex;
    flex-direction:column;
    align-items:flex-end;
    gap:12px;
">
    <span style="
        color:#A17B32;
        font-size:12px;
        font-weight:bold;
        letter-spacing:1px;
    ">
        PREMIUM COLLECTION
    </span>

    

<button id="close-cart-top" type="button" style="
    width:42px;
    height:42px;
    min-width:42px;
    background:#E00000 !important;
    color:#FFFFFF !important;
    border:2px solid #FFFFFF !important;
    border-radius:50%;
    font-size:28px;
    font-weight:bold;
    line-height:1;
    cursor:pointer;
    display:flex;
    align-items:center;
    justify-content:center;
    box-shadow:0 3px 12px rgba(224,0,0,0.35);
">×</button>
</div>
</div>


    </div>

    <div id="cart-items" style="
        margin-top:22px;
        color:#24372D;
    "></div>

    <div style="
        background:#F0EBDD;
        border:1px solid #D2BC83;
        padding:18px;
        border-radius:13px;
        margin-top:22px;
    ">
        <h3 id="cart-total" style="
            color:#174C38;
            margin:0;
            font-size:23px;
            font-weight:bold;
        ">
            Total: ₹0
        </h3>
    </div>

    <button id="close-cart" style="
        margin-top:18px;
        width:100%;
        padding:14px;
        background:#174C38;
        color:#FFFFFF;
        border:1px solid #C6A45B;
        border-radius:9px;
        font-weight:bold;
        cursor:pointer;
        font-size:15px;
    ">
        Continue Shopping
    </button>
`;


cartPanel.appendChild(cartWindow);
document.body.appendChild(cartPanel);



// PREMIUM ROYAL ADD TO CART SUCCESS POPUP

const cartSuccessPopup = document.createElement("div");

cartSuccessPopup.id = "cart-success-popup";

cartSuccessPopup.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(3, 15, 10, 0.82);
    backdrop-filter: blur(9px);
    -webkit-backdrop-filter: blur(9px);
    z-index: 10000;
    justify-content: center;
    align-items: center;
    padding: 18px;
    box-sizing: border-box;
`;

cartSuccessPopup.innerHTML = `
    <style>
        @keyframes royalPopupShow {
            from {
                opacity: 0;
                transform: translateY(30px) scale(0.88);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @keyframes royalCheck {
            0% { transform: scale(0); }
            70% { transform: scale(1.2); }
            100% { transform: scale(1); }
        }

        #cart-success-popup .royal-card {
            position: relative;
            width: 100%;
            max-width: 440px;
            overflow: hidden;
            background: linear-gradient(145deg, #123D2D, #071F17);
            border: 1px solid #D9B65D;
            border-radius: 24px;
            padding: 38px 28px 30px;
            box-sizing: border-box;
            text-align: center;
            color: white;
            box-shadow:
                0 0 0 5px rgba(217,182,93,0.08),
                0 25px 80px rgba(0,0,0,0.55);
            font-family: Arial, sans-serif;
            animation: royalPopupShow 0.45s ease forwards;
        }

        #cart-success-popup .royal-card::before {
            content: "";
            position: absolute;
            top: 0;
            left: 10%;
            width: 80%;
            height: 2px;
            background: linear-gradient(
                90deg,
                transparent,
                #F5D98B,
                transparent
            );
        }

        #cart-success-popup .royal-close {
            position: absolute;
            top: 13px;
            right: 16px;
            width: 36px;
            height: 36px;
            border: 1px solid rgba(232,198,106,0.4);
            border-radius: 50%;
            background: rgba(255,255,255,0.06);
            color: #F1D58A;
            font-size: 25px;
            cursor: pointer;
            transition: 0.3s;
        }

        #cart-success-popup .royal-close:hover {
            background: #D9B65D;
            color: #123D2D;
            transform: rotate(90deg);
        }

        
#cart-success-popup .royal-brand {
    color: #FFE08A;
    font-size: 15px;
    font-weight: 900;
    letter-spacing: 4px;
    margin-bottom: 25px;
    text-shadow: 0 0 15px rgba(255,224,138,0.65);
}

#cart-success-popup .royal-icon {
    width: 86px;
    height: 86px;
    margin: 0 auto 22px;
    border: 2px solid #FFE08A;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,224,138,0.15);
    color: #FFFFFF;
    font-size: 47px;
    font-weight: 900;
    box-shadow: 0 0 35px rgba(255,224,138,0.35);
    animation: royalCheck 0.55s ease 0.15s both;
}

#cart-success-popup .royal-title {
    color: #FFFFFF !important;
    font-size: 29px;
    line-height: 1.4;
    margin: 0 0 14px;
    font-weight: 900;
    opacity: 1;
    text-shadow: 0 0 2px #FFFFFF, 0 0 12px rgba(255,255,255,0.35);
}

#cart-success-popup .royal-message {
    color: #FFFFFF !important;
    font-size: 17px;
    line-height: 1.9;
    margin: 0 0 22px;
    font-weight: 800;
    opacity: 1;
    text-shadow: 0 0 2px #FFFFFF, 0 1px 5px rgba(0,0,0,0.8);
}

#cart-success-popup .royal-divider {
    width: 70%;
    height: 2px;
    margin: 0 auto 20px;
    background: linear-gradient(
        90deg,
        transparent,
        #FFE08A,
        transparent
    );
}

#cart-success-popup .royal-tagline {
    color: #FFE08A;
    font-size: 11px;
    letter-spacing: 2px;
    font-weight: 900;
    margin-bottom: 25px;
    text-shadow: 0 0 10px rgba(255,224,138,0.4);
}

#cart-success-popup .royal-continue,
#cart-success-popup .royal-view-cart {
    width: 100%;
    min-height: 52px;
    padding: 14px;
    border-radius: 11px;
    font-size: 14px;
    font-weight: 900;
    letter-spacing: 1.2px;
    cursor: pointer;
    transition: all 0.3s ease;
}

#cart-success-popup .royal-continue {
    color: #09251A;
    text-shadow: none;
}

#cart-success-popup .royal-view-cart {
    color: #FFE8A8;
    text-shadow: 0 0 8px rgba(255,224,138,0.25);
}


        #cart-success-popup .royal-continue {
            background: linear-gradient(135deg, #F3D98E, #C99D43);
            color: #102D20;
            border: none;
            box-shadow: 0 6px 18px rgba(217,182,93,0.18);
            margin-bottom: 12px;
        }

        #cart-success-popup .royal-continue:hover {
            transform: translateY(-2px);
            box-shadow: 0 9px 24px rgba(217,182,93,0.3);
        }

        #cart-success-popup .royal-view-cart {
            background: transparent;
            color: #F1D58A;
            border: 1px solid #D9B65D;
        }

        #cart-success-popup .royal-view-cart:hover {
            background: rgba(217,182,93,0.12);
            transform: translateY(-2px);
        }

        @media (max-width: 480px) {
            #cart-success-popup .royal-card {
                padding: 35px 20px 25px;
            }

            #cart-success-popup .royal-title {
                font-size: 22px;
            }
        }
    </style>

    <div class="royal-card">

        <button id="close-success-popup"
            class="royal-close"
            aria-label="Close">×</button>

        <div class="royal-brand">ॐ JAY MAHADEV</div>

        <div class="royal-icon">✓</div>

        <h2 class="royal-title">
            Successfully Added!
        </h2>

        <p class="royal-message">
            Your selected product has been added to your shopping cart.
        </p>


<div id="popup-product-details" style="
    display:flex;
    align-items:center;
    gap:16px;
    text-align:left;
    padding:18px;
    margin:20px 0;
    background:rgba(0,0,0,0.35);
    border:2px solid #FFE08A;
    border-radius:16px;
    box-shadow:0 4px 15px rgba(0,0,0,0.25);
">

    <img id="popup-product-image"
         src=""
         alt="Product"
         style="
            width:100px;
            height:100px;
            object-fit:cover;
            border-radius:12px;
            border:2px solid #FFE08A;
            display:none;
            flex-shrink:0;
         ">

    <div style="flex:1;min-width:0;">

        <h3 id="popup-product-name" style="
            color:#FFFFFF;
            font-size:20px;
            font-weight:900;
            margin:0 0 12px;
            overflow-wrap:anywhere;
            text-shadow:0 2px 5px #000000;
        "></h3>

        <p id="popup-product-price" style="
            color:#FFE08A;
            font-size:19px;
            font-weight:900;
            margin:8px 0;
            text-shadow:0 2px 4px #000000;
        "></p>

        <p id="popup-product-quantity" style="
            color:#FFFFFF;
            font-size:17px;
            font-weight:900;
            margin:8px 0;
            text-shadow:0 2px 4px #000000;
        "></p>

    </div>
</div>



        <div class="royal-divider"></div>

        <div class="royal-tagline">
            QUALITY • TRUST • EXCELLENCE
        </div>

        <button id="continue-shopping-popup"
            class="royal-continue">
            CONTINUE SHOPPING
        </button>

        <button id="view-cart-popup"
            class="royal-view-cart">
            VIEW MY CART →
        </button>

    </div>
`;

document.body.appendChild(cartSuccessPopup);


// PREMIUM POPUP BUTTON ACTIONS

function closeCartSuccessPopup() {
    cartSuccessPopup.style.display = "none";
}

document.getElementById("close-success-popup")
    .addEventListener("click", closeCartSuccessPopup);

document.getElementById("continue-shopping-popup")
    .addEventListener("click", closeCartSuccessPopup);

document.getElementById("view-cart-popup")
    .addEventListener("click", function() {

        closeCartSuccessPopup();

        updateCart();

        cartPanel.style.display = "block";
    });




            // PRODUCT IMAGE GALLERY// Load Admin Products on Home Page

const productContainer = document.getElementById("websiteProductList");

async function loadWebsiteProducts() {

    let savedProducts = [];

    try {

        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Products load failed");
        }

        savedProducts = await response.json();

    } catch (error) {

        console.error("Customer Products Load Error:", error);

        if (productContainer) {
            productContainer.textContent =
                "Products load થઈ શક્યા નથી. Please refresh the page.";
        }

        return;
    }

if (productContainer) {

    productContainer.innerHTML = "";

    if (savedProducts.length === 0) {

        productContainer.textContent = "No products available yet.";

    } else {

        savedProducts.forEach(function(product) {

            const card = document.createElement("div");
            card.className = "product-card";
            card.dataset.productId = product.id;
            card.dataset.category = product.category || "other";

           const images = Array.isArray(product.images)
    ? product.images
    : (product.image ? [product.image] : []);
            const gallery = document.createElement("div");
            gallery.className = "product-gallery";

            const mainImage = document.createElement("img");
            mainImage.className = "product-main-image";
            mainImage.src = images[0] ||
                "https://placehold.co/500x350/E6FFFB/0F766E?text=Product";

            mainImage.alt = product.name || "Product";
           // PRODUCT IMAGE COUNTER

let imageCounter = null;

if (images.length > 1) {

    imageCounter = document.createElement("div");
    imageCounter.className = "product-image-counter";
    imageCounter.textContent = "1 / " + images.length;

    gallery.appendChild(imageCounter);

}
  
            // PRODUCT IMAGE PREVIOUS / NEXT BUTTONS

   let currentImageIndex = 0;

if (images.length > 1) {


    const previousButton = document.createElement("button");
    previousButton.textContent = "❮";
    previousButton.className = "gallery-arrow gallery-previous";

    const nextButton = document.createElement("button");
    nextButton.textContent = "❯";
    nextButton.className = "gallery-arrow gallery-next";

    function changeGalleryImage(index) {

    currentImageIndex =
        (index + images.length) % images.length;

    mainImage.src = images[currentImageIndex];

    if (imageCounter) {
        imageCounter.textContent =
            (currentImageIndex + 1) + " / " + images.length;
    }

    // UPDATE ACTIVE THUMBNAIL

    const allThumbnails =
        gallery.querySelectorAll(".product-thumbnails img");

    allThumbnails.forEach(function(item, i) {

        item.classList.toggle(
            "active",
            i === currentImageIndex
        );

    });

}

    previousButton.addEventListener("click", function() {
        changeGalleryImage(currentImageIndex - 1);
    });

    nextButton.addEventListener("click", function() {
        changeGalleryImage(currentImageIndex + 1);
    });

    gallery.appendChild(previousButton);
    gallery.appendChild(nextButton);

}
            // FULL SCREEN IMAGE VIEWER

mainImage.addEventListener("click", function() {

    const viewer = document.createElement("div");

    viewer.style.cssText = `
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.92);
        display:flex;
        justify-content:center;
        align-items:center;
        z-index:999999;
        padding:20px;
        box-sizing:border-box;
    `;

    // PREMIUM FULLSCREEN IMAGE LOADING

const largeImage = document.createElement("img");

largeImage.style.opacity = "0";
largeImage.style.transition = "opacity 0.4s ease";

largeImage.onload = function() {
    largeImage.style.opacity = "1";
};

largeImage.src = mainImage.src;

// HANDLE ALREADY LOADED IMAGE

if (largeImage.complete && largeImage.naturalWidth > 0) {
    largeImage.style.opacity = "1";
}
    // FULLSCREEN IMAGE COUNTER

let fullscreenImageIndex = currentImageIndex;

const fullscreenCounter = document.createElement("div");

fullscreenCounter.textContent =
    (fullscreenImageIndex + 1) + " / " + images.length;

fullscreenCounter.style.cssText = `
    position:absolute;
    bottom:25px;
    left:50%;
    transform:translateX(-50%);
    background:#0F766E;
    color:white;
    padding:8px 18px;
    border-radius:25px;
    font-size:15px;
    font-weight:bold;
`;

  largeImage.style.cssText = `
    max-width:95%;
    max-height:85vh;
    object-fit:contain;
    border-radius:12px;
    cursor:zoom-in;
    transition:transform 0.3s ease;
    transform:scale(1);
    touch-action:pan-x pan-y;
`;
// FULLSCREEN IMAGE ZOOM

let isImageZoomed = false;
// MOBILE PINCH ZOOM

let initialPinchDistance = 0;
let currentZoom = 1;

largeImage.addEventListener("touchstart", function(event) {

    if (event.touches.length === 2) {

        const dx =
            event.touches[0].clientX -
            event.touches[1].clientX;

        const dy =
            event.touches[0].clientY -
            event.touches[1].clientY;

        initialPinchDistance = Math.sqrt(
            dx * dx + dy * dy
        );

    }

}, { passive: true });


largeImage.addEventListener("touchmove", function(event) {

    if (event.touches.length === 2) {

        event.preventDefault();

        const dx =
            event.touches[0].clientX -
            event.touches[1].clientX;

        const dy =
            event.touches[0].clientY -
            event.touches[1].clientY;

        const newDistance = Math.sqrt(
            dx * dx + dy * dy
        );

        if (initialPinchDistance > 0) {

            const scale =
                newDistance / initialPinchDistance;

            currentZoom = Math.min(
                3,
                Math.max(1, currentZoom * scale)
            );

            largeImage.style.transform =
                "scale(" + currentZoom + ")";

            largeImage.style.cursor =
                currentZoom > 1 ? "zoom-out" : "zoom-in";

            isImageZoomed = currentZoom > 1;

        }

        initialPinchDistance = newDistance;

    }

}, { passive: false });


largeImage.addEventListener("touchend", function() {
    initialPinchDistance = 0;
});

largeImage.addEventListener("dblclick", function(event) {

    event.stopPropagation();

    if (isImageZoomed) {

        largeImage.style.transform = "scale(1)";
        largeImage.style.cursor = "zoom-in";
        isImageZoomed = false;

    } else {

        largeImage.style.transform = "scale(2)";
        largeImage.style.cursor = "zoom-out";
        isImageZoomed = true;

    }

});

    // FULLSCREEN PREVIOUS BUTTON

const fullscreenPrevious = document.createElement("button");
fullscreenPrevious.textContent = "❮";

fullscreenPrevious.style.cssText = `
    position:absolute;
    left:20px;
    top:50%;
    transform:translateY(-50%);
    background:#0F766E;
    color:white;
    border:none;
    padding:15px;
    border-radius:50%;
    font-size:22px;
    cursor:pointer;
`;

// FULLSCREEN NEXT BUTTON

const fullscreenNext = document.createElement("button");
fullscreenNext.textContent = "❯";

fullscreenNext.style.cssText = `
    position:absolute;
    right:20px;
    top:50%;
    transform:translateY(-50%);
    background:#0F766E;
    color:white;
    border:none;
    padding:15px;
    border-radius:50%;
    font-size:22px;
    cursor:pointer;
`;
// FULLSCREEN PLAY PAUSE BUTTON

const slideshowButton = document.createElement("button");

slideshowButton.textContent = "⏸ Pause";

slideshowButton.style.cssText = `
    position:absolute;
    top:20px;
    left:25px;
    padding:12px 18px;
    background:#0F766E;
    color:white;
    border:none;
    border-radius:8px;
    font-size:15px;
    font-weight:bold;
    cursor:pointer;
    z-index:10;
`;

slideshowButton.addEventListener("click", function(event) {

    event.stopPropagation();

    if (fullscreenSlideshow) {

        stopFullscreenSlideshow();
        slideshowButton.textContent = "▶ Play";

    } else {

        startFullscreenSlideshow();
        slideshowButton.textContent = "⏸ Pause";

    }

});
    const closeButton = document.createElement("button");
    closeButton.textContent = "✕";

    closeButton.style.cssText = `
        position:absolute;
        top:20px;
        right:25px;
        padding:12px 18px;
        background:#0F766E;
        color:white;
        border:none;
        border-radius:8px;
        font-size:20px;
        cursor:pointer;
    `;

   closeButton.addEventListener("click", function() {
    closeFullscreenViewer();
});
    // FULLSCREEN IMAGE NAVIGATION

    // FULLSCREEN AUTO SLIDESHOW

let fullscreenSlideshow = null;

function startFullscreenSlideshow() {

    if (images.length <= 1) return;

    clearInterval(fullscreenSlideshow);

    fullscreenSlideshow = setInterval(function() {

        changeFullscreenImage(fullscreenImageIndex + 1);

    }, 3000);

}

function stopFullscreenSlideshow() {

    clearInterval(fullscreenSlideshow);

    fullscreenSlideshow = null;

}
// PREMIUM FULLSCREEN KEYBOARD CONTROLS

function closeFullscreenViewer() {

    stopFullscreenSlideshow();

    document.removeEventListener(
        "keydown",
        handleFullscreenKeydown
    );

    viewer.remove();

}

function handleFullscreenKeydown(event) {

    if (event.key === "Escape") {

        closeFullscreenViewer();

    }

    if (event.key === "ArrowLeft") {

        changeFullscreenImage(fullscreenImageIndex - 1);

    }

    if (event.key === "ArrowRight") {

        changeFullscreenImage(fullscreenImageIndex + 1);

    }

}

document.addEventListener(
    "keydown",
    handleFullscreenKeydown
);
function changeFullscreenImage(index) {

    fullscreenImageIndex =
        (index + images.length) % images.length;

    largeImage.src = images[fullscreenImageIndex];
    // RESET ZOOM WHEN IMAGE CHANGES

isImageZoomed = false;
largeImage.style.transform = "scale(1)";
largeImage.style.cursor = "zoom-in";

    fullscreenCounter.textContent =
        (fullscreenImageIndex + 1) + " / " + images.length;

    currentImageIndex = fullscreenImageIndex;

    mainImage.style.opacity = "0";

setTimeout(function() {

    mainImage.src = images[currentImageIndex];

    mainImage.onload = function() {
        mainImage.style.opacity = "1";
    };

}, 180);

}

fullscreenPrevious.addEventListener("click", function(event) {
    event.stopPropagation();
    startFullscreenSlideshow();
    changeFullscreenImage(fullscreenImageIndex - 1);
});

fullscreenNext.addEventListener("click", function(event) {
    event.stopPropagation();
    startFullscreenSlideshow();
    changeFullscreenImage(fullscreenImageIndex + 1);
});
// FULLSCREEN MOBILE SWIPE

let fullscreenTouchStartX = 0;
let fullscreenTouchEndX = 0;

viewer.addEventListener("touchstart", function(event) {
    fullscreenTouchStartX = event.changedTouches[0].screenX;
});

viewer.addEventListener("touchend", function(event) {

    fullscreenTouchEndX = event.changedTouches[0].screenX;

    if (fullscreenTouchEndX < fullscreenTouchStartX - 50) {
        changeFullscreenImage(fullscreenImageIndex + 1);
    }

    if (fullscreenTouchEndX > fullscreenTouchStartX + 50) {
        changeFullscreenImage(fullscreenImageIndex - 1);
    }

});

    viewer.addEventListener("click", function(event) {

    if (event.target === viewer) {

        closeFullscreenViewer();

    }

});

        viewer.appendChild(largeImage);

    viewer.appendChild(fullscreenPrevious);
    viewer.appendChild(fullscreenNext);
    viewer.appendChild(fullscreenCounter);
    viewer.appendChild(slideshowButton);

    viewer.appendChild(closeButton);

    document.body.appendChild(viewer);
    startFullscreenSlideshow();
});

            gallery.appendChild(mainImage);
           // PREMIUM MOBILE SWIPE GALLERY

let touchStartX = 0;
let touchEndX = 0;

mainImage.addEventListener("touchstart", function(event) {

    touchStartX = event.changedTouches[0].screenX;

}, { passive: true });


mainImage.addEventListener("touchend", function(event) {

    touchEndX = event.changedTouches[0].screenX;

    const swipeDistance = touchEndX - touchStartX;

    if (Math.abs(swipeDistance) < 50) {
        return;
    }

    if (swipeDistance < 0) {

        changeGalleryImage(currentImageIndex + 1);

    } else {

        changeGalleryImage(currentImageIndex - 1);

    }

}, { passive: true });

            // PREMIUM PRODUCT THUMBNAILS

if (images.length > 1) {

    const thumbnails = document.createElement("div");
    thumbnails.className = "product-thumbnails";

    images.forEach(function(imageSrc, index) {

        const thumb = document.createElement("img");

        thumb.src = imageSrc;
        thumb.alt = "Product Image " + (index + 1);

        // ACTIVE THUMBNAIL HIGHLIGHT

        if (index === currentImageIndex) {
            thumb.classList.add("active");
        }

        // THUMBNAIL CLICK

        thumb.addEventListener("click", function() {

            currentImageIndex = index;

            mainImage.src = imageSrc;

            if (imageCounter) {
                imageCounter.textContent =
                    (currentImageIndex + 1) + " / " + images.length;
            }

            const allThumbnails =
                thumbnails.querySelectorAll("img");

            allThumbnails.forEach(function(item, i) {

                item.classList.toggle("active", i === index);

            });

        });

        thumbnails.appendChild(thumb);

    });

       gallery.appendChild(thumbnails);

}

            // PRODUCT NAME

            const title = document.createElement("h3");
            title.textContent = product.name || "";

            // PREMIUM PRODUCT PRICE & DISCOUNT

const price = document.createElement("p");
price.className = "price";

const originalPrice = Number(product.price) || 0;
const discountPrice = Number(product.discountPrice) || 0;

if (
    discountPrice > 0 &&
    discountPrice < originalPrice
) {

    const discountPercent = Math.round(
        ((originalPrice - discountPrice) / originalPrice) * 100
    );

    price.innerHTML = `
        <span style="
            color:#0F766E;
            font-size:22px;
            font-weight:800;
        ">
            ₹${discountPrice}
        </span>

        <span style="
            color:#888;
            text-decoration:line-through;
            font-size:14px;
            margin-left:8px;
        ">
            ₹${originalPrice}
        </span>

        <span style="
            display:inline-block;
            background:#DCFCE7;
            color:#15803D;
            padding:4px 8px;
            border-radius:6px;
            font-size:12px;
            font-weight:700;
            margin-left:8px;
        ">
            ${discountPercent}% OFF
        </span>
    `;

} else {

    price.textContent = "₹" + originalPrice;

}
// PRODUCT STOCK DISPLAY

const stockDisplay = document.createElement("p");

const availableStock = Number(product.stock) || 0;

if (availableStock > 0) {
    stockDisplay.textContent =
        "📦 Available Stock: " + availableStock;

    stockDisplay.style.cssText = `
        color:#15803D;
        font-weight:700;
        font-size:14px;
        margin:8px 0;
    `;
} else {
    stockDisplay.textContent = "❌ Out of Stock";

    stockDisplay.style.cssText = `
        color:#DC2626;
        font-weight:700;
        font-size:14px;
        margin:8px 0;
    `;
}
            // PRODUCT DESCRIPTION

            const description = document.createElement("p");
            description.textContent =
                product.description || "Description not available.";

            // PRODUCT DETAILS

            const details = document.createElement("details");

            const summary = document.createElement("summary");
            summary.textContent = "More Product Information";

            const terms = document.createElement("p");
            terms.textContent =
                "Terms & Conditions: " + (product.terms || "Not added");

            const manufacturer = document.createElement("p");
            manufacturer.textContent =
                "Manufacturer Info: " + (product.manufacturer || "Not added");

            details.appendChild(summary);
            details.appendChild(terms);
            details.appendChild(manufacturer);
            


// =====================================
// JAY MAHADEV PROFESSIONAL REVIEW POPUP
// =====================================

const reviewPanel = document.createElement("div");

reviewPanel.style.cssText = `
    margin-top:12px;
`;

const reviewToggle = document.createElement("button");
reviewToggle.textContent = "⭐ Give Review";

reviewToggle.style.cssText = `
    width:100%;
    padding:11px;
    background:#F0FDFA;
    color:#0F766E;
    border:1px solid #99F6E4;
    border-radius:9px;
    font-weight:bold;
    cursor:pointer;
`;

const reviewContent = document.createElement("div");

reviewContent.style.cssText = `
    display:none;
    position:fixed;
    top:0;
    left:0;
    width:100%;
    height:100%;
    z-index:99999;
    background:rgba(0,0,0,0.35);
    backdrop-filter:blur(7px);
    -webkit-backdrop-filter:blur(7px);
    align-items:center;
    justify-content:center;
    padding:16px;
    box-sizing:border-box;
`;

const reviewModal = document.createElement("div");

reviewModal.style.cssText = `
    position:relative;
    width:100%;
    max-width:420px;
    max-height:80vh;
    overflow-y:auto;
    background:white;
    padding:20px;
    border-radius:16px;
    box-shadow:0 15px 45px rgba(0,0,0,0.25);
    box-sizing:border-box;
    margin:auto;
    animation:reviewPopupOpen 0.25s ease;
`;

let reviewScrollPosition = 0;

reviewToggle.addEventListener("click", function() {
    reviewScrollPosition = window.scrollY;

    reviewContent.style.display = "flex";

    document.body.style.position = "fixed";
    document.body.style.top = "-" + reviewScrollPosition + "px";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
});

const reviewHeader = document.createElement("div");

reviewHeader.style.cssText = `
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-bottom:12px;
`;

const reviewTitle = document.createElement("h3");
reviewTitle.textContent = "⭐ Give Your Review";

reviewTitle.style.cssText = `
    margin:0;
    color:#134E4A;
    font-size:19px;
`;

const closeReview = document.createElement("button");
closeReview.textContent = "×";

closeReview.style.cssText = `
    border:none;
    background:#F1F5F9;
    color:#334155;
    width:32px;
    height:32px;
    border-radius:50%;
    font-size:24px;
    cursor:pointer;
`;

closeReview.addEventListener("click", function() {
    reviewContent.style.display = "none";

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    document.body.style.overflow = "";

    window.scrollTo(0, reviewScrollPosition);
});

reviewHeader.appendChild(reviewTitle);
reviewHeader.appendChild(closeReview);

reviewList = document.getElementById("reviewList");
reviewSummary = document.getElementById("reviewSummary");
const reviewName = document.createElement("input");
reviewName.type = "text";
reviewName.placeholder = "Enter Your Name";

reviewName.style.cssText = `
    width:100%;
    padding:11px;
    margin:10px 0;
    border:1px solid #CBD5E1;
    border-radius:8px;
    box-sizing:border-box;
`;


// PRODUCT RATING DROPDOWN

const reviewSelect = document.createElement("select");

reviewSelect.style.cssText = `
    width:100%;
    padding:11px;
    margin:5px 0 10px;
    border:1px solid #CBD5E1;
    border-radius:8px;
`;

reviewSelect.innerHTML = `
    <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
    <option value="4">⭐⭐⭐⭐ Very Good</option>
    <option value="3">⭐⭐⭐ Good</option>
    <option value="2">⭐⭐ Poor</option>
    <option value="1">⭐ Very Poor</option>
`;


// PRODUCT REVIEW TEXT

const reviewInput = document.createElement("textarea");
reviewInput.placeholder = "Write your product review...";

reviewInput.style.cssText = `
    width:100%;
    min-height:75px;
    padding:11px;
    border:1px solid #CBD5E1;
    border-radius:8px;
    box-sizing:border-box;
    resize:vertical;
`;


// SUBMIT REVIEW BUTTON

const submitReview = document.createElement("button");
submitReview.textContent = "Submit Review";

submitReview.style.cssText = `
    width:100%;
    padding:12px;
    margin-top:10px;
    background:#0F766E;
    color:white;
    border:none;
    border-radius:9px;
    font-weight:bold;
    cursor:pointer;
`;


// REVIEW STORAGE KEY

const reviewKey =
    "jayMahadevReviews_" + String(product.name || "").toLowerCase();


// DISPLAY REVIEWS


async function displayReviews() {

        const reviewList = document.getElementById("reviewList");
        const reviewSummary = document.getElementById("reviewSummary");

    try {

        const response = await fetch("/api/reviews");

        if (!response.ok) {
            throw new Error("Reviews could not load");
        }

        const reviews = await response.json();

        reviewList.innerHTML = "";

        if (reviews.length === 0) {
            reviewSummary.textContent = "No reviews yet.";
            return;
        }

        const totalRating = reviews.reduce(
            (sum, review) => sum + Number(review.rating), 0
        );

        const averageRating = totalRating / reviews.length;

        reviewSummary.textContent =
            "⭐ " + averageRating.toFixed(1) +
            " / 5 (" + reviews.length + " Reviews)";

        reviews.forEach(function(review) {

            const reviewBox = document.createElement("div");

            reviewBox.style.cssText = `
                padding:12px;
                margin-top:10px;
                background:#F8FAFC;
                border-radius:10px;
                border:1px solid #E2E8F0;
            `;

            const customerName = document.createElement("strong");
            customerName.textContent = review.name || "Customer";

            const stars = document.createElement("p");
            stars.textContent = "⭐".repeat(Number(review.rating));

            const reviewText = document.createElement("p");
            reviewText.textContent = review.message;

            const reviewDate = document.createElement("small");
            reviewDate.textContent = new Date(review.date).toLocaleDateString();

            reviewBox.appendChild(customerName);
            reviewBox.appendChild(stars);
            reviewBox.appendChild(reviewText);
            reviewBox.appendChild(reviewDate);

            reviewList.appendChild(reviewBox);

        });

    } catch (error) {

        console.error("Reviews Load Error:", error);
        reviewSummary.textContent = "Unable to load reviews.";

    }

}



// SAVE REVIEW

submitReview.addEventListener("click", function() {

    const name = reviewName.value.trim();
    const reviewText = reviewInput.value.trim();

    if (!name) {
        alert("Please enter your name.");
        return;
    }

    if (!reviewText) {
        alert("Please write your review.");
        return;
    }

    const reviews = JSON.parse(
        localStorage.getItem(reviewKey)
    ) || [];

    reviews.push({
        name: name,
        rating: Number(reviewSelect.value),
        text: reviewText,
        date: new Date().toLocaleDateString()
    });

    localStorage.setItem(
        reviewKey,
        JSON.stringify(reviews)
    );

    reviewName.value = "";
    reviewInput.value = "";

    displayReviews();

    alert("Thank you for your review!");

});


// ADD CONTENT TO POPUP

reviewModal.appendChild(reviewHeader);
reviewModal.appendChild(reviewName);
reviewModal.appendChild(reviewSelect);
reviewModal.appendChild(reviewInput);
reviewModal.appendChild(submitReview);

reviewContent.appendChild(reviewModal);

reviewContent.addEventListener("click", function(event) {
    if (event.target === reviewContent) {
        event.stopPropagation();

        reviewContent.style.display = "none";

        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.body.style.overflow = "";

        window.scrollTo(0, reviewScrollPosition);
    }
});

reviewPanel.appendChild(reviewToggle);

document.body.appendChild(reviewContent);

displayReviews();


// ADD TO CART

const button = document.createElement("button");
button.className = "add-to-cart-btn";

if (availableStock > 0) {
    button.textContent = "Add to Cart";
    button.disabled = false;
} else {
    button.textContent = "Out of Stock";
    button.disabled = true;

    button.style.cssText = `
        background:#94A3B8;
        color:white;
        cursor:not-allowed;
        opacity:0.7;
    `;
}


// ADD ELEMENTS TO CARD

card.appendChild(gallery);
card.appendChild(title);
card.appendChild(price);
card.appendChild(stockDisplay);
card.appendChild(description);
card.appendChild(details);
card.appendChild(reviewPanel);
card.appendChild(button);

productContainer.appendChild(card);

        });

    }

    setupProductCartButtons();

}

}

loadWebsiteProducts();

// =====================================
// JAY MAHADEV PREMIUM PRODUCT SEARCH
// =====================================

const productSearchInput =
    document.getElementById("productSearchInput");

const clearProductSearch =
    document.getElementById("clearProductSearch");

const noSearchResults =
    document.createElement("p");

noSearchResults.textContent =
    "No matching products found. Please try another search.";

noSearchResults.style.cssText = `
    display:none;
    width:100%;
    text-align:center;
    padding:25px;
    color:#0F766E;
    font-size:16px;
    font-weight:600;
`;

if (productContainer && productSearchInput) {

    productContainer.appendChild(noSearchResults);

    function searchProducts() {

        const searchText =
            productSearchInput.value.trim().toLowerCase();

        const allProducts =
            productContainer.querySelectorAll(".product-card");

        let visibleProducts = 0;

        allProducts.forEach(function(card) {

            const productName =
                card.querySelector("h3")?.textContent || "";

            const productDescription =
                card.querySelectorAll("p")[1]?.textContent || "";

            const searchableText =
                (productName + " " + productDescription)
                .toLowerCase();

            if (searchableText.includes(searchText)) {

                card.style.display = "";

                visibleProducts++;

            } else {

                card.style.display = "none";

            }

        });

        noSearchResults.style.display =
            visibleProducts === 0 && allProducts.length > 0
                ? "block"
                : "none";

    }

    productSearchInput.addEventListener(
        "input",
        searchProducts
    );

    if (clearProductSearch) {

        clearProductSearch.addEventListener("click", function() {

            productSearchInput.value = "";

            searchProducts();

            productSearchInput.focus();

        });

    }

}
// =====================================
// JAY MAHADEV PREMIUM PRODUCT SORTING
// =====================================

const productSort = document.getElementById("productSort");

if (productSort && productContainer) {

    productSort.addEventListener("change", function() {

        const sortValue = productSort.value;

        const productCards = Array.from(
            productContainer.querySelectorAll(".product-card")
        );

        productCards.sort(function(a, b) {

            const nameA = (
                a.querySelector("h3")?.textContent || ""
            ).trim().toLowerCase();

            const nameB = (
                b.querySelector("h3")?.textContent || ""
            ).trim().toLowerCase();

            const priceA = Number(
                a.querySelector("p")?.textContent.replace(/[^\d.]/g, "")
            ) || 0;

            const priceB = Number(
                b.querySelector("p")?.textContent.replace(/[^\d.]/g, "")
            ) || 0;

            switch (sortValue) {

                case "price-low":
                    return priceA - priceB;

                case "price-high":
                    return priceB - priceA;

                case "name-az":
                    return nameA.localeCompare(nameB);

                case "name-za":
                    return nameB.localeCompare(nameA);

                default:
                    return 0;
            }
        });

        productCards.forEach(function(card) {
            productContainer.appendChild(card);
        });

    });
}
// =====================================
// JAY MAHADEV PREMIUM CATEGORY FILTER
// =====================================

const productCategory =
    document.getElementById("productCategory");

if (productCategory && productContainer) {

    productCategory.addEventListener("change", function() {

        const selectedCategory = productCategory.value;

        const productCards =
    productContainer.querySelectorAll(".product-card");
    
        productCards.forEach(function(card) {

            const category =
                (card.dataset.category || "other").toLowerCase();

            if (
                selectedCategory === "all" ||
                category === selectedCategory
            ) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }

        });

    });

}

// Add Product to Cart
function setupProductCartButtons() {

    const productCards = document.querySelectorAll(".product-card");

    productCards.forEach(function(card) {

    const button = card.querySelector(".add-to-cart-btn");

    button.addEventListener("click", function() {


        const name = card.querySelector("h3").textContent.trim();
        
        console.log("Selected Product Card:", card);

        
        const productImage = card.querySelector("img");
        const imageSrc = productImage ? productImage.src : "";

        const priceElement = card.querySelector(".price");

const priceText =
    priceElement?.querySelector("span")?.textContent ||
    priceElement?.textContent ||
    "0";

const price = Number(
    priceText.replace(/[^\d]/g, "")
);

        const existingProduct = cart.find(item => item.name === name);

        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            cart.push({
    id: card.dataset.productId,
    name: name,
    price: price,
    quantity: 1,
    image: imageSrc
});
        }

                         saveCart();
                         updateCart();
                         const popupProduct = cart.find(item => item.name === name);

document.getElementById("popup-product-name").textContent = popupProduct.name;

document.getElementById("popup-product-price").textContent =
    "Price: ₹" + popupProduct.price;

document.getElementById("popup-product-quantity").textContent =
    "Quantity: " + popupProduct.quantity;

const popupImage = document.getElementById("popup-product-image");

if (popupProduct.image) {
    popupImage.src = popupProduct.image;
    popupImage.style.display = "block";
} else {
    popupImage.removeAttribute("src");
    popupImage.style.display = "none";
}

                         cartSuccessPopup.style.display = "flex";
                             });

    }); // Product Cards Loop

} // setupProductCartButtons Function



// Update Cart Display
function updateCart() {

    const cartItems = document.getElementById("cart-items");

    let total = 0;
    let count = 0;

    cartItems.innerHTML = "";

    // Responsive Product Grid
    cartItems.style.display = "grid";
    cartItems.style.gridTemplateColumns =
        "repeat(auto-fit, minmax(min(100%, 150px), 1fr))";
    cartItems.style.gap = "16px";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p style="
                grid-column:1/-1;
                text-align:center;
                padding:35px 10px;
                color:#E7C66A;
                font-size:17px;
            ">
                Your Cart is Empty 🛒
            </p>
        `;
    }

    cart.forEach(function(item, index) {

        total += item.price * item.quantity;
        count += item.quantity;

        const card = document.createElement("div");

        card.style.cssText = `
            background:#FFFFFF;
            border:1px solid #D8C69A;
            border-radius:16px;
            padding:15px;
            box-sizing:border-box;
            text-align:center;
            min-width:0;
            box-shadow:0 5px 18px rgba(35,55,40,0.08);
        `;

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name || "Product";

            image.style.cssText = `
                width:100%;
                height:145px;
                object-fit:cover;
                border-radius:9px;
                margin-bottom:10px;
            `;

            card.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent = item.name;
        name.style.cssText = `
        color:#174C38;
        font-size:16px;
        font-weight:bold;
        margin:5px 0 10px;
        overflow-wrap:anywhere;
      `;

        card.appendChild(name);

        const price = document.createElement("p");
        price.textContent =
            "₹" + item.price + " × " + item.quantity;

        price.style.cssText = `
    color:#A17B32;
    margin:8px 0 14px;
    font-weight:bold;
    font-size:15px;
`;

        card.appendChild(price);

        const controls = document.createElement("div");
        controls.style.cssText = `
            display:flex;
            justify-content:center;
            align-items:center;
            gap:10px;
            flex-wrap:wrap;
        `;

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.style.cssText = `
    border:1px solid #C6A45B;
    color:#FFFFFF;
    border:1px solid #C6A45B;
    border-radius:7px;
    padding:8px 14px;
    font-size:18px;
    font-weight:bold;
    cursor:pointer;
`;
        minus.addEventListener("click", function() {
            changeQuantity(index, -1);
        });

        const quantity = document.createElement("span");
        quantity.style.cssText = `
    color:#174C38;
    font-weight:bold;
    font-size:16px;
`;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.style.cssText = `
            background:#C9A44C;
            color:#10291F;
            border:none;
            border-radius:6px;
            padding:7px 13px;
            font-size:18px;
            cursor:pointer;
        `;
        plus.addEventListener("click", function() {
            changeQuantity(index, 1);
        });

        controls.appendChild(minus);
        controls.appendChild(quantity);
        controls.appendChild(plus);

        card.appendChild(controls);

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.style.cssText = `
    margin-top:13px;
    width:100%;
    padding:10px;
    background:#FFF3F0;
    color:#A52A2A;
    border:1px solid #E6B8AD;
    border-radius:8px;
    font-weight:bold;
    cursor:pointer;
`;

        remove.addEventListener("click", function() {
            removeProduct(index);
        });

        card.appendChild(remove);

        cartItems.appendChild(card);
    });

    document.getElementById("cart-total").textContent =
        "Total: ₹" + total;

    cartButton.textContent = "🛒 Cart (" + count + ")";
}

// Change Quantity
function changeQuantity(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    updateCart();
}

// Remove Product
function removeProduct(index) {

    cart.splice(index, 1);

    saveCart();
    updateCart();
}

// Save Cart
function saveCart() {

    localStorage.setItem(
        "jayMahadevCart",
        JSON.stringify(cart)
    );
}

// Open Cart

cartButton.addEventListener("click", function() {
    cartPanel.style.display = "flex";
    document.body.style.overflow = "hidden";
document.documentElement.style.overflow = "hidden";
});


// Close Cart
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


// JAY MAHADEV - PREMIUM CHECKOUT SYSTEM

// PROCEED TO ORDER BUTTON

const whatsappButton = document.createElement("button");

whatsappButton.textContent = "📲 Proceed to Order";

whatsappButton.style.cssText = `
    width: 100%;
    padding: 14px;
    margin-top: 12px;
    background: linear-gradient(135deg, #176b3a, #25D366);
    color: white;
    border: 1px solid #dcb45f;
    border-radius: 8px;
    font-weight: bold;
    cursor: pointer;
`;

cartWindow.appendChild(whatsappButton);


// CUSTOMER DETAILS FORM

const customerForm = document.createElement("form");

customerForm.style.cssText = `
    display: none;
    margin-top: 20px;
    padding: 20px;
    border: 1px solid #dcb45f;
    border-radius: 10px;
    background: #102d20;
`;

customerForm.innerHTML = `
    <h3 style="color:#e7bd69;margin-bottom:18px;">
        Customer Details
    </h3>

    <input type="text" id="customer-name"
        placeholder="Your Full Name" required
        maxlength="100"
        style="width:100%;box-sizing:border-box;padding:12px;
        margin-bottom:12px;border-radius:6px;">

    <input type="tel" id="customer-phone"
        placeholder="Mobile Number" required
        pattern="[0-9]{10}" maxlength="10"
        style="width:100%;box-sizing:border-box;padding:12px;
        margin-bottom:12px;border-radius:6px;">

    <textarea id="customer-address"
        placeholder="Full Delivery Address" required
        maxlength="500"
        style="width:100%;box-sizing:border-box;padding:12px;
        margin-bottom:12px;border-radius:6px;"
        rows="3"></textarea>

    <input type="text" id="customer-pincode"
        placeholder="6 Digit PIN Code" required
        pattern="[0-9]{6}" maxlength="6"
        style="width:100%;box-sizing:border-box;padding:12px;
        margin-bottom:18px;border-radius:6px;">

    <button type="button" id="whatsappOrderButton"
        style="width:100%;padding:14px;margin-bottom:12px;
        background:#25D366;color:white;border:none;
        border-radius:7px;font-weight:bold;cursor:pointer;">
        📲 Order on WhatsApp
    </button>

    <button type="button" id="placeOrderButton"
        style="width:100%;padding:14px;
        background:linear-gradient(135deg,#b58a36,#e7bd69);
        color:#17251b;border:none;border-radius:7px;
        font-weight:bold;cursor:pointer;">
        ✓ Place Order
    </button>

    <p style="color:#e7bd69;font-size:12px;
        text-align:center;margin-top:12px;">
        Please verify your delivery details before ordering.
    </p>
`;

cartWindow.appendChild(customerForm);


// GET CHECKOUT BUTTONS

const whatsappOrderButton =
    document.getElementById("whatsappOrderButton");

const placeOrderButton =
    document.getElementById("placeOrderButton");


// SHOW CUSTOMER FORM

whatsappButton.addEventListener("click", function() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    customerForm.style.display = "block";
    whatsappButton.style.display = "none";

});


// COMMON ORDER SUBMISSION FUNCTION

let orderProcessing = false;

async function submitCustomerOrder(orderOnWhatsApp) {

    if (orderProcessing) {
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!customerForm.reportValidity()) {
        return;
    }

    // OPEN WHATSAPP WINDOW BEFORE SERVER REQUEST

    let whatsappWindow = null;

    if (orderOnWhatsApp) {

        whatsappWindow = window.open("about:blank", "_blank");

        if (!whatsappWindow) {
            alert(
                "Please allow pop-ups in your browser " +
                "to continue with WhatsApp ordering."
            );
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

        // CUSTOMER DETAILS

        const name = document.getElementById("customer-name")
            .value.trim();

        const phone = document.getElementById("customer-phone")
            .value.trim();

        const address = document.getElementById("customer-address")
            .value.trim();

        const pincode = document.getElementById("customer-pincode")
            .value.trim();


        // SEND ORDER TO SERVER
        // SERVER WILL VERIFY PRICE AND DEDUCT STOCK

        const orderData = {

            customerName: name,
            phone: phone,
            address: address,
            pincode: pincode,

            items: cart.map(item => ({
                id: String(item.id),
                quantity: Number(item.quantity)
            }))

        };


        const response = await fetch("/api/orders", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(orderData)

        });


        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Order save failed"
            );

        }


        const newOrder = result.order;

        console.log("Order Tracking ID:", newOrder.id);


        // CREATE WHATSAPP MESSAGE ONLY WHEN SELECTED

        if (orderOnWhatsApp) {

            let message = "🙏 JAY MAHADEV - NEW ORDER\n\n";

            message += "Customer Name: " + newOrder.customerName + "\n";
            message += "Mobile: " + newOrder.phone + "\n";
            message += "Address: " + newOrder.address + "\n";
            message += "PIN Code: " + newOrder.pincode + "\n\n";

            message += "ORDER DETAILS:\n";

            newOrder.items.forEach(function(item, index) {

                const subtotal = Number(item.price) * Number(item.quantity);

                message +=
                    (index + 1) + ". " + item.name +
                    "\nOffer Price: ₹" + item.price +
                    "\nQuantity: " + item.quantity +
                    "\nSubtotal: ₹" + subtotal + "\n\n";

            });

            message += "--------------------------------\n";
            message += "FINAL TOTAL: ₹" + newOrder.total;
            message += "\n--------------------------------\n";

            message += "\n🎫 ORDER TRACKING ID: " + newOrder.id;
            message += "\n\nPlease confirm my order.";


            const phoneNumber = "919213665010";

            const whatsappURL =
                "https://wa.me/" + phoneNumber +
                "?text=" + encodeURIComponent(message);

            whatsappWindow.location.href = whatsappURL;

        }


        // CLEAR CART AFTER SUCCESSFUL ORDER

        cart = [];

        saveCart();
        updateCart();

        customerForm.reset();

        customerForm.style.display = "none";
        whatsappButton.style.display = "block";


        if (orderOnWhatsApp) {

            alert(
                "Order saved successfully!\n" +
                "Tracking ID: " + newOrder.id
            );

        } else {

            alert(
                "Your order has been placed successfully!\n" +
                "Tracking ID: " + newOrder.id
            );

        }

    } catch (error) {

        console.error("Order Error:", error);

        if (whatsappWindow && !whatsappWindow.closed) {
            whatsappWindow.close();
        }

        alert(
            "Order save થઈ શક્યો નથી.\n" +
            error.message +
            "\nPlease try again."
        );

    } finally {

        orderProcessing = false;

        whatsappOrderButton.disabled = false;
        placeOrderButton.disabled = false;

        whatsappOrderButton.textContent = oldWhatsAppText;
        placeOrderButton.textContent = oldPlaceOrderText;

    }

}


// WHATSAPP ORDER BUTTON

whatsappOrderButton.addEventListener("click", function() {

    submitCustomerOrder(true);

});


// PLACE ORDER BUTTON

placeOrderButton.addEventListener("click", function() {

    submitCustomerOrder(false);

});


// INITIAL CART UPDATE

updateCart();
// OPEN REVIEW FORM
function openReviewForm() {
    const modal = document.getElementById("reviewFormModal");

    if (modal) {
        modal.style.display = "flex";
    }
}

// CLOSE REVIEW FORM
function closeReviewForm() {
    const modal = document.getElementById("reviewFormModal");

    if (modal) {
        modal.style.display = "none";
    }
}

// CLOSE POPUP WHEN CLICKING OUTSIDE
document.addEventListener("click", function(event) {
    const modal = document.getElementById("reviewFormModal");

    if (modal && event.target === modal) {
        closeReviewForm();
    }
});

// SUBMIT CUSTOMER REVIEW

document.addEventListener("DOMContentLoaded", function () {

    const reviewForm = document.getElementById("customerReviewForm");

    if (!reviewForm) return;

    reviewForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("reviewName").value.trim();
        const rating = Number(document.getElementById("reviewRating").value);
        const message = document.getElementById("reviewMessage").value.trim();

        try {

            const response = await fetch("/api/reviews", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    rating: rating,
                    message: message
                })

            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Review submit failed.");
                return;
            }

            alert("Thank you! Your review has been submitted for approval.");

            reviewForm.reset();
            closeReviewForm();

        } catch (error) {

            console.error("Review Submit Error:", error);

            alert("Server connection failed. Please try again.");

        }

    });

});


// OPEN ALL CUSTOMER REVIEWS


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
                * {
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, sans-serif;
                    background: linear-gradient(135deg, #0b2118, #183d2e, #10291f);
                    color: #f8f3e7;
                    margin: 0;
                    padding: 35px 18px;
                }

                .container {
                    max-width: 900px;
                    margin: auto;
                }

                .header {
                    text-align: center;
                    padding: 25px 10px 35px;
                    border-bottom: 1px solid #b99750;
                    margin-bottom: 30px;
                }

                .brand {
                    color: #d4af61;
                    letter-spacing: 5px;
                    font-size: 13px;
                    font-weight: bold;
                }

                h1 {
                    color: #f2d48b;
                    font-size: 34px;
                    margin: 18px 0 10px;
                }

                .subtitle {
                    color: #e2e5dc;
                    font-size: 15px;
                    line-height: 1.6;
                }

                .review-count {
                    color: #d4af61;
                    text-align: center;
                    margin-bottom: 25px;
                    font-size: 14px;
                }

                .review-card {
                    background: #faf6eb;
                    color: #263b2f;
                    padding: 25px;
                    margin-bottom: 20px;
                    border-radius: 15px;
                    border: 1px solid #d4af61;
                    box-shadow: 0 8px 22px rgba(0,0,0,0.20);
                }

                .review-card h3 {
                    color: #173b2c;
                    font-size: 18px;
                    margin: 0 0 12px;
                }

                .stars {
                    color: #b58b32;
                    font-size: 20px;
                    margin-bottom: 12px;
                }

                .message {
                    font-size: 15px;
                    line-height: 1.8;
                    overflow-wrap: anywhere;
                }

                .date {
                    display: block;
                    color: #777;
                    font-size: 12px;
                    margin-top: 15px;
                }

                .footer {
                    text-align: center;
                    color: #d4af61;
                    font-size: 12px;
                    letter-spacing: 2px;
                    margin-top: 35px;
                }

                .back-button {
                    display: block;
                    margin: 35px auto 10px;
                    padding: 13px 32px;
                    background: linear-gradient(135deg, #e7c77d, #bd9545);
                    color: #183326;
                    border: none;
                    border-radius: 30px;
                    font-weight: bold;
                    cursor: pointer;
                    font-size: 14px;
                }

                .back-button:hover {
                    background: #f4d995;
                }

                @media (max-width: 600px) {
                    body {
                        padding: 20px 12px;
                    }

                    h1 {
                        font-size: 26px;
                    }

                    .review-card {
                        padding: 18px;
                    }
                }
            </style>
        </head>

        <body>

            <div class="container">

                <div class="header">
                    <div class="brand">ॐ JAY MAHADEV</div>

                    <h1>✧ Customer Reviews ✧</h1>

                    <p class="subtitle">
                        What Our Customers Say
                        <br>
                        Your trust inspires us to serve you better.
                    </p>
                </div>

                <div id="reviewCount" class="review-count">
                    Loading reviews...
                </div>

                <div id="allReviews"></div>

                <button class="back-button" onclick="window.close()">
                    CLOSE WINDOW
                </button>

                <div class="footer">
                    ॐ JAY MAHADEV
                    <br><br>
                    THANK YOU FOR YOUR TRUST
                </div>

            </div>

        </body>
        </html>
    `);

    reviewWindow.document.close();

    try {

        const response = await fetch("/api/reviews");

        if (!response.ok) {
            throw new Error("Reviews could not load");
        }

        const reviews = await response.json();

        const reviewContainer =
            reviewWindow.document.getElementById("allReviews");

        const reviewCount =
            reviewWindow.document.getElementById("reviewCount");

        reviewContainer.innerHTML = "";

        reviewCount.textContent =
            reviews.length + " Customer Reviews";

        if (reviews.length === 0) {
            reviewContainer.textContent =
                "No reviews available yet.";
            return;
        }

        reviews.forEach(function(review) {

            const card = reviewWindow.document.createElement("div");
            card.className = "review-card";

            const name = reviewWindow.document.createElement("h3");
            name.textContent = review.name || "Customer";

            const stars = reviewWindow.document.createElement("div");
            stars.className = "stars";
            stars.textContent = "⭐".repeat(
                Math.max(0, Math.min(5, Number(review.rating) || 0))
            );

            const message = reviewWindow.document.createElement("p");
            message.className = "message";
            message.textContent = review.message || "";

            const date = reviewWindow.document.createElement("small");
            date.className = "date";
            date.textContent =
                new Date(review.date).toLocaleDateString();

            card.appendChild(name);
            card.appendChild(stars);
            card.appendChild(message);
            card.appendChild(date);

            reviewContainer.appendChild(card);

        });

    } catch (error) {

        reviewWindow.document.getElementById("reviewCount").textContent =
            "Unable to load reviews. Please try again.";

        console.error("All Reviews Error:", error);

    }

}
// =================================
// JAY MAHADEV HAMBURGER MENU
// =================================

const menuToggle = document.getElementById("menuToggle");
const hamburgerMenu = document.getElementById("hamburgerMenu");
const menuClose = document.getElementById("menuClose");
const menuOverlay = document.getElementById("menuOverlay");

function openHamburgerMenu() {
    hamburgerMenu.classList.add("active");
    menuToggle.setAttribute("aria-expanded", "true");
}

function closeHamburgerMenu() {
    hamburgerMenu.classList.remove("active");
    menuOverlay.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", function(event) {
    event.stopPropagation();

    if (hamburgerMenu.classList.contains("active")) {
        closeHamburgerMenu();
    } else {
        openHamburgerMenu();
    }
});

// Close menu when clicking outside
document.addEventListener("click", function(event) {

    if (
        hamburgerMenu.classList.contains("active") &&
        !hamburgerMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeHamburgerMenu();
    }

});


// Close menu after clicking any menu link
hamburgerMenu.querySelectorAll("a").forEach(function(link) {
    link.addEventListener("click", closeHamburgerMenu);
});

// Close menu using Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeHamburgerMenu();
    }
});

// =====================================
// JAY MAHADEV - APP SCREEN NAVIGATION
// =====================================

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
        home: "HOME",
        profile: "MY PROFILE",
        orders: "MY ORDERS",
        tracking: "TRACK ORDER",
        addresses: "MY ADDRESS BOOK",
        products: "OUR PRODUCTS",
        reviews: "CUSTOMER REVIEWS",
        contact: "CONTACT US",
        about: "ABOUT US",
        career: "CAREER"
    };

    appScreenTitle.textContent = screenTitles[screenName] || "JAY MAHADEV";

    if (screenName === "home") {
        appScreen.hidden = true;
        if (originalMainContent) originalMainContent.hidden = false;
        originalSections.forEach(section => section.hidden = false);
        if (originalFooter) originalFooter.hidden = false;
        return;
    }

    // TRACK ORDER SCREEN

if (screenName === "tracking") {

    appScreenContent.innerHTML = `
        <iframe
            src="track-order.html"
            title="Track Your Order"
            style="
                width:100%;
                height:1200px;
                border:none;
                display:block;
                background:#f3f6f1;
            ">
        </iframe>
    `;

    return;
} 
    




 // CAREER SCREEN

if (screenName === "career") {

    appScreenContent.innerHTML = `
        <div style="
            padding:30px 20px;
            max-width:1000px;
            margin:auto;
            font-family:Arial,sans-serif;
            color:#183b2c;
        ">

            <div style="
                text-align:center;
                padding:35px 20px;
                background:linear-gradient(135deg,#102b21,#245b3f);
                color:white;
                border-radius:16px;
                margin-bottom:25px;
            ">
                <h1 style="margin:0 0 12px;">CAREER AT JAY MAHADEV</h1>
                <h3 style="color:#e6c56b;">Build Your Career With Us!</h3>
                <p>Join our team and take the next step in your professional journey.</p>
            </div>

            <div style="
                background:#fff9e9;
                border:1px solid #e4c66d;
                border-radius:14px;
                padding:25px;
                margin-bottom:22px;
                text-align:center;
            ">
                <h2>Marketing Executive</h2>
                <h1 style="color:#b18a27;">₹22,500 / Month</h1>
                <h3 style="color:#21834d;">23 Vacancies Available</h3>
                <p><b>Department:</b> Marketing</p>
                <p><b>Experience:</b> Freshers & Experienced</p>
            </div>

            <div style="padding:20px 5px;">
                <h2>About the Opportunity</h2>
                <p>
                    We are looking for enthusiastic, hardworking and
                    motivated individuals who want to grow their careers
                    in the Marketing field.
                </p>

                <h2>Job Responsibilities</h2>
                <ul style="line-height:2;">
                    <li>Promote the Jay Mahadev brand and its products.</li>
                    <li>Connect with potential customers.</li>
                    <li>Provide accurate product and company information.</li>
                    <li>Participate in marketing campaigns.</li>
                    <li>Handle customer queries and feedback professionally.</li>
                    <li>Work with the marketing team to achieve business goals.</li>
                    <li>Build positive customer relationships and brand awareness.</li>
                    <li>Prepare marketing reports and regular updates.</li>
                </ul>

                <h2>Eligibility & Requirements</h2>
                <ul style="line-height:2;">
                    <li>Minimum qualification: 12th Pass.</li>
                    <li>Good communication skills.</li>
                    <li>Interest in Marketing and Business Development.</li>
                    <li>Gujarati communication skills preferred.</li>
                    <li>Hindi and English knowledge is an advantage.</li>
                    <li>Freshers can apply.</li>
                    <li>Must be confident, hardworking and responsible.</li>
                    <li>Ability to work independently and in a team.</li>
                </ul>

                <h2>Salary & Benefits</h2>
                <ul style="line-height:2;">
                    <li>Monthly Salary: ₹22,500</li>
                    <li>Opportunity to develop professional skills.</li>
                    <li>Career growth opportunities.</li>
                    <li>Supportive working environment.</li>
                </ul>

                <h2>How to Apply</h2>
                <ol style="line-height:2;">
                    <li>Prepare your updated Resume / CV.</li>
                    <li>Click the Apply Now button below.</li>
                    <li>Send your name, contact number, education and experience.</li>
                    <li>Share your Resume through WhatsApp.</li>
                    <li>Shortlisted candidates will be contacted for the interview process.</li>
                </ol>

                <div style="
                    text-align:center;
                    background:#f3f7f1;
                    padding:30px 15px;
                    border-radius:14px;
                    margin-top:25px;
                ">
                    <h2>Start Your Career With Jay Mahadev!</h2>
                    <p>Apply today and become a part of our growing team.</p>

                    <a
                        href="https://wa.me/919213665010?text=Hello%20Jay%20Mahadev%2C%20I%20am%20interested%20in%20the%20Marketing%20Executive%20position.%20Please%20share%20the%20application%20details."
                        target="_blank"
                        rel="noopener noreferrer"
                        style="
                            display:inline-block;
                            background:#21834d;
                            color:white;
                            padding:15px 35px;
                            border-radius:8px;
                            text-decoration:none;
                            font-weight:bold;
                            margin-top:12px;
                        "
                    >
                        APPLY NOW
                    </a>
                </div>

                <p style="
                    font-size:12px;
                    color:#777;
                    text-align:center;
                    margin-top:20px;
                ">
                    Final selection and employment terms will be communicated
                    during the recruitment process. Product marketing will
                    follow applicable laws and required approvals.
                </p>
            </div>
        </div>
    `;

    return;
}



// ABOUT SCREEN

if (screenName === "about") {

    appScreenContent.innerHTML = `
        <iframe
            src="index.html#about"
            title="About Jay Mahadev"
            style="
                width:100%;
                height:1400px;
                border:none;
                display:block;
                background:#ffffff;
            ">
        </iframe>
    `;

    return;
}


// CONTACT SCREEN

if (screenName === "contact") {

    appScreenContent.innerHTML = `
        <iframe
            src="index.html#contact"
            title="Jay Mahadev Contact"
            style="
                width:100%;
                height:1200px;
                border:none;
                display:block;
                background:#ffffff;
            ">
        </iframe>
    `;

    return;
}


// REVIEW SCREEN

if (screenName === "reviews") {

    appScreenContent.innerHTML = `
        <iframe
            src="index.html#reviews"
            title="Jay Mahadev Customer Reviews"
            style="
                width:100%;
                height:1400px;
                border:none;
                display:block;
                background:#ffffff;
            ">
        </iframe>
    `;

    return;
}


// PRODUCTS SCREEN

if (screenName === "products") {

    appScreenContent.innerHTML = `
        <iframe
            src="index.html#products"
            title="Jay Mahadev Products"
            style="
                width:100%;
                height:1200px;
                border:none;
                display:block;
                background:#ffffff;
            ">
        </iframe>
    `;

    return;
}
    

// MY PROFILE SCREEN
     if (screenName === "profile") {
     appScreenContent.innerHTML = `
        <iframe
            src="account.html"
            style="
                width:100%;
                min-height:850px;
                border:none;
                background:#ffffff;
            ">
        </iframe>
     `;
      return;
    }

    

// MY ORDERS SCREEN - PREMIUM DASHBOARD

if (screenName === "orders") {

    appScreenContent.innerHTML = `
        <div style="padding:20px;">

            <h2 style="color:#102b21;">MY ORDERS</h2>

            <div id="customerOrdersDashboard">
                <p>Loading your orders...</p>
            </div>

        </div>
    `;

    fetch("/api/customer/orders", {
        method: "GET",
        credentials: "include"
    })
    .then(response => response.json())
    .then(data => {

        const dashboard = document.getElementById(
            "customerOrdersDashboard"
        );

        if (!dashboard) return;

        if (!data.success) {
            dashboard.innerHTML =
                "<p>Please login to view your orders.</p>";
            return;
        }

        const orders = Array.isArray(data.orders)
            ? data.orders
            : [];

        if (orders.length === 0) {
            dashboard.innerHTML =
                "<p>You have not placed any orders yet.</p>";
            return;
        }

        // STATUS CHECK
        function getStatus(order) {
            return String(order.status || "Pending")
                .trim()
                .toLowerCase();
        }

        // LIVE ORDERS
        const liveOrders = orders.filter(order => {
            const status = getStatus(order);
            return ![
                "delivered",
                "completed",
                "rejected",
                "cancelled",
                "canceled"
            ].includes(status);
        });

        // COMPLETED ORDERS
        const completedOrders = orders.filter(order => {
            const status = getStatus(order);
            return [
                "delivered",
                "completed"
            ].includes(status);
        });

        // ORDER CARD
        function createOrderCard(order) {

            const items = Array.isArray(order.items)
                ? order.items
                : [];

            const itemsHTML = items.map(item => `
                <div style="
                    padding:7px 0;
                    color:#425447;
                    border-bottom:1px solid #eee;
                ">
                    ${escapeOrderText(item.name || item.title || "Product")}
                    × ${Number(item.quantity || 1)}
                </div>
            `).join("");

            const safeStatus = escapeOrderText(
                order.status || "Pending"
            );

            const safeId = escapeOrderText(order.id);
            const orderStatus = String(order.status || "Pending")
    .trim()
    .toLowerCase();

const showBuyAgain = [
    "delivered",
    "completed",
    "rejected",
    "cancelled",
    "canceled"
].includes(orderStatus);

            return `
                <div style="
                    background:#fff;
                    padding:18px;
                    margin:15px 0;
                    border:1px solid #d5c49a;
                    border-radius:12px;
                    box-shadow:0 4px 12px rgba(0,0,0,0.05);
                ">

                    <h3 style="color:#174C38;">
                        Order #${safeId}
                    </h3>

                    <p><b>Date:</b>
                        ${escapeOrderText(order.date || "")}
                    </p>

                    <p><b>Total:</b>
                        ₹${Number(order.total || 0).toFixed(2)}
                    </p>

                    <p><b>Status:</b>
                        <strong style="color:#A17B32;">
                            ${safeStatus}
                        </strong>
                    </p>

                    <div>
                        <b>Products:</b>
                        ${itemsHTML}
                    </div>

                    ${showBuyAgain ? `
    <button
        type="button"
        class="customer-buy-again"
        data-order-id="${safeId}"
        style="
            margin-top:15px;
            width:100%;
            padding:12px;
            background:#174C38;
            color:white;
            border:1px solid #C6A45B;
            border-radius:8px;
            font-weight:bold;
            cursor:pointer;
        "
    >
        🛒 BUY AGAIN
    </button>
` : ""}

                </div>
            `;
        }

        // ESCAPE CUSTOMER DATA
        function escapeOrderText(value) {
            return String(value ?? "").replace(
                /[&<>"']/g,
                character => ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                })[character]
            );
        }

        // RENDER DASHBOARD
        dashboard.innerHTML = `

            <div style="
                display:grid;
                grid-template-columns:repeat(3,minmax(0,1fr));
                gap:8px;
                margin:20px 0;
            ">

                <div style="
                    background:#E7F3EA;
                    padding:12px 5px;
                    border-radius:10px;
                    text-align:center;
                ">
                    <h2 style="color:#174C38;">
                        ${liveOrders.length}
                    </h2>
                    <small>Live Orders</small>
                </div>

                <div style="
                    background:#E8EFF8;
                    padding:12px 5px;
                    border-radius:10px;
                    text-align:center;
                ">
                    <h2 style="color:#315C8A;">
                        ${orders.length}
                    </h2>
                    <small>All Orders</small>
                </div>

                <div style="
                    background:#F5EFDE;
                    padding:12px 5px;
                    border-radius:10px;
                    text-align:center;
                ">
                    <h2 style="color:#98702B;">
                        ${completedOrders.length}
                    </h2>
                    <small>Completed</small>
                </div>

            </div>

            <div style="margin-top:25px;">

                <h3 style="color:#174C38;">
                    1. LIVE ORDERS
                </h3>

                ${
                    liveOrders.length
                    ? liveOrders.map(createOrderCard).join("")
                    : "<p>No live orders.</p>"
                }

            </div>

            <div style="margin-top:30px;">

                <h3 style="color:#174C38;">
                    2. ORDER STATUS - ALL ORDERS
                </h3>

                ${
                    orders.length
                    ? orders.map(createOrderCard).join("")
                    : "<p>No orders found.</p>"
                }

            </div>

            <div style="margin-top:30px;">

                <h3 style="color:#174C38;">
                    3. ORDER HISTORY
                </h3>

                ${
                    completedOrders.length
                    ? completedOrders.map(createOrderCard).join("")
                    : "<p>No completed orders yet.</p>"
                }

            </div>

        `;

        // BUY AGAIN BUTTON
        dashboard.querySelectorAll(".customer-buy-again")
            .forEach(button => {

                button.addEventListener("click", function() {

                    const order = orders.find(item =>
                        String(item.id) === button.dataset.orderId
                    );

                    if (!order || !Array.isArray(order.items)) {
                        alert("Order products not found.");
                        return;
                    }

                    let addedCount = 0;

                    order.items.forEach(item => {

                        const productId = String(item.id || "");

                        const quantity = Number(item.quantity || 1);

                        if (
                            !productId ||
                            !Number.isInteger(quantity) ||
                            quantity < 1
                        ) return;

                        const existingProduct = cart.find(product =>
                            String(product.id) === productId
                        );

                        if (existingProduct) {

                            existingProduct.quantity += quantity;

                        } else {

                            cart.push({
                                id: productId,
                                name: item.name || item.title || "Product",
                                price: Number(item.price || 0),
                                quantity: quantity,
                                image: item.image || ""
                            });

                        }

                        addedCount += quantity;

                    });

                    if (addedCount === 0) {
                        alert("No products could be added.");
                        return;
                    }

                    saveCart();
                    updateCart();

                    alert("Products added to your cart successfully!");

                    const cartPanel = document.getElementById("cart-overlay");

                    if (cartPanel) {
                        cartPanel.style.display = "flex";
                    }

                });

            });

    })
    .catch(error => {

        console.error("My Orders Error:", error);

        const dashboard = document.getElementById(
            "customerOrdersDashboard"
        );

        if (dashboard) {
            dashboard.innerHTML =
                "<p>Unable to load orders. Please try again.</p>";
        }

    });

    return;
}


 // MY ADDRESS BOOK SCREEN

if (screenName === "addresses") {

    appScreenContent.innerHTML = `
        <div style="padding:20px;">
            <h2 style="color:#102b21;">MY ADDRESS BOOK</h2>

            <div id="customerAddressList">
                <p>Loading addresses...</p>
            </div>
        </div>
    `;

    fetch("/api/customer/addresses", {
        method: "GET",
        credentials: "include"
    })
    .then(response => response.json())
    .then(data => {

        const addressBox = document.getElementById("customerAddressList");

        if (!addressBox) return;

        if (!data.success) {
            addressBox.innerHTML = "<p>Please login to view your addresses.</p>";
            return;
        }

        const addresses = Array.isArray(data.addresses)
            ? data.addresses
            : [];

            function escapeOrderText(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );
}

        addressBox.innerHTML = `
            <button id="addNewAddressBtn" style="
                width:100%;
                padding:13px;
                background:#174C38;
                color:white;
                border:1px solid #C6A45B;
                border-radius:8px;
                font-weight:bold;
                cursor:pointer;
            ">+ ADD NEW ADDRESS</button>

            <div id="addressFormBox" style="display:none; margin-top:20px;">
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

            if (!addresses.length) {
                savedBox.innerHTML = "<p>No saved addresses yet.</p>";
                return;
            }

            savedBox.innerHTML = addresses.map(address => `
                <div style="background:white;padding:15px;margin:12px 0;border:1px solid #d5c49a;border-radius:10px;">
                    <h3>${escapeOrderText(address.label || "Address")}</h3>
                    <p>${escapeOrderText(address.fullName || address.name)} | ${escapeOrderText(address.phone)}</p>
                    <p>${escapeOrderText(address.address)}${address.landmark ? ", " + escapeOrderText(address.landmark) : ""}, ${escapeOrderText(address.city)}, ${escapeOrderText(address.state)} - ${escapeOrderText(address.pincode)}</p>
                    ${address.isDefault ? "<strong style='color:#174C38;'>✓ DEFAULT ADDRESS</strong>" : ""}
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                        <button class="editAddressBtn" data-id="${escapeOrderText(address.id)}">EDIT</button>
                        <button class="deleteAddressBtn" data-id="${escapeOrderText(address.id)}">DELETE</button>
                        ${!address.isDefault ? `<button class="defaultAddressBtn" data-id="${escapeOrderText(address.id)}">SET DEFAULT</button>` : ""}
                    </div>
                </div>
            `).join("");

            savedBox.querySelectorAll("button").forEach(button => {
                button.style.padding = "9px";
                button.style.borderRadius = "6px";
                button.style.cursor = "pointer";
            });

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

                    const response = await fetch("/api/customer/addresses/" + encodeURIComponent(button.dataset.id), {
                        method: "DELETE",
                        credentials: "include"
                    });

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        alert(result.message || "Unable to delete address.");
                        return;
                    }

                    const index = addresses.findIndex(item => String(item.id) === button.dataset.id);
                    if (index !== -1) addresses.splice(index, 1);
                    renderAddresses();
                };
            });

            savedBox.querySelectorAll(".defaultAddressBtn").forEach(button => {
                button.onclick = async () => {
                    const response = await fetch("/api/customer/addresses/" + encodeURIComponent(button.dataset.id) + "/default", {
                        method: "PUT",
                        credentials: "include"
                    });

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        alert(result.message || "Unable to set default address.");
                        return;
                    }

                    addresses.forEach(item => {
                        item.isDefault = String(item.id) === button.dataset.id;
                    });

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

        document.getElementById("cancelAddressBtn").onclick = () => {
            formBox.style.display = "none";
        };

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

            if (
                !payload.fullName || payload.fullName.length < 2 ||
                !/^\d{10}$/.test(payload.phone) ||
                !payload.address || !payload.city || !payload.state ||
                !/^\d{6}$/.test(payload.pincode)
            ) {
                alert("Please enter a valid name, 10 digit mobile number, full address and 6 digit PIN code.");
                return;
            }

            const isEditing = editingAddressId !== null;

            const response = await fetch(
                isEditing
                    ? "/api/customer/addresses/" + encodeURIComponent(editingAddressId)
                    : "/api/customer/addresses",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify(payload)
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                alert(result.message || "Unable to save address.");
                return;
            }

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
    .catch(error => {
        console.error("Address Book Error:", error);
        const addressBox = document.getElementById("customerAddressList");
        if (addressBox) addressBox.innerHTML = "<p>Unable to load addresses.</p>";
    });

    return;
}




    appScreenContent.innerHTML = `
        <div style="text-align:center; padding:50px 15px;">
            <h2 style="color:#102b21;">${appScreenTitle.textContent}</h2>
            <p style="color:#777;">આ વિભાગનું કામ હવે આપણે આગળ જોડશું.</p>
        </div>
    `;
}


// CUSTOMER LOGIN / LOGOUT MENU

const customerLoginMenuItem =
    document.getElementById("customerLoginMenuItem");

const customerLogoutMenuItem =
    document.getElementById("customerLogoutMenuItem");

const customerMenuHeader =
    document.getElementById("customerMenuHeader");

const customerMenuName =
    document.getElementById("customerMenuName");

const customerMenuPhoto =
    document.getElementById("customerMenuPhoto");

const customerMenuInitial =
    document.getElementById("customerMenuInitial");


async function updateCustomerAuthMenu() {

    try {

        const response = await fetch("/api/customer/profile", {
            credentials: "include"
        });

        const data = await response.json();

        if (response.ok && data.success) {

            const customer = data.customer;

            // HIDE LOGIN
            customerLoginMenuItem.style.display = "none";

            // SHOW CUSTOMER HEADER
            customerMenuHeader.style.display = "block";

            // CUSTOMER NAME
            customerMenuName.textContent =
                customer.name || "Customer";

            // CUSTOMER INITIAL
            customerMenuInitial.textContent =
                (customer.name || "C").charAt(0).toUpperCase();

            // CUSTOMER PHOTO
            if (customer.photo) {

                customerMenuPhoto.src = customer.photo;
                customerMenuPhoto.style.display = "block";
                customerMenuInitial.style.display = "none";

            } else {

                customerMenuPhoto.style.display = "none";
                customerMenuInitial.style.display = "flex";

            }

            // SHOW LOGOUT
            customerLogoutMenuItem.style.display = "block";

        } else {

            customerLoginMenuItem.style.display = "block";
            customerMenuHeader.style.display = "none";
            customerLogoutMenuItem.style.display = "none";

        }

    } catch (error) {

        console.error("Customer Menu Error:", error);

        customerLoginMenuItem.style.display = "block";
        customerMenuHeader.style.display = "none";
        customerLogoutMenuItem.style.display = "none";

    }

}


// CHECK CUSTOMER LOGIN STATUS
updateCustomerAuthMenu();

menuToggle.addEventListener("click", updateCustomerAuthMenu);


// LOGIN CLICK
customerLoginMenuItem.addEventListener("click", function(event) {

    event.preventDefault();

    closeHamburgerMenu();

    openAppScreen("profile");

});


// LOGOUT CLICK
customerLogoutMenuItem.addEventListener("click", async function(event) {

    event.preventDefault();

    closeHamburgerMenu();

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    try {

        const response = await fetch("/api/customer/logout", {
            method: "POST",
            credentials: "include"
        });

        const data = await response.json();

        if (response.ok && data.success) {

            alert("Logged out successfully!");

            window.location.reload();

        } else {

            alert("Logout failed. Please try again.");

        }

    } catch (error) {

        console.error("Logout Error:", error);

        alert("Unable to logout. Please try again.");

    }

});


// HAMBURGER MENU CLICK
hamburgerMenu.querySelectorAll("a[data-screen]").forEach(function(link) {

    if (
        link.id === "customerLoginMenuItem" ||
        link.id === "customerLogoutMenuItem"
    ) {
        return;
    }

    link.addEventListener("click", function(event) {

        event.preventDefault();

        closeHamburgerMenu();

        openAppScreen(link.dataset.screen);

    });

});


// APP BACK BUTTON
if (appBackButton) {

    appBackButton.addEventListener("click", function() {

        appScreen.hidden = true;

        if (originalMainContent) {
            originalMainContent.hidden = false;
        }

        originalSections.forEach(section => {
            section.hidden = false;
        });

        if (originalFooter) {
            originalFooter.hidden = false;
        }

    });

}

