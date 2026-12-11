// ECHOPATH - Indoor Navigation Demo

// 1. Building Map (Graph)
const building = {
    "Entrance": ["Reception", "Corridor"],
    "Reception": ["Entrance", "Office"],
    "Corridor": ["Entrance", "Library", "Restroom", "Cafeteria"],
    "Library": ["Corridor", "Auditorium"],
    "Restroom": ["Corridor"],
    "Office": ["Reception"],
    "Cafeteria": ["Corridor"],
    "Auditorium": ["Library"]
};

// 2. Get HTML Elements
const home = document.getElementById("home");
const modeSelection = document.getElementById("modeSelection");
const dashboard = document.getElementById("dashboard");
const navigation = document.getElementById("navigation");

const startLocation = document.getElementById("startLocation");
const destination = document.getElementById("destination");

const routeDisplay = document.getElementById("routeDisplay");
const instruction = document.getElementById("instruction");
const stepCount = document.getElementById("stepCount");

const arrivalMessage = document.getElementById("arrivalMessage");
const nextBtn = document.getElementById("nextBtn");
const voiceBtn = document.getElementById("voiceBtn");
const modeLabel = document.getElementById("modeLabel");

// 3. Navigation Variables
let currentRoute = [];
let currentStep = 0;
let navigationMode = "step";
let autoAdvanceTimer = null;

// 4. Start Demo Button
document.getElementById("startDemo").addEventListener("click", function () {

    home.classList.add("hidden");
    modeSelection.classList.remove("hidden");

});

// 5. Choose Audio Guidance
document.getElementById("audioMode").addEventListener("click", function () {

    navigationMode = "audio";

    modeSelection.classList.add("hidden");
    dashboard.classList.remove("hidden");

});

// 6. Choose Step-by-Step Guidance
document.getElementById("stepMode").addEventListener("click", function () {

    navigationMode = "step";

    modeSelection.classList.add("hidden");
    dashboard.classList.remove("hidden");

});

// 7. BFS Algorithm - Find Shortest Route
function findRoute(start, end) {

    let queue = [[start]];
    let visited = [];

    while (queue.length > 0) {

        let path = queue.shift();
        let location = path[path.length - 1];

        if (location === end) {
            return path;
        }

        if (!visited.includes(location)) {

            visited.push(location);

            let neighbours = building[location] || [];

            for (let next of neighbours) {

                if (!visited.includes(next)) {
                    queue.push([...path, next]);
                }
            }
        }
    }

    return null;
}

// 8. Generate Navigation Instructions
function getInstruction() {

    let location = currentRoute[currentStep];

    if (currentStep === currentRoute.length - 1) {
        return "You have arrived at " + location + ". Destination reached!";
    }

    if (currentStep === 0) {
        return "You are at " + location +
            ". Proceed to " + currentRoute[currentStep + 1] + ".";
    }

    return "Continue to " + currentRoute[currentStep + 1] +
        " through " + location + ".";
}

// 9. Voice Guidance Function
function speakDirection() {

    if (!("speechSynthesis" in window)) {
        alert("Voice guidance is not supported in this browser.");
        return;
    }

    window.speechSynthesis.cancel();

    let message = new SpeechSynthesisUtterance(
        getInstruction()
    );

    message.lang = "en-IN";
    message.rate = 0.9;

    // Automatically move to the next step after speaking
    if (navigationMode === "audio" &&
        currentStep < currentRoute.length - 1) {

        message.onend = function () {

            autoAdvanceTimer = setTimeout(function () {

                if (navigationMode === "audio" &&
                    currentStep < currentRoute.length - 1) {

                    currentStep++;
                    updateNavigation();

                }

            }, 700);
        };
    }

    window.speechSynthesis.speak(message);
}

// 10. Start Navigation
document.getElementById("navigateBtn").addEventListener("click", function () {

    let start = startLocation.value;
    let end = destination.value;

    if (start === end) {
        alert("You are already at your destination!");
        return;
    }

    if (navigationMode === "audio" &&
        !("speechSynthesis" in window)) {

        alert("Audio guidance is not supported. Switching to Step-by-Step mode.");

        navigationMode = "step";
    }

    currentRoute = findRoute(start, end);

    if (currentRoute) {

        currentStep = 0;

        dashboard.classList.add("hidden");
        navigation.classList.remove("hidden");

        arrivalMessage.classList.add("hidden");

        if (navigationMode === "audio") {

            modeLabel.textContent = "🔊 Automatic Audio Guidance";

            nextBtn.classList.add("hidden");
            voiceBtn.classList.add("hidden");

        } else {

            modeLabel.textContent = "👣 Step-by-Step Guidance";

            nextBtn.classList.remove("hidden");
            voiceBtn.classList.remove("hidden");
        }

        updateNavigation();

    } else {

        alert("No route available!");

    }

});

// 11. Update Navigation Screen
function updateNavigation() {

    let location = currentRoute[currentStep];

    instruction.textContent = getInstruction();

    stepCount.textContent =
        "Step " + (currentStep + 1) +
        " of " + currentRoute.length;

    routeDisplay.innerHTML =
        currentRoute.map((place, index) => {

            if (index === currentStep) {
                return "📍 <strong>" + place + "</strong>";
            }

            return place;

        }).join(" → ");

    // Destination reached
    if (currentStep === currentRoute.length - 1) {

        instruction.textContent =
            "Destination Reached! 🎉";

        arrivalMessage.classList.remove("hidden");

        nextBtn.classList.add("hidden");

        // Speak arrival message in Audio mode
        if (navigationMode === "audio") {
            speakDirection();
        }

    } else {

        arrivalMessage.classList.add("hidden");

        // Audio mode automatically speaks directions
        if (navigationMode === "audio") {

            speakDirection();

        } else {

            nextBtn.classList.remove("hidden");

        }
    }
}

// 12. Next Step Button
nextBtn.addEventListener("click", function () {

    if (currentStep < currentRoute.length - 1) {

        currentStep++;

        updateNavigation();

    }

});

// 13. Repeat Voice Direction Button
voiceBtn.addEventListener("click", function () {

    speakDirection();

});

// 14. High Contrast Mode
document.getElementById("contrastBtn").addEventListener("click", function () {

    document.body.classList.toggle("high-contrast");

});

// 15. Restart Demo
document.getElementById("restartBtn").addEventListener("click", function () {

    window.speechSynthesis.cancel();

    clearTimeout(autoAdvanceTimer);

    navigation.classList.add("hidden");
    arrivalMessage.classList.add("hidden");

    dashboard.classList.remove("hidden");

    currentRoute = [];
    currentStep = 0;

});