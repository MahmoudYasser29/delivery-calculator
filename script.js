let map;
let directionsService;
let directionsRenderer;
let pickupAutocomplete, deliveryAutocomplete;
let pickupMarker, deliveryMarker;
const PRICE_PER_KM = 10; // 10 EGP per KM

const translations = {
    en: {
        title: "Delivery Price Calculator",
        subtitle: "Enter pickup and delivery locations to see the price.",
        labelPickup: "📍 Pickup From",
        labelDelivery: "🏁 Deliver To",
        placeholderPickup: "Enter a pickup location",
        placeholderDelivery: "Enter a delivery location",
        resultText: "Please select two locations.",
        distance: "Distance",
        price: "Price",
        egp: "EGP"
    },
    ar: {
        title: "حاسبة سعر التوصيل",
        subtitle: "أدخل مكان الاستلام والتسليم لمعرفة السعر.",
        labelPickup: "📍 الاستلام من",
        labelDelivery: "🏁 التسليم إلى",
        placeholderPickup: "أدخل مكان الاستلام",
        placeholderDelivery: "أدخل مكان التسليم",
        resultText: "من فضلك اختر مكانين.",
        distance: "المسافة",
        price: "السعر",
        egp: "جنيه"
    }
};

let currentLanguage = 'en';

function setLanguage(lang) {
    if (translations[lang]) {
        currentLanguage = lang;
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

        document.getElementById('title').innerText = translations[lang].title;
        document.getElementById('subtitle').innerText = translations[lang].subtitle;
        document.getElementById('label-pickup').innerText = translations[lang].labelPickup;
        document.getElementById('label-delivery').innerText = translations[lang].labelDelivery;
        document.getElementById('pickup').placeholder = translations[lang].placeholderPickup;
        document.getElementById('delivery').placeholder = translations[lang].placeholderDelivery;
        document.getElementById('result-text').innerText = translations[lang].resultText;
    }
}

function initMap() {
    // Initialize the map centered on Egypt
    map = new google.maps.Map(document.getElementById("map"), {
        zoom: 6,
        center: { lat: 26.8206, lng: 30.8025 }, // Center of Egypt
        mapTypeControl: false,
    });

    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer();
    directionsRenderer.setMap(map);

    // Initialize Autocomplete fields
    const pickupInput = document.getElementById("pickup");
    const deliveryInput = document.getElementById("delivery");

    const options = {
        componentRestrictions: { country: "eg" }, // Restrict search to Egypt
    };

    pickupAutocomplete = new google.maps.places.Autocomplete(pickupInput, options);
    deliveryAutocomplete = new google.maps.places.Autocomplete(deliveryInput, options);

    pickupAutocomplete.addListener("place_changed", onPlaceChanged);
    deliveryAutocomplete.addListener("place_changed", onPlaceChanged);
    
    // Set initial language
    setLanguage('en');
}

function onPlaceChanged() {
    // Clear existing markers and route
    if (pickupMarker) pickupMarker.setMap(null);
    if (deliveryMarker) deliveryMarker.setMap(null);
    directionsRenderer.setDirections({ routes: [] });

    const pickupPlace = pickupAutocomplete.getPlace();
    const deliveryPlace = deliveryAutocomplete.getPlace();

    if (pickupPlace && pickupPlace.geometry) {
        pickupMarker = new google.maps.Marker({
            position: pickupPlace.geometry.location,
            map: map,
            title: "Pickup"
        });
    }

    if (deliveryPlace && deliveryPlace.geometry) {
        deliveryMarker = new google.maps.Marker({
            position: deliveryPlace.geometry.location,
            map: map,
            title: "Delivery"
        });
    }

    if (pickupPlace && pickupPlace.geometry && deliveryPlace && deliveryPlace.geometry) {
        calculateAndDisplayRoute(pickupPlace.geometry.location, deliveryPlace.geometry.location);
    }
}

function calculateAndDisplayRoute(origin, destination) {
    directionsService.route(
        {
            origin: origin,
            destination: destination,
            travelMode: google.maps.TravelMode.DRIVING,
        },
        (response, status) => {
            if (status === "OK") {
                directionsRenderer.setDirections(response);
                
                // Calculate distance and price
                const route = response.routes[0].legs[0];
                const distanceInMeters = route.distance.value;
                const distanceInKm = distanceInMeters / 1000;
                const price = distanceInKm * PRICE_PER_KM;

                // Display the result
                const resultDiv = document.getElementById("result");
                resultDiv.innerHTML = `
                    <p><strong>${translations[currentLanguage].distance}:</strong> ${distanceInKm.toFixed(2)} km</p>
                    <p><strong>${translations[currentLanguage].price}:</strong> ${price.toFixed(2)} ${translations[currentLanguage].egp}</p>
                `;

            } else {
                window.alert("Directions request failed due to " + status);
            }
        }
    );
}