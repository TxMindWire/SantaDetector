

// Placeholdery lampek – do podmiany green, amber, red, blue


const ROW_1 = [
	{ label: 'Aktywność', color: 'green' },
	{ label: 'Moc Reniferów', color: 'red' },
	{ label: 'Pierniki', color: 'amber' },
	{ label: 'Radar', color: 'blue' },
];

const ROW_2 = [
	{ label: 'Proxy 1', color: 'amber' },
	{ label: 'Proxy 2', color: 'green' },
	{ label: 'Proxy 3', color: 'red' },
	{ label: 'Proxy 4', color: 'blue' },
];

const SVG_NS = 'http://www.w3.org/2000/svg';
let labelCounter = 0;

// Podpis jako tekst biegnący po dolnym półokręgu (litery stoją "do góry", środek łuku na dole)
function createArcLabel(label) {
	const id = `arc-${labelCounter++}`;

	const svg = document.createElementNS(SVG_NS, 'svg');
	svg.setAttribute('class', 'lamp-label');
	svg.setAttribute('viewBox', '0 0 120 68');
	svg.setAttribute('role', 'img');
	svg.setAttribute('aria-label', label);

	const path = document.createElementNS(SVG_NS, 'path');
	path.setAttribute('id', id);
	path.setAttribute('d', 'M 10 8 A 50 50 0 0 0 110 8'); // lewy -> dolny łuk -> prawy
	path.setAttribute('fill', 'none');

	const text = document.createElementNS(SVG_NS, 'text');
	text.setAttribute('text-anchor', 'middle');

	const textPath = document.createElementNS(SVG_NS, 'textPath');
	textPath.setAttribute('href', `#${id}`);
	textPath.setAttribute('startOffset', '50%');
	textPath.textContent = label;

	text.append(textPath);
	svg.append(path, text);
	return svg;
}

function renderRow(containerId, lamps) {
	const row = document.getElementById(containerId);
	lamps.forEach(({ label, color }) => {
		const cell = document.createElement('div');
		cell.className = 'lamp-cell';

		const lamp = document.createElement('div');
		lamp.className = 'lamp';
		lamp.dataset.color = color;
		lamp.innerHTML = '<span></span>';

		cell.append(lamp, createArcLabel(label));
		row.append(cell);
	});
}

renderRow('row-1', ROW_1);
renderRow('row-2', ROW_2);



let hasBegun = false;
let beginTimeout = false;


const lamps = document.querySelectorAll(".lamp");
const dictionary = {
	'activity': 0,
	'reindeer': 1,
	'cookie': 2,
	'radar': 3,
	'proxy1': 4,
	'proxy2': 5,
	'proxy3': 6,
	'proxy4': 7,
};

function switchLamp(label, on) {
	if(dictionary[label] !== undefined) {
		lamps[dictionary[label]].classList.toggle('on', !!on);
		lamps[dictionary[label]].querySelector('span').style.opacity = on;
	} else {
		console.warn(`no lamp found: ${label}`);
	}
}

switchLamp('radar', 0.5);

function delay(cb, sec) {
	window.setTimeout(cb, sec*1000);
}


// ---------- Mikołaj: pozycja i kompas ----------

let ARRIVAL_SECONDS = 8 * 60;   // po tylu sekundach od startu śledzenia Mikołaj jest w centrum
const CLOSE_SECONDS = 30;         // od tylu sekund do celu Mikołaj odkleja się od krawędzi
const START_DISTANCE = 10000;     // metry
const SCALE_FAR = 0.25;           // rozmiar #santa na starcie (i daleko po odlocie)
const SCALE_EDGE = 1;             // rozmiar, gdy do celu zostaje CLOSE_SECONDS
const SCALE_CENTER = 2;           // rozmiar w centrum
const PAUSE_SECONDS = 1;          // postój w centrum po dotarciu
const LEAVE_SPEED_FACTOR = 8;     // odlot na południe: tyle razy szybciej niż dolot

let APPROACH_SPEED, LEAVE_SPEED, RADAR_RANGE;  // liczone w configureTiming()

// [północ, wschód] w metrach: odległość Mikołaja od centrum radaru. Start: dokładnie na północy.
let santaPosition = [START_DISTANCE, 0];
let trackStart = 0;

const radarElement = document.querySelector('#radar');
const santaElement = document.querySelector('#santa');

