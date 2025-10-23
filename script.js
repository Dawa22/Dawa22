// HydroQuest - Tracker d'hydratation gamifié
// État de l'application
const state = {
    currentAmount: 0,
    goalAmount: 2000,
    baseGoal: 2000,
    level: 1,
    xp: 0,
    totalPoints: 0,
    streak: 0,
    currentActivity: 'none',
    weather: null,
    unlockedBadges: [],
    history: [],
    remindersEnabled: false,
    reminderInterval: 60,
    nextReminderTime: null,
    lastDrinkTime: null
};

// Configuration des badges
const badges = {
    'first-drop': {
        name: 'Première Goutte',
        description: 'Boire votre premier verre',
        condition: (state) => state.currentAmount > 0,
        xp: 50
    },
    'half-day': {
        name: 'Mi-Journée',
        description: 'Atteindre 50% de l\'objectif',
        condition: (state) => state.currentAmount >= state.goalAmount * 0.5,
        xp: 100
    },
    'daily-hero': {
        name: 'Héros du Jour',
        description: 'Atteindre 100% de l\'objectif',
        condition: (state) => state.currentAmount >= state.goalAmount,
        xp: 200
    },
    'week-warrior': {
        name: 'Guerrier de la Semaine',
        description: '7 jours consécutifs',
        condition: (state) => state.streak >= 7,
        xp: 500
    },
    'hydration-master': {
        name: 'Maître de l\'Hydratation',
        description: '30 jours consécutifs',
        condition: (state) => state.streak >= 30,
        xp: 2000
    },
    'weather-warrior': {
        name: 'Guerrier Météo',
        description: 'S\'adapter à toutes les météos',
        condition: (state) => state.weather && state.weather.adapted,
        xp: 150
    }
};

// Configuration des niveaux
const levels = {
    getLevel: (xp) => {
        return Math.floor(Math.sqrt(xp / 100)) + 1;
    },
    getXPForNextLevel: (level) => {
        return level * level * 100;
    }
};

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    initEventListeners();
    updateUI();
    updateDate();
    fetchWeather();
    checkDailyReset();

    // Mettre à jour la date toutes les minutes
    setInterval(updateDate, 60000);

    // Vérifier le reset quotidien toutes les heures
    setInterval(checkDailyReset, 3600000);
});

// Gestionnaires d'événements
function initEventListeners() {
    // Boutons d'ajout rapide
    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const amount = parseInt(btn.dataset.amount);
            addWater(amount);
        });
    });

    // Ajout personnalisé
    document.getElementById('addCustomBtn').addEventListener('click', () => {
        const input = document.getElementById('customAmount');
        const amount = parseInt(input.value);
        if (amount > 0 && amount <= 2000) {
            addWater(amount);
            input.value = '';
        } else {
            showToast('Veuillez entrer une valeur entre 1 et 2000 ml', 'warning');
        }
    });

    // Activité physique
    document.querySelectorAll('.activity-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.activity-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const intensity = btn.dataset.intensity;
            setActivity(intensity);
        });
    });

    // Rappels
    document.getElementById('reminderSwitch').addEventListener('change', (e) => {
        state.remindersEnabled = e.target.checked;
        document.getElementById('reminderSettings').style.display =
            e.target.checked ? 'block' : 'none';
        if (e.target.checked) {
            scheduleNextReminder();
        } else {
            cancelReminders();
        }
        saveState();
    });

    document.getElementById('reminderInterval').addEventListener('change', (e) => {
        state.reminderInterval = parseInt(e.target.value);
        if (state.remindersEnabled) {
            scheduleNextReminder();
        }
        saveState();
    });

    // Onglets historique
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const tab = btn.dataset.tab;
            updateHistoryChart(tab);
        });
    });

    // Reset
    document.getElementById('resetDayBtn').addEventListener('click', () => {
        if (confirm('Voulez-vous vraiment réinitialiser la journée ?')) {
            resetDay();
        }
    });

    // Demander la permission pour les notifications
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Ajouter de l'eau
function addWater(amount) {
    const previousAmount = state.currentAmount;
    state.currentAmount = Math.min(state.currentAmount + amount, state.goalAmount * 1.5);
    state.lastDrinkTime = Date.now();

    // Ajouter des points
    const points = Math.floor(amount / 10);
    addXP(points);

    // Vérifier les badges
    checkBadges();

    // Mettre à jour l'UI
    updateUI();
    saveState();

    // Animation et notification
    animateWaterAdd();
    showToast(`+${amount}ml ajouté ! (+${points} XP)`, 'success');

    // Célébration si objectif atteint
    if (previousAmount < state.goalAmount && state.currentAmount >= state.goalAmount) {
        celebrate();
    }
}

