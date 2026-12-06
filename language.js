document.addEventListener("DOMContentLoaded", function () {

    const languageButton = document.getElementById("languageToggle");

    if (!languageButton) return;

    let currentLanguage = "en";

    const translations = {
        "Home": "હોમ",
        "Products": "પ્રોડક્ટ્સ",
        "Track Order": "ઓર્ડર ટ્રેક કરો",
        "About": "અમારા વિશે",
        "Contact": "સંપર્ક",
        "Explore Store": "સ્ટોર જુઓ",
        "THE LEGACY OF AYURVEDA": "આયુર્વેદનો વારસો",
        "Featured Products": "ખાસ પ્રોડક્ટ્સ",
        "OUR COLLECTION": "અમારું કલેક્શન",
        "Sort Products:": "પ્રોડક્ટ ગોઠવો:",
        "Shop By Category:": "કેટેગરી પ્રમાણે જુઓ:"
    };

    const originalTexts = new Map();

    function updatePageLanguage(language) {

    // Translate all text elements
    document.querySelectorAll("[data-en][data-gu]").forEach(function(element) {

        element.textContent = language === "gu"
            ? element.getAttribute("data-gu")
            : element.getAttribute("data-en");

    });

    // Translate input placeholders
    document.querySelectorAll("[data-placeholder-en][data-placeholder-gu]").forEach(function(element) {

        element.placeholder = language === "gu"
            ? element.getAttribute("data-placeholder-gu")
            : element.getAttribute("data-placeholder-en");

    });

}

    function changeLanguage(language) {

        document.querySelectorAll("a, h2, label, .tag").forEach(function(element) {

            if (!originalTexts.has(element)) {
                originalTexts.set(element, element.textContent.trim());
            }

            const englishText = originalTexts.get(element);

            if (language === "gu") {

                if (translations[englishText]) {
                    element.textContent = translations[englishText];
                }

            } else {

                element.textContent = englishText;

            }

        });

        updatePageLanguage(language);

        languageButton.textContent =
            language === "en" ? "ગુજરાતી" : "English";

        currentLanguage = language;

    }

    languageButton.addEventListener("click", function() {

        changeLanguage(currentLanguage === "en" ? "gu" : "en");

    });

});