// Chaos: kierunek, z którego nadlatuje Mikołaj, "pływa" (suma sinusów o losowych okresach).
// Dystans maleje liniowo, więc dotarcie do centrum jest dokładnie w ARRIVAL_SECONDS.
const WANDER = [[55, 41], [28, 17], [14, 7.3]].map(([amp, period]) => ({
	amp,
	period: period * (0.8 + Math.random() * 0.4),
	sign: Math.random() < 0.5 ? -1 : 1,
}));

function bearingAt(t) { // stopnie od północy, w chwili t = 0 dokładnie 0
	return WANDER.reduce((sum, w) => sum + w.sign * w.amp * Math.sin((2 * Math.PI * t) / w.period), 0);
}

// Kompas urządzenia (° od północy, zgodnie z ruchem wskazówek zegara)
let rawHeading = null;
let compassHeading = 0;
let compassListening = false;
let compassPermission = 'unknown'; // unknown -> pending -> done (iOS wymaga zgody po geście)

function onOrientation(e) {
	if (typeof e.webkitCompassHeading === 'number') {
		rawHeading = e.webkitCompassHeading;            // iOS
	} else if (e.absolute && typeof e.alpha === 'number') {
		rawHeading = (360 - e.alpha) % 360;             // Android (deviceorientationabsolute)
	}
}

function startCompass() {
	if (!window.DeviceOrientationEvent) return;

	// Nasłuch podpinamy od razu: bez zgody (iOS) po prostu nie przyjdą zdarzenia, a Chrome nie wymaga zgody
	if (!compassListening) {
		compassListening = true;
		window.addEventListener('deviceorientationabsolute', onOrientation, true);
		window.addEventListener('deviceorientation', onOrientation, true);
	}

	// iOS (i nowsze Chrome) mają requestPermission – wywołanie poza gestem jest odrzucane, więc próbujemy przy kolejnych dotknięciach
	const request = DeviceOrientationEvent.requestPermission;
	if (typeof request === 'function' && compassPermission === 'unknown') {
		compassPermission = 'pending';
		request.call(DeviceOrientationEvent)
			.then(() => { compassPermission = 'done'; })
			.catch(() => { compassPermission = 'unknown'; });
	}
}

// Podgląd na komputerze bez kompasu: strzałki obracają "urządzenie"
window.addEventListener('keydown', (e) => {
	if (e.key === 'ArrowLeft')  rawHeading = ((rawHeading ?? compassHeading) - 15 + 360) % 360;
	if (e.key === 'ArrowRight') rawHeading = ((rawHeading ?? compassHeading) + 15) % 360;
});

// Pętla kompasu: działa od załadowania strony. Wygładza kierunek urządzenia i ustawia czerwoną kropkę północy.
const northElement = document.querySelector('#north');

function updateCompass() {
	if (rawHeading !== null) {
		const diff = ((rawHeading - compassHeading + 540) % 360) - 180;
		compassHeading = (compassHeading + diff * 0.15 + 360) % 360;
	}
	// góra radaru = przód urządzenia, więc północ jest o -kierunek od góry
	const rel = (-compassHeading * Math.PI) / 180;
	const r = radarElement.clientWidth / 2 - northElement.offsetWidth / 2 - 4;
	northElement.style.transform = `translate(${r * Math.sin(rel)}px, ${-r * Math.cos(rel)}px)`;
	window.requestAnimationFrame(updateCompass);
}
updateCompass();

startCompass(); // od razu nasłuch; zgoda (iOS) przy pierwszym dotknięciu
window.addEventListener('click', startCompass);
window.addEventListener('touchend', startCompass);

// Lampki Proxy: [nazwa, ile s do przylotu zaczyna się wypełniać, ile s do przylotu jest pełna]
const PROXY_NAMES = ['proxy1', 'proxy2', 'proxy3', 'proxy4'];
let PROXY_SCHEDULE = [];
const proxyLevels = {};

// Wszystko, co zależy od czasu dolotu (podaje go serwer), liczymy w jednym miejscu
function configureTiming(seconds) {
	ARRIVAL_SECONDS = seconds;
	APPROACH_SPEED = START_DISTANCE / seconds;
	LEAVE_SPEED = APPROACH_SPEED * LEAVE_SPEED_FACTOR;
	RADAR_RANGE = APPROACH_SPEED * CLOSE_SECONDS;

	// Proxy: równe, liniowe okna od startu do 30 s przed przylotem (ostatnia pełna 30 s przed)
	const span = Math.max(seconds - CLOSE_SECONDS, 0.001) / PROXY_NAMES.length;
	PROXY_SCHEDULE = PROXY_NAMES.map((name, i) => [name, seconds - i * span, seconds - (i + 1) * span]);
}
configureTiming(ARRIVAL_SECONDS); // wartości domyślne, zanim przyjdzie konfiguracja