// Système de gamification
function addXP(amount) {
    state.xp += amount;
    state.totalPoints += amount;

    const newLevel = levels.getLevel(state.xp);
    if (newLevel > state.level) {
        levelUp(newLevel);
    }
}

function levelUp(newLevel) {
    state.level = newLevel;
    showToast(`Niveau ${newLevel} atteint ! Félicitations !`, 'success');
    celebrate();
}

function checkBadges() {
    Object.keys(badges).forEach(badgeId => {
        if (!state.unlockedBadges.includes(badgeId)) {
            if (badges[badgeId].condition(state)) {
                unlockBadge(badgeId);
            }
        }
    });
}

function unlockBadge(badgeId) {
    state.unlockedBadges.push(badgeId);
    const badge = badges[badgeId];
    addXP(badge.xp);

    // Animer le badge
    const badgeEl = document.querySelector(`[data-badge="${badgeId}"]`);
    if (badgeEl) {
        badgeEl.classList.remove('locked');
        badgeEl.classList.add('unlocked');
    }

    showToast(`Badge débloqué : ${badge.name} (+${badge.xp} XP) !`, 'success');
    celebrate();
}

// Activité physique
function setActivity(intensity) {
    state.currentActivity = intensity;

    // Ajuster l'objectif en fonction de l'activité
    const multipliers = {
        'none': 1,
        'low': 1.2,
        'medium': 1.5,
        'high': 2
    };

    const weatherMultiplier = getWeatherMultiplier();
    state.goalAmount = Math.round(state.baseGoal * multipliers[intensity] * weatherMultiplier);

    updateUI();
    saveState();

    const activityNames = {
        'none': 'Aucune',
        'low': 'Légère',
        'medium': 'Modérée',
        'high': 'Intense'
    };

    showToast(`Activité définie : ${activityNames[intensity]}`, 'info');
}

// Météo
async function fetchWeather() {
    try {
        // Utiliser l'API de géolocalisation du navigateur
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;

                // Utiliser Open-Meteo (API gratuite sans clé)
                const response = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
                );

                if (response.ok) {
                    const data = await response.json();
                    processWeatherData(data);
                }
            }, (error) => {
                // Si la géolocalisation échoue, utiliser une position par défaut (Paris)
                fetchWeatherForLocation(48.8566, 2.3522);
            });
        } else {
            // Position par défaut (Paris)
            fetchWeatherForLocation(48.8566, 2.3522);
        }
    } catch (error) {
        console.error('Erreur météo:', error);
        setDefaultWeather();
    }
}

async function fetchWeatherForLocation(lat, lon) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
        );

        if (response.ok) {
            const data = await response.json();
            processWeatherData(data);
        } else {
            setDefaultWeather();
        }
    } catch (error) {
        console.error('Erreur météo:', error);
        setDefaultWeather();
    }
}

function processWeatherData(data) {
    const temp = Math.round(data.current_weather.temperature);
    const weatherCode = data.current_weather.weathercode;

    state.weather = {
        temp: temp,
        code: weatherCode,
        adapted: true
    };

    updateWeatherUI(temp, weatherCode);
    adjustGoalForWeather();
}

function setDefaultWeather() {
    state.weather = {
        temp: 20,
        code: 0,
        adapted: false
    };
    updateWeatherUI(20, 0);
}

