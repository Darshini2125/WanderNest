
console.log("WanderNest is ready!");

const tripForm = document.getElementById("tripForm");

if (tripForm) {

    tripForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const destination = document.getElementById("destination").value.trim();
        const travelers = Number(document.getElementById("travelers").value);
        const startDate = document.getElementById("startDate").value;
        const endDate = document.getElementById("endDate").value;
        const budget = Number(document.getElementById("budget").value);
        const style = document.getElementById("travelStyle").value;

        const start = new Date(startDate + "T00:00:00");
        const end = new Date(endDate + "T00:00:00");

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!destination || !startDate || !endDate || !style) {
            alert("Please complete all fields.");
            return;
        }

        if (start < today) {
            alert("Please select a future date.");
            return;
        }

        if (end <= start) {
            alert("End date must be after start date.");
            return;
        }

        if (travelers < 1 || budget <= 0) {
            alert("Please enter valid traveler and budget details.");
            return;
        }

        const days = Math.round(
            (end - start) / (1000 * 60 * 60 * 24)
        ) + 1;

        const perPerson = budget / travelers;

       
const itinerary = generateItinerary(
    destination,
    days,
    style
);

document.getElementById("tripResult").innerHTML = `
    <div class="trip-summary">

        <h3>🎉 Your ${escapeHTML(destination)} Travel Plan</h3>

        <p><strong>Duration:</strong> ${days} Days</p>

        <p><strong>Travelers:</strong> ${travelers}</p>

        <p><strong>Total Budget:</strong> ₹${budget.toLocaleString("en-IN")}</p>

        <p><strong>Budget Per Person:</strong>
        ₹${perPerson.toLocaleString("en-IN", {maximumFractionDigits: 2})}</p>
        <hr>

<h4>💰 Your Budget Breakdown</h4>

${generateBudgetBreakdown(budget)}

        <hr>

        <h4>Your Daily Itinerary</h4>

        ${itinerary}

        <p class="mt-3">
            Enjoy your journey with WanderNest! 🌍
        </p>

    </div>
    <button id="saveTripBtn" class="btn btn-success mt-3">
    ❤️ Save This Trip
</button>
`;


    });

} else {
    console.error("Trip form not found! Check the ID in index.html.");
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

function generateItinerary(destination, days, style) {

    const plans = {
        Adventure: [
            ["Explore a popular beach or outdoor destination",
             "Try an adventure activity",
             "Enjoy a scenic sunset"],

            ["Visit a nature or hiking destination",
             "Explore an outdoor adventure park",
             "Try local cuisine"],

            ["Discover a nearby island or scenic viewpoint",
             "Enjoy a water activity",
             "Relax after your adventure"]
        ],

        Relaxation: [
            ["Enjoy a peaceful morning",
             "Visit a relaxing resort or spa",
             "Watch the sunset"],

            ["Explore a beautiful garden",
             "Enjoy a leisurely lunch",
             "Spend time at a peaceful beach"],

            ["Enjoy a slow morning",
             "Visit a scenic location",
             "Relax and enjoy the evening"]
        ],

        Culture: [
            ["Visit a historical landmark",
             "Explore a local museum",
             "Try traditional food"],

            ["Discover local architecture",
             "Visit a cultural attraction",
             "Explore a traditional market"],

            ["Visit a famous temple or heritage site",
             "Experience local traditions",
             "Enjoy a cultural evening"]
        ],

        Nature: [
            ["Visit a beautiful natural attraction",
             "Explore a scenic viewpoint",
             "Enjoy a peaceful evening"],

            ["Explore a forest or garden",
             "Discover a waterfall or lake",
             "Enjoy the surrounding scenery"],

            ["Visit a nature reserve",
             "Take a scenic walk",
             "Relax outdoors"]
        ]
    };

    const activities = plans[style] || plans.Adventure;

    let result = "";

    for (let i = 0; i < days; i++) {

        const dayPlan = activities[i % activities.length];

        result += `
            <div class="day-card">
                <h4>📍 Day ${i + 1}</h4>

                <p>🌅 Morning: ${dayPlan[0]}</p>

                <p>☀️ Afternoon: ${dayPlan[1]}</p>

                <p>🌙 Evening: ${dayPlan[2]}</p>
            </div>
        `;
    }

    return result;
}
function generateBudgetBreakdown(budget) {
    const expenses = [
        { name: "Accommodation", percentage: 35 },
        { name: "Food", percentage: 25 },
        { name: "Transport", percentage: 20 },
        { name: "Activities", percentage: 15 },
        { name: "Miscellaneous", percentage: 5 }
    ];

    return expenses.map(expense => {
        const amount = budget * expense.percentage / 100;

        return `
            <div class="budget-item">
                <div class="budget-info">
                    <strong>${expense.name}</strong>
                    <span>₹${amount.toLocaleString("en-IN")}</span>
                </div>

                <div class="budget-bar">
                    <div class="budget-fill"
                         style="width: ${expense.percentage}%">
                    </div>
                </div>
            </div>
        `;
    }).join("");
}
function getSavedTrips() {
    return JSON.parse(localStorage.getItem("wanderNestTrips")) || [];
}

function displaySavedTrips() {
    const savedTripsContainer = document.getElementById("savedTrips");
    const savedTrips = getSavedTrips();

    if (savedTrips.length === 0) {
        savedTripsContainer.innerHTML = "<p>No saved trips yet. Save your first trip!</p>";
        return;
    }

    savedTripsContainer.innerHTML = savedTrips.map(trip => `
        <div class="saved-trip-card">
            <h5>🌍 ${escapeHTML(trip.destination)}</h5>
            <p>Travelers: ${trip.travelers}</p>
            <p>Duration: ${trip.days} days</p>
            <p>Budget: ₹${Number(trip.budget).toLocaleString("en-IN")}</p>
            <button class="btn btn-danger btn-sm delete-trip"
                    data-id="${trip.id}">
                Delete
            </button>
        </div>
    `).join("");
}

// Save a trip when the button is clicked
document.addEventListener("click", function(event) {
    if (event.target.id === "saveTripBtn") {
        const trip = {
            id: Date.now(),
            destination: document.getElementById("destination").value,
            travelers: document.getElementById("travelers").value,
            days: document.getElementById("tripResult")
                .querySelector(".trip-summary")
                ? document.getElementById("tripResult")
                    .querySelectorAll(".day-card").length
                : 0,
            budget: document.getElementById("budget").value,
            style: document.getElementById("travelStyle").value
        };

        const savedTrips = getSavedTrips();
        savedTrips.push(trip);

        localStorage.setItem("wanderNestTrips", JSON.stringify(savedTrips));

        alert("Your trip has been saved successfully! ❤️");
        displaySavedTrips();
    }

    if (event.target.classList.contains("delete-trip")) {
        const tripId = Number(event.target.dataset.id);

        const updatedTrips = getSavedTrips().filter(
            trip => trip.id !== tripId
        );

        localStorage.setItem("wanderNestTrips", JSON.stringify(updatedTrips));
        displaySavedTrips();
    }
});

// Display saved trips when the page opens
displaySavedTrips();
function filterDestinations() {
    const searchInput = document
        .getElementById("destinationSearch")
        .value.toLowerCase();

    const selectedStyle = document
        .getElementById("styleFilter")
        .value;

    const destinationCards = document.querySelectorAll(
        ".destination-card"
    );

    destinationCards.forEach(card => {
        const destinationName = card.textContent.toLowerCase();
        const cardStyle = card.dataset.style;

        const matchesSearch = destinationName.includes(searchInput);

        const matchesStyle =
            selectedStyle === "all" || cardStyle === selectedStyle;

        card.style.display =
            matchesSearch && matchesStyle ? "" : "none";
    });
}

document.getElementById("destinationSearch")
    .addEventListener("input", filterDestinations);

document.getElementById("styleFilter")
    .addEventListener("change", filterDestinations);
    // Apply the selected filter when the page first loads
filterDestinations();
// Convert weather codes into readable descriptions
function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Overcast ☁️",
        45: "Foggy 🌫️",
        48: "Foggy 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Drizzle 🌦️",
        55: "Heavy Drizzle 🌧️",
        61: "Light Rain 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Light Snow ❄️",
        73: "Snowfall ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌦️",
        81: "Rain Showers 🌧️",
        82: "Heavy Rain Showers 🌧️",
        95: "Thunderstorm ⛈️"
    };

    return weatherCodes[code] || "Weather information unavailable";
}