fetch('/config.json', { cache: 'no-store' })
	.then((r) => r.json())
	.then((cfg) => { if (cfg.arrivalMinutes > 0) configureTiming(cfg.arrivalMinutes * 60); })
	.catch(() => console.warn('Brak /config.json – używam domyślnego czasu dolotu'));

function updateProxyLamps(secondsToArrival) {
	PROXY_SCHEDULE.forEach(([name, from, to]) => {
		const level = Math.min(1, Math.max(0, (from - secondsToArrival) / (from - to)));
		const rounded = Math.round(level * 100) / 100;
		if (proxyLevels[name] !== rounded) { // zmieniamy tylko, gdy jasność faktycznie się zmieniła
			proxyLevels[name] = rounded;
			switchLamp(name, rounded);
		}
	});
}

// Rozmiar zależy od odległości od centrum: START_DISTANCE -> RADAR_RANGE: 0.25 -> 1, RADAR_RANGE -> 0: 1 -> 2
function santaScale(dist) {
	if (dist <= RADAR_RANGE) {
		return SCALE_CENTER + (SCALE_EDGE - SCALE_CENTER) * (dist / RADAR_RANGE);
	}
	const k = Math.min(1, (dist - RADAR_RANGE) / (START_DISTANCE - RADAR_RANGE));
	return SCALE_EDGE + (SCALE_FAR - SCALE_EDGE) * k;
}