function updateWeatherUI(temp, code) {
    const weatherIcons = {
        0: 'fa-sun',           // Clair
        1: 'fa-cloud-sun',     // Principalement clair
        2: 'fa-cloud',         // Partiellement nuageux
        3: 'fa-cloud',         // Couvert
        45: 'fa-smog',         // Brouillard
        48: 'fa-smog',         // Brouillard givrant
        51: 'fa-cloud-rain',   // Bruine légère
        61: 'fa-cloud-rain',   // Pluie légère
        71: 'fa-snowflake',    // Neige légère
        95: 'fa-cloud-bolt'    // Orage
    };

    const weatherDescriptions = {
        0: 'Ciel dégagé',
        1: 'Principalement dégagé',
        2: 'Partiellement nuageux',
        3: 'Couvert',
        45: 'Brouillard',
        48: 'Brouillard givrant',
        51: 'Bruine légère',
        61: 'Pluie légère',
        71: 'Neige légère',
        95: 'Orage'
    };

    const icon = weatherIcons[code] || 'fa-cloud';
    const desc = weatherDescriptions[code] || 'Temps variable';

    document.getElementById('weatherIcon').className = `fas ${icon}`;
    document.getElementById('weatherTemp').textContent = `${temp}°C`;
    document.getElementById('weatherDesc').textContent = desc;

    updateWeatherAdvice(temp, code);
}

function updateWeatherAdvice(temp, code) {
    let advice = '';

    if (temp > 25) {
        advice = 'Températures élevées - Hydratez-vous davantage !';
    } else if (temp > 20) {
        advice = 'Temps agréable - Maintenez une bonne hydratation';
    } else if (temp < 10) {
        advice = 'Temps frais - N\'oubliez pas de boire régulièrement';
    } else {
        advice = 'Conditions normales - Suivez vos objectifs';
    }

    if (code >= 51) {
        advice += ' ☔ Pluie prévue';
    }

    document.getElementById('weatherAdvice').textContent = advice;
}

function getWeatherMultiplier() {
    if (!state.weather) return 1;

    const temp = state.weather.temp;
    if (temp > 30) return 1.4;
    if (temp > 25) return 1.3;
    if (temp > 20) return 1.1;
    if (temp < 10) return 1.05;
    return 1;
}

function adjustGoalForWeather() {
    const activityMultipliers = {
        'none': 1,
        'low': 1.2,
        'medium': 1.5,
        'high': 2
    };

    const weatherMultiplier = getWeatherMultiplier();
    state.goalAmount = Math.round(
        state.baseGoal *
        activityMultipliers[state.currentActivity] *
        weatherMultiplier
    );

    updateUI();
    saveState();
}

// Rappels intelligents
function scheduleNextReminder() {
    cancelReminders();

    if (!state.remindersEnabled) return;

    let interval = state.reminderInterval * 60 * 1000; // Convertir en millisecondes

    // Ajuster selon la météo
    if (document.getElementById('weatherBasedReminders').checked && state.weather) {
        if (state.weather.temp > 25) {
            interval *= 0.75; // Rappels plus fréquents quand il fait chaud
        }
    }

    // Ajuster selon l'activité
    if (document.getElementById('activityBasedReminders').checked) {
        const activityMultipliers = {
            'none': 1,
            'low': 0.9,
            'medium': 0.75,
            'high': 0.6
        };
        interval *= activityMultipliers[state.currentActivity];
    }

    state.nextReminderTime = Date.now() + interval;

    setTimeout(() => {
        sendReminder();
        scheduleNextReminder();
    }, interval);

    updateReminderTime();
}

function cancelReminders() {
    state.nextReminderTime = null;
    updateReminderTime();
}

function sendReminder() {
    // Notification navigateur
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('HydroQuest - Rappel d\'hydratation', {
            body: 'Il est temps de boire de l\'eau !',
            icon: '💧',
            badge: '💧'
        });
    }

    // Toast visuel
    showToast('Il est temps de boire de l\'eau !', 'info');
}

