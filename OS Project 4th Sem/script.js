// ==============================
// GLOBAL STATE MANAGEMENT
// ==============================

const AppState = {
threads: [],
currentModel: "manyToOne",
scheduling: "fcfs",
semaphoreLocked: false,
deadlock: false,
interval: null,
rrIndex: 0,
speed: 1000,
running: false
};

// ==============================
// DOM REFERENCES
// ==============================

const DOM = {
threadsContainer: document.getElementById("threadsContainer"),
cpu: document.getElementById("cpu"),
monitor: document.getElementById("monitor"),
deadlockBox: document.getElementById("deadlockBox"),
graphBox: document.getElementById("graphBox"),
logs: document.getElementById("logs"),
status: document.getElementById("systemStatus"),
mode: document.getElementById("modeStatus"),
deadlockStatus: document.getElementById("deadlockStatus"),
speedSlider: document.getElementById("speedSlider")
};

// ==============================
// UTILITY FUNCTIONS
// ==============================

function log(message) {
const time = new Date().toLocaleTimeString();
DOM.logs.innerHTML += `[${time}] ${message}<br>`;
DOM.logs.scrollTop = DOM.logs.scrollHeight;
}

function updateStatus(text) {
DOM.status.innerText = text;
}

function randomInt(max) {
return Math.floor(Math.random() * max);
}

// ==============================
// THREAD CLASS (CORE OBJECT)
// ==============================

class Thread {
constructor(id) {
this.id = id;
this.state = "new";
this.waitingFor = null;


    this.el = document.createElement("div");
    this.el.className = "thread";
    this.el.innerText = "Thread " + id;

    DOM.threadsContainer.appendChild(this.el);
}

setState(state) {
    this.state = state;

    this.el.className = "thread";
    this.el.classList.add(state);

    log(`Thread ${this.id} → ${state}`);
}


}

// ==============================
// INITIALIZATION
// ==============================

function initThreads(count = 6) {
DOM.threadsContainer.innerHTML = "";
AppState.threads = [];


for (let i = 1; i <= count; i++) {
    const t = new Thread(i);
    AppState.threads.push(t);

    // animation entry
    t.el.style.opacity = "0";
    t.el.style.transform = "translateY(20px)";
    setTimeout(() => {
        t.el.style.opacity = "1";
        t.el.style.transform = "translateY(0)";
    }, i * 100);
}

log("Threads initialized");


}

// ==============================
// SCHEDULING ALGORITHMS
// ==============================

function scheduleFCFS() {
return AppState.threads[0];
}

function scheduleRoundRobin() {
const t = AppState.threads[AppState.rrIndex];
AppState.rrIndex = (AppState.rrIndex + 1) % AppState.threads.length;
return t;
}

function getScheduledThread() {
if (AppState.scheduling === "fcfs") {
return scheduleFCFS();
} else {
return scheduleRoundRobin();
}
}

// ==============================
// SEMAPHORE LOGIC
// ==============================

function toggleSemaphore() {
AppState.semaphoreLocked = !AppState.semaphoreLocked;
log("Semaphore " + (AppState.semaphoreLocked ? "LOCKED" : "UNLOCKED"));
}

// ==============================
// DEADLOCK LOGIC
// ==============================

function toggleDeadlock() {
AppState.deadlock = !AppState.deadlock;


DOM.deadlockStatus.innerText = AppState.deadlock ? "ON" : "OFF";

if (AppState.deadlock) {
    log("Deadlock simulation started");
} else {
    log("Deadlock resolved");
    DOM.graphBox.innerHTML = "";
}


}

function detectDeadlock() {
const allBlocked = AppState.threads.every(t => t.state === "blocked");


if (allBlocked) {
    log("⚠ DEADLOCK DETECTED");
    DOM.deadlockBox.style.background = "red";
}


}

// ==============================
// WAIT-FOR GRAPH
// ==============================

function drawWaitForGraph() {
let html = "";


for (let i = 0; i < AppState.threads.length; i++) {
    let next = (i + 1) % AppState.threads.length;
    html += `T${i + 1} → T${next + 1}<br>`;
}

DOM.graphBox.innerHTML = html;


}

// ==============================
// MONITOR (CRITICAL SECTION)
// ==============================

function enterCriticalSection(thread) {
DOM.monitor.innerText = "Thread " + thread.id;
log(`Thread ${thread.id} entered critical section`);
}

// ==============================
// MAIN SIMULATION LOOP
// ==============================

function simulationStep() {


// reset states visually
AppState.threads.forEach(t => t.setState("ready"));

if (AppState.deadlock) {
    AppState.threads.forEach(t => {
        t.setState("blocked");
    });

    drawWaitForGraph();
    detectDeadlock();
    return;
}

const activeThread = getScheduledThread();

if (AppState.semaphoreLocked) {
    activeThread.setState("blocked");
    log(`Thread ${activeThread.id} blocked (resource busy)`);
    return;
}

activeThread.setState("running");

// simulate execution time
setTimeout(() => {
    activeThread.setState("waiting");

    // randomly enter monitor
    if (Math.random() > 0.5) {
        enterCriticalSection(activeThread);
    }

}, 500);


}

// ==============================
// CONTROL FUNCTIONS
// ==============================

function startSimulation() {
if (AppState.running) return;


AppState.running = true;
updateStatus("Running");

AppState.interval = setInterval(simulationStep, AppState.speed);

log("Simulation started");


}

function resetSimulation() {
clearInterval(AppState.interval);
AppState.running = false;


DOM.logs.innerHTML = "";
DOM.monitor.innerText = "Waiting...";
DOM.graphBox.innerHTML = "";
DOM.deadlockBox.style.background = "";

initThreads();

updateStatus("Reset");
log("Simulation reset");


}

function setScheduling(type) {
AppState.scheduling = type;
DOM.mode.innerText = type.toUpperCase();
log("Scheduling set to " + type);
}

// ==============================
// SPEED CONTROL
// ==============================

DOM.speedSlider.addEventListener("input", (e) => {
AppState.speed = e.target.value;


if (AppState.running) {
    clearInterval(AppState.interval);
    AppState.interval = setInterval(simulationStep, AppState.speed);
}

log("Speed changed to " + AppState.speed);


});

// ==============================
// BACKGROUND PARTICLES
// ==============================

const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];

for (let i = 0; i < 100; i++) {
particles.push({
x: Math.random() * canvas.width,
y: Math.random() * canvas.height,
r: Math.random() * 2,
dx: Math.random() - 0.5,
dy: Math.random() - 0.5
});
}

function animateParticles() {
ctx.clearRect(0, 0, canvas.width, canvas.height);


particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fill();

    p.x += p.dx;
    p.y += p.dy;

    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
});

requestAnimationFrame(animateParticles);


}

// ==============================
// START APP
// ==============================

initThreads();
animateParticles();