function updateSantaPosition() {
	const t = (performance.now() - trackStart) / 1000;
	updateProxyLamps(ARRIVAL_SECONDS - t);
	updateBeeps(t);

	if (t < ARRIVAL_SECONDS) {
		// dolot: dystans maleje liniowo, kierunek "pływa"
		const distance = START_DISTANCE * (1 - t / ARRIVAL_SECONDS);
		const bearing = (bearingAt(t) * Math.PI) / 180;
		santaPosition = [distance * Math.cos(bearing), distance * Math.sin(bearing)];
	} else if (t < ARRIVAL_SECONDS + PAUSE_SECONDS) {
		// postój w centrum
		santaPosition = [0, 0];
	} else {
		// odlot prosto na południe, LEAVE_SPEED_FACTOR razy szybciej
		const tLeave = t - ARRIVAL_SECONDS - PAUSE_SECONDS;
		santaPosition = [-LEAVE_SPEED * tLeave, 0];
	}

	// kąt względem tego, w którą stronę jest zwrócone urządzenie (góra radaru = przód)
	const absBearing = Math.atan2(santaPosition[1], santaPosition[0]);
	const rel = absBearing - (compassHeading * Math.PI) / 180;

	// dalej niż RADAR_RANGE: przyklejony do krawędzi, bliżej: liniowo do środka
	const dist = Math.hypot(santaPosition[0], santaPosition[1]);
	const edge = radarElement.clientWidth / 2 - santaElement.offsetWidth / 2;
	const r = edge * Math.min(1, dist / RADAR_RANGE);
	const x = r * Math.sin(rel);
	const y = -r * Math.cos(rel);
	santaElement.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${santaScale(dist)})`;

	window.requestAnimationFrame(updateSantaPosition); // działa dalej: kompas nadal obraca widok
}

// ---------- Dźwięk (Web Audio API, bez plików) ----------

let audioCtx = null;

// Przeglądarka odblokowuje dźwięk dopiero po geście użytkownika
function unlockAudio() {
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return;
	if (!audioCtx) audioCtx = new AC();
	if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
}
['pointerdown', 'pointerup', 'click', 'touchend'].forEach((ev) => window.addEventListener(ev, unlockAudio));

// Pojedynczy ton: częstotliwość (Hz), opóźnienie (s), czas trwania (s)
function tone(freq, offset, duration, { type = 'square', volume = 0.15 } = {}) {
	if (!audioCtx || audioCtx.state !== 'running') return;
	const t0 = audioCtx.currentTime + offset;
	const osc = audioCtx.createOscillator();
	const gain = audioCtx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	gain.gain.setValueAtTime(0.0001, t0);
	gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
	gain.gain.setValueAtTime(volume, t0 + Math.max(duration - 0.04, 0.01));
	gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
	osc.connect(gain).connect(audioCtx.destination);
	osc.start(t0);
	osc.stop(t0 + duration + 0.02);
}

// Wzór jak w vibrate: [dźwięk ms, cisza ms, dźwięk ms, ...]
function playPattern(pattern, freq) {
	let t = 0;
	pattern.forEach((ms, i) => {
		if (i % 2 === 0) tone(freq, t / 1000, ms / 1000);
		t += ms;
	});
}

const ALERT_PATTERN = [100, 50, 100, 50, 100, 50, 1000, 50, 1000];

// Przyspieszające piski: odstęp 3 s -> 1 s do ostatnich 30 s, potem 1 s -> 0,1 s; wysokość tonu rośnie
let nextBeep = 0;

function beepInterval(remaining, total) {
	if (remaining > CLOSE_SECONDS) {
		const p = Math.min(1, Math.max(0, (total - remaining) / Math.max(total - CLOSE_SECONDS, 1)));
		return 3 - 2 * p;
	}
	return 0.1 + 0.9 * (remaining / CLOSE_SECONDS);
}

function updateBeeps(t) {
	const remaining = ARRIVAL_SECONDS - t;
	if (remaining <= 0 || t < nextBeep) return;
	const closeness = 1 - Math.min(1, remaining / ARRIVAL_SECONDS);
	tone(900 + 800 * closeness, 0, 0.06, { type: 'sine', volume: 0.12 });
	nextBeep = t + beepInterval(remaining, ARRIVAL_SECONDS);
}

const vibrate = (pattern) => navigator.vibrate?.(pattern); // iOS i desktop nie mają vibrate

function letTheFunBegin(){
	if (hasBegun) return;
	hasBegun = true;

	switchLamp('radar', 1);
	switchLamp('activity', 0.1);
	vibrate([100, 50, 100]);
	
	delay(() => { 
		switchLamp('activity', 1); 
		vibrate([100, 50, 100, 50, 100, 50, 1000, 50, 1000]);
		
		for(let i = 1; i <= 10; i++) {
			delay(() => {switchLamp('cookie', 0.1 * i); }, i);
			delay(() => {switchLamp('reindeer', 0.1 * i); }, i+12);
		}
		
		delay(() => { vibrate(ALERT_PATTERN); playPattern(ALERT_PATTERN, 440); }, 10);
		delay(() => { vibrate(ALERT_PATTERN); playPattern(ALERT_PATTERN, 660); }, 22);
		delay(() => {
			santaElement.classList.add('active');
			trackStart = performance.now();
			nextBeep = 0;
			window.requestAnimationFrame(updateSantaPosition);
		}, 24);

	}, 60);

	console.log('LET THE FUN BEGIN');
}


window.addEventListener('pointerdown', () => {
	beginTimeout = window.setTimeout(() => {
		letTheFunBegin();
	}, 10000)
});

window.addEventListener('pointerup', () => {
	startCompass(); // iOS pyta o zgodę dopiero po geście użytkownika
	if(beginTimeout) {
		window.clearTimeout(beginTimeout);
	}
});


// ---------- Nie wygaszaj ekranu (Screen Wake Lock API) ----------

let wakeLock = null;
let wakeLockPending = false;

async function keepScreenOn() {
	if (!('wakeLock' in navigator) || wakeLock || wakeLockPending || document.visibilityState !== 'visible') return;
	wakeLockPending = true;
	try {
		wakeLock = await navigator.wakeLock.request('screen');
		wakeLock.addEventListener('release', () => { wakeLock = null; });
	} catch (err) {
		wakeLock = null; // np. brak gestu użytkownika albo tryb oszczędzania baterii
		console.warn('Wake Lock:', err.name, err.message);
	} finally {
		wakeLockPending = false;
	}
}

keepScreenOn();
// Przeglądarka zwalnia blokadę po zminimalizowaniu karty/zablokowaniu telefonu – trzeba ją odnowić
document.addEventListener('visibilitychange', keepScreenOn);
// Część przeglądarek (np. Safari) przyznaje blokadę dopiero po geście użytkownika
window.addEventListener('pointerdown', keepScreenOn);
window.addEventListener('pointerup', keepScreenOn);
