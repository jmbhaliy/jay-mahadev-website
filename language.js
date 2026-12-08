document.addEventListener("DOMContentLoaded", function () {
    const languageButton = document.getElementById("languageToggle");
    if (!languageButton) return;

    let currentLanguage = localStorage.getItem("jm_site_lang") || "en";

    const dictionary = {
        "Login": "લોગિન",
        "Logout": "લોગઆઉટ",
        "01. Home": "01. હોમ",
        "02. My Profile": "02. મારી પ્રોફાઇલ",
        "03. My Orders": "03. મારા ઓર્ડર્સ",
        "04. Track Order": "04. ઓર્ડર ટ્રેક કરો",
        "05. My Address Book": "05. મારું સરનામું (Address Book)",
        "06. Products": "06. પ્રોડક્ટ્સ",
        "07. Review": "07. ગ્રાહક રિવ્યૂ",
        "08. Contact": "08. સંપર્ક કરો",
        "09. About": "09. અમારા વિશે",
        "10. Career": "10. કારકિર્દી (Career)",
        "Default Sorting": "ડિફોલ્ટ ગોઠવણી",
        "Price: Low to High": "કિંમત: ઓછીથી વધુ",
        "Price: High to Low": "કિંમત: વધુથી ઓછી",
        "Name: A to Z": "નામ: A થી Z",
        "Name: Z to A": "નામ: Z થી A",
        "All Products": "બધી પ્રોડક્ટ્સ",
        "Ayurvedic": "આયુર્વેદિક",
        "Health Care": "હેલ્થ કેર",
        "Personal Care": "પર્સનલ કેર",
        "Other Products": "અન્ય પ્રોડક્ટ્સ",
        "Add to Cart": "કાર્ટમાં ઉમેરો",
        "Out of Stock": "સ્ટોક ઉપલબ્ધ નથી",
        "More Product Information": "પ્રોડક્ટની વધુ માહિતી",
        "⭐ Give Review": "⭐ રિવ્યૂ આપો",
        "View More →": "વધુ રિવ્યૂ જુઓ →",
        "No reviews yet.": "હજુ સુધી કોઈ રિવ્યૂ નથી.",
        "No products available yet.": "હજુ સુધી કોઈ પ્રોડક્ટ ઉપલબ્ધ નથી.",
        "No matching products found. Please try another search.": "કોઈ પ્રોડક્ટ મળી નથી. કૃપા કરીને બીજું નામ શોધો."
    };

    const originalTextMap = new WeakMap();

    function translateNode(node, lang) {
        if (node.nodeType === Node.TEXT_NODE) {
            const raw = node.nodeValue;
            const trimmed = raw.trim();
            if (!trimmed) return;

            if (!originalTextMap.has(node)) {
                originalTextMap.set(node, raw);
            }

            const originalRaw = originalTextMap.get(node);
            const originalTrimmed = originalRaw.trim();

            if (lang === "gu" && dictionary[originalTrimmed]) {
                node.nodeValue = originalRaw.replace(originalTrimmed, dictionary[originalTrimmed]);
            } else if (lang === "en") {
                node.nodeValue = originalRaw;
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(node.tagName)) return;

            if (node.hasAttribute("data-en") && node.hasAttribute("data-gu")) {
                node.textContent = lang === "gu"
                    ? node.getAttribute("data-gu")
                    : node.getAttribute("data-en");
                return;
            }

            if (node.hasAttribute("data-placeholder-en") && node.hasAttribute("data-placeholder-gu")) {
                node.placeholder = lang === "gu"
                    ? node.getAttribute("data-placeholder-gu")
                    : node.getAttribute("data-placeholder-en");
            }

            node.childNodes.forEach(child => translateNode(child, lang));
        }
    }

    function applyLanguage(lang) {
        translateNode(document.body, lang);
        languageButton.textContent = lang === "en" ? "ગુજરાતી" : "English";
        currentLanguage = lang;
        localStorage.setItem("jm_site_lang", lang);
    }

    languageButton.addEventListener("click", function () {
        applyLanguage(currentLanguage === "en" ? "gu" : "en");
    });

    const observer = new MutationObserver(() => {
        if (currentLanguage === "gu") {
            translateNode(document.body, "gu");
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    applyLanguage(currentLanguage);
});