// Get current weather for the entered destination
async function getDestinationWeather() {
    const destination = document.getElementById("destination").value.trim();
    const result = document.getElementById("weatherResult");

    if (!destination) {
        result.innerHTML = "<p>Please enter a destination first.</p>";
        return;
    }

    result.innerHTML = "<p>Loading weather information...</p>";

    try {
        // Find the destination coordinates
        const locationResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`
        );

        if (!locationResponse.ok) {
            throw new Error("Could not find the destination.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            result.innerHTML = "<p>Destination not found. Try another city name.</p>";
            return;
        }

        const place = locationData.results[0];

        // Get current weather using the coordinates
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Weather service is unavailable.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        result.innerHTML = `
            <div class="weather-card">
                <h4>🌍 ${escapeHTML(place.name)}, ${escapeHTML(place.country || "")}</h4>

                <h2>${current.temperature_2m}°C</h2>

                <h5>${getWeatherDescription(current.weather_code)}</h5>

                <p>Feels Like: ${current.apparent_temperature}°C</p>
                <p>Humidity: ${current.relative_humidity_2m}%</p>
                <p>Wind Speed: ${current.wind_speed_10m} km/h</p>

                <small>Weather time: ${escapeHTML(current.time)}</small>
                <p class="mt-2"><small>Weather data: Open-Meteo</small></p>
            </div>
        `;

    } catch (error) {
        console.error("Weather error:", error);
        result.innerHTML =
            "<p>Unable to load weather. Please try again later.</p>";
    }
}

// Connect the weather button
document.getElementById("weatherBtn").addEventListener(
    "click",
    getDestinationWeather
);

// Make destination buttons work
document.addEventListener("click", function(event) {

    const button = event.target.closest(".plan-destination");

    if (!button) return;

    const destination = button.dataset.destination;

    // Fill destination in the trip planner
    document.getElementById("destination").value = destination;

    // Scroll to the trip planner
    document.getElementById("tripForm").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});