function updateReminderTime() {
    const timeEl = document.getElementById('nextReminderTime');
    if (!state.nextReminderTime) {
        timeEl.textContent = '--';
        return;
    }

    const diff = state.nextReminderTime - Date.now();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) {
        timeEl.textContent = 'moins d\'une minute';
    } else if (minutes === 1) {
        timeEl.textContent = '1 minute';
    } else {
        timeEl.textContent = `${minutes} minutes`;
    }

    // Mettre à jour toutes les minutes
    setTimeout(updateReminderTime, 60000);
}

// Interface utilisateur
function updateUI() {
    // Montant actuel
    document.getElementById('currentAmount').textContent = state.currentAmount;
    document.getElementById('goalAmount').textContent = state.goalAmount;

    // Pourcentage
    const percent = Math.min(Math.round((state.currentAmount / state.goalAmount) * 100), 100);
    document.getElementById('progressPercent').textContent = percent;

    // Niveau d'eau dans la bouteille
    const waterLevel = Math.min((state.currentAmount / state.goalAmount) * 100, 100);
    document.getElementById('waterLevel').style.height = `${waterLevel}%`;

    // Niveau et XP
    document.getElementById('userLevel').textContent = state.level;
    document.getElementById('currentLevel').textContent = state.level;
    document.getElementById('totalPoints').textContent = state.totalPoints;

    const xpForNext = levels.getXPForNextLevel(state.level);
    const xpInLevel = state.xp - levels.getXPForNextLevel(state.level - 1);
    const xpNeeded = xpForNext - levels.getXPForNextLevel(state.level - 1);

    document.getElementById('currentXP').textContent = xpInLevel;
    document.getElementById('xpToNext').textContent = xpNeeded;

    const xpPercent = (xpInLevel / xpNeeded) * 100;
    document.getElementById('xpProgress').style.width = `${xpPercent}%`;

    // Streak
    document.getElementById('streak').textContent = state.streak;

    // Activité
    const activityNames = {
        'none': 'Aucune',
        'low': 'Légère',
        'medium': 'Modérée',
        'high': 'Intense'
    };
    document.getElementById('currentActivity').textContent = activityNames[state.currentActivity];
    document.getElementById('adjustedGoal').textContent = `${state.goalAmount}ml`;

    // Badges
    state.unlockedBadges.forEach(badgeId => {
        const badgeEl = document.querySelector(`[data-badge="${badgeId}"]`);
        if (badgeEl) {
            badgeEl.classList.remove('locked');
            badgeEl.classList.add('unlocked');
        }
    });

    // Historique
    updateHistoryChart('today');
}

function updateDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent =
        now.toLocaleDateString('fr-FR', options);
}

function updateHistoryChart(period) {
    const chartContainer = document.getElementById('historyChart');
    chartContainer.innerHTML = '';

    // Simuler des données d'historique
    let data = [];
    let labels = [];

    if (period === 'today') {
        // Données par heure (8h à maintenant)
        const currentHour = new Date().getHours();
        const startHour = 8;

        for (let i = startHour; i <= currentHour; i++) {
            labels.push(`${i}h`);
            // Simuler une progression tout au long de la journée
            if (i <= currentHour) {
                data.push(Math.min(state.currentAmount * (i - startHour + 1) / (currentHour - startHour + 1), state.goalAmount));
            } else {
                data.push(0);
            }
        }
    } else if (period === 'week') {
        // Derniers 7 jours
        const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
        const today = new Date().getDay();

        for (let i = 0; i < 7; i++) {
            const dayIndex = (today - 6 + i + 7) % 7;
            labels.push(days[dayIndex]);
            // Simuler des données aléatoires
            data.push(Math.random() * state.goalAmount);
        }
        // Le dernier jour est aujourd'hui
        data[6] = state.currentAmount;
    } else {
        // Dernier mois (4 semaines)
        for (let i = 1; i <= 4; i++) {
            labels.push(`S${i}`);
            data.push(Math.random() * state.goalAmount);
        }
        data[3] = state.currentAmount;
    }

    // Créer les barres
    const maxValue = Math.max(...data, state.goalAmount);
    data.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        const height = (value / maxValue) * 150; // 150px max height
        bar.style.height = `${height}px`;

        const label = document.createElement('div');
        label.className = 'chart-bar-label';
        label.textContent = labels[index];

        const valueLabel = document.createElement('div');
        valueLabel.className = 'chart-bar-value';
        valueLabel.textContent = `${Math.round(value)}ml`;

        bar.appendChild(label);
        bar.appendChild(valueLabel);
        chartContainer.appendChild(bar);
    });

    // Mettre à jour les statistiques
    const avg = Math.round(data.reduce((a, b) => a + b, 0) / data.length);
    const goalsReached = data.filter(v => v >= state.goalAmount).length;
    const successRate = Math.round((goalsReached / data.length) * 100);

    document.getElementById('avgDaily').textContent = `${avg} ml`;
    document.getElementById('goalsReached').textContent = `${goalsReached} jours`;
    document.getElementById('successRate').textContent = `${successRate}%`;
}

// Animations
function animateWaterAdd() {
    const waterLevel = document.getElementById('waterLevel');
    waterLevel.style.animation = 'none';
    setTimeout(() => {
        waterLevel.style.animation = 'wave 2s ease-in-out infinite';
    }, 10);
}

function celebrate() {
    // Confetti
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confetti = [];
    const colors = ['#00b4d8', '#0077b6', '#48cae4', '#06d6a0', '#ffd166'];

    for (let i = 0; i < 100; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            r: Math.random() * 6 + 4,
            d: Math.random() * 10 + 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            tilt: Math.random() * 10 - 10,
            tiltAngleIncremental: Math.random() * 0.07 + 0.05,
            tiltAngle: 0
        });
    }

    function drawConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confetti.forEach((c, index) => {
            ctx.beginPath();
            ctx.lineWidth = c.r / 2;
            ctx.strokeStyle = c.color;
            ctx.moveTo(c.x + c.tilt + c.r, c.y);
            ctx.lineTo(c.x + c.tilt, c.y + c.tilt + c.r);
            ctx.stroke();

            c.tiltAngle += c.tiltAngleIncremental;
            c.y += (Math.cos(c.d) + 3 + c.r / 2) / 2;
            c.tilt = Math.sin(c.tiltAngle - c.r / 4) * 15;

            if (c.y > canvas.height) {
                confetti.splice(index, 1);
            }
        });

        if (confetti.length > 0) {
            requestAnimationFrame(drawConfetti);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    drawConfetti();
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    const colors = {
        success: '#06d6a0',
        info: '#00b4d8',
        warning: '#ffd166'
    };

    toast.style.background = colors[type] || colors.success;
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Gestion des données
function saveState() {
    const saveData = {
        ...state,
        lastSave: Date.now(),
        date: new Date().toDateString()
    };
    localStorage.setItem('hydroquest-state', JSON.stringify(saveData));
}

function loadState() {
    const saved = localStorage.getItem('hydroquest-state');
    if (saved) {
        const data = JSON.parse(saved);

        // Vérifier si c'est un nouveau jour
        if (data.date !== new Date().toDateString()) {
            // Sauvegarder l'historique
            if (data.currentAmount >= data.goalAmount) {
                state.streak = (data.streak || 0) + 1;
            } else {
                state.streak = 0;
            }

            // Réinitialiser pour le nouveau jour
            state.currentAmount = 0;
            state.lastDrinkTime = null;
        } else {
            // Charger les données du jour
            Object.assign(state, data);
        }
    }
}

function checkDailyReset() {
    const saved = localStorage.getItem('hydroquest-state');
    if (saved) {
        const data = JSON.parse(saved);
        if (data.date !== new Date().toDateString()) {
            loadState();
            updateUI();
            saveState();
        }
    }
}

function resetDay() {
    state.currentAmount = 0;
    state.lastDrinkTime = null;
    updateUI();
    saveState();
    showToast('Journée réinitialisée', 'info');
}

// Détecter la fermeture de la page pour sauvegarder
window.addEventListener('beforeunload', () => {
    saveState();
});
