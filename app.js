// ═══════════════════════════════════════════════════════════
// NOUSHEEN'S LIFE TRACKER - COMPLETE FIXED VERSION
// All bugs fixed + All Ramadan features + Notifications working
// ═══════════════════════════════════════════════════════════

// Complete list of all 114 Surahs
const QURAN_SURAHS = [
    "1. Al-Fatihah", "2. Al-Baqarah", "3. Ali 'Imran", "4. An-Nisa", "5. Al-Ma'idah",
    "6. Al-An'am", "7. Al-A'raf", "8. Al-Anfal", "9. At-Tawbah", "10. Yunus",
    "11. Hud", "12. Yusuf", "13. Ar-Ra'd", "14. Ibrahim", "15. Al-Hijr",
    "16. An-Nahl", "17. Al-Isra", "18. Al-Kahf", "19. Maryam", "20. Ta-Ha",
    "21. Al-Anbya", "22. Al-Hajj", "23. Al-Mu'minun", "24. An-Nur", "25. Al-Furqan",
    "26. Ash-Shu'ara", "27. An-Naml", "28. Al-Qasas", "29. Al-'Ankabut", "30. Ar-Rum",
    "31. Luqman", "32. As-Sajdah", "33. Al-Ahzab", "34. Saba", "35. Fatir",
    "36. Ya-Sin", "37. As-Saffat", "38. Sad", "39. Az-Zumar", "40. Ghafir",
    "41. Fussilat", "42. Ash-Shuraa", "43. Az-Zukhruf", "44. Ad-Dukhan", "45. Al-Jathiyah",
    "46. Al-Ahqaf", "47. Muhammad", "48. Al-Fath", "49. Al-Hujurat", "50. Qaf",
    "51. Adh-Dhariyat", "52. At-Tur", "53. An-Najm", "54. Al-Qamar", "55. Ar-Rahman",
    "56. Al-Waqi'ah", "57. Al-Hadid", "58. Al-Mujadila", "59. Al-Hashr", "60. Al-Mumtahanah",
    "61. As-Saf", "62. Al-Jumu'ah", "63. Al-Munafiqun", "64. At-Taghabun", "65. At-Talaq",
    "66. At-Tahrim", "67. Al-Mulk", "68. Al-Qalam", "69. Al-Haqqah", "70. Al-Ma'arij",
    "71. Nuh", "72. Al-Jinn", "73. Al-Muzzammil", "74. Al-Muddaththir", "75. Al-Qiyamah",
    "76. Al-Insan", "77. Al-Mursalat", "78. An-Naba", "79. An-Nazi'at", "80. 'Abasa",
    "81. At-Takwir", "82. Al-Infitar", "83. Al-Mutaffifin", "84. Al-Inshiqaq", "85. Al-Buruj",
    "86. At-Tariq", "87. Al-A'la", "88. Al-Ghashiyah", "89. Al-Fajr", "90. Al-Balad",
    "91. Ash-Shams", "92. Al-Layl", "93. Ad-Duhaa", "94. Ash-Sharh", "95. At-Tin",
    "96. Al-'Alaq", "97. Al-Qadr", "98. Al-Bayyinah", "99. Az-Zalzalah", "100. Al-'Adiyat",
    "101. Al-Qari'ah", "102. At-Takathur", "103. Al-'Asr", "104. Al-Humazah", "105. Al-Fil",
    "106. Quraysh", "107. Al-Ma'un", "108. Al-Kawthar", "109. Al-Kafirun", "110. An-Nasr",
    "111. Al-Masad", "112. Al-Ikhlas", "113. Al-Falaq", "114. An-Nas"
];

// Prayer times (you can customize these)
const PRAYER_TIMES = {
    fajr: "05:30",
    dhuhr: "12:30",
    asr: "15:45",
    maghrib: "18:15",
    isha: "19:45",
    tahajjud: "04:00",
    taraweeh: "21:00"
};

// Global state
let appData = {
    personal: { education: [], visa: [], license: [] },
    health: { habits: {}, notes: [] },
    religious: { 
        prayers: {}, 
        quran: [], 
        ramadan: {},
        ramadanActivities: {},
        goodDeeds: [],
        badDeeds: [],
        meals: []
    },
    professional: { school: [], video: [], lessons: [], reminders: [] }
};

let currentModal = null;
let currentEditItem = null;
let notificationSound = null;

// ═══════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Loading Life Tracker...');
    loadData();
    renderAll();
    checkDailyReset();
    setupPrayerNotifications();
    setInterval(checkReminders, 60000);
    setInterval(checkPrayerTimes, 60000);
    
    // Create notification sound
    createNotificationSound();
    
    console.log('✅ App loaded!');
});

function createNotificationSound() {
    // Create audio context for notification beep
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioContext();
        
        notificationSound = () => {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.5);
        };
    } catch(e) {
        console.log('Audio not supported');
        notificationSound = () => {};
    }
}

// ═══════════════════════════════════════════════════════════
// TAB SWITCHING (FIX: Prevent page refresh on scroll)
// ═══════════════════════════════════════════════════════════

function switchTab(tabName) {
    // Prevent default behavior
    event.preventDefault();
    event.stopPropagation();
    
    document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    // Find and activate the correct tab
    const buttons = document.querySelectorAll('.tab-button');
    buttons.forEach(btn => {
        if (btn.getAttribute('onclick').includes(tabName)) {
            btn.classList.add('active');
        }
    });
    
    const content = document.getElementById(tabName);
    if (content) {
        content.classList.add('active');
        // Scroll to top of content area
        content.scrollTop = 0;
    }
}

// ═══════════════════════════════════════════════════════════
// MODAL MANAGEMENT
// ═══════════════════════════════════════════════════════════

function openModal(type, editItem = null) {
    currentModal = type;
    currentEditItem = editItem;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeNow = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    
    const templates = {
        education: `
            <input type="text" id="input-title" placeholder="Title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('education')">${editItem ? 'Update' : 'Add'}</button>
        `,
        visa: `
            <input type="text" id="input-title" placeholder="Title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('visa')">${editItem ? 'Update' : 'Add'}</button>
        `,
        license: `
            <input type="text" id="input-title" placeholder="Title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('license')">${editItem ? 'Update' : 'Add'}</button>
        `,
        healthNote: `
            <textarea id="input-note" placeholder="Health note..." rows="4" required></textarea>
            <input type="date" id="input-date" value="${today}">
            <button class="btn-primary" onclick="submitModal('healthNote')">Add</button>
        `,
        quran: `
            <label>Select Surah:</label>
            <select id="input-surah" required>
                <option value="">Choose Surah...</option>
                ${QURAN_SURAHS.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
            <label>Status:</label>
            <select id="input-status">
                <option value="memorizing">Currently Memorizing</option>
                <option value="memorized">Memorized</option>
                <option value="revising">Revising</option>
            </select>
            <textarea id="input-notes" placeholder="Notes, progress..." rows="3"></textarea>
            <button class="btn-primary" onclick="submitModal('quran')">Add</button>
        `,
        mealPrep: `
            <input type="text" id="input-meal" placeholder="Meal name (e.g., Biryani for Iftar)" required>
            <textarea id="input-ingredients" placeholder="Ingredients needed..." rows="2"></textarea>
            <input type="date" id="input-date" value="${today}">
            <label>Meal time:</label>
            <select id="input-mealtime">
                <option value="suhoor">Suhoor</option>
                <option value="iftar">Iftar</option>
                <option value="prep">Meal Prep</option>
            </select>
            <button class="btn-primary" onclick="submitModal('mealPrep')">Add</button>
        `,
        goodDeed: `
            <textarea id="input-deed" placeholder="What good deed did you do?" rows="3" required></textarea>
            <input type="time" id="input-time" value="${timeNow}">
            <button class="btn-primary" onclick="submitModal('goodDeed')">Add</button>
        `,
        badDeed: `
            <textarea id="input-deed" placeholder="What happened? (to avoid next time)" rows="3" required></textarea>
            <textarea id="input-lesson" placeholder="Lesson learned / How to improve..." rows="2"></textarea>
            <button class="btn-primary" onclick="submitModal('badDeed')">Add</button>
        `,
        school: `
            <input type="text" id="input-title" placeholder="Task title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('school')">${editItem ? 'Update' : 'Add'}</button>
        `,
        video: `
            <input type="text" id="input-title" placeholder="Video title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Description..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('video')">${editItem ? 'Update' : 'Add'}</button>
        `,
        lesson: `
            <select id="input-day" required>
                <option value="">Select Day...</option>
                <option value="MON">Monday</option>
                <option value="TUE">Tuesday</option>
                <option value="WED">Wednesday</option>
                <option value="THU">Thursday</option>
                <option value="FRI">Friday</option>
            </select>
            <input type="text" id="input-title" placeholder="Lesson title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Lesson plan..." rows="4">${editItem?.details || ''}</textarea>
            <input type="date" id="input-date" value="${editItem?.date || today}">
            <button class="btn-primary" onclick="submitModal('lesson')">${editItem ? 'Update' : 'Add'}</button>
        `,
        reminder: `
            <input type="text" id="input-title" placeholder="Reminder title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="2">${editItem?.details || ''}</textarea>
            <input type="datetime-local" id="input-datetime" value="${editItem?.datetime || ''}" required>
            <select id="input-repeat">
                <option value="once">Once</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
            </select>
            <button class="btn-primary" onclick="submitModal('reminder')">${editItem ? 'Update' : 'Add'}</button>
        `
    };
    
    title.textContent = editItem ? 'Edit Item' : 'Add Item';
    body.innerHTML = templates[type] || '<p>Unknown form type</p>';
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
    currentModal = null;
    currentEditItem = null;
}

function submitModal(type) {
    const getVal = (id) => document.getElementById(id)?.value.trim() || '';
    
    let item = currentEditItem || { id: Date.now(), completed: false, createdAt: new Date().toISOString() };
    
    switch(type) {
        case 'education':
        case 'visa':
        case 'license':
            item.title = getVal('input-title');
            item.details = getVal('input-details');
            item.deadline = getVal('input-deadline');
            if (!item.title) return alert('Please enter a title');
            if (!currentEditItem) appData.personal[type].push(item);
            break;
            
        case 'healthNote':
            item.note = getVal('input-note');
            item.date = getVal('input-date');
            if (!item.note) return alert('Please enter a note');
            if (!currentEditItem) appData.health.notes.push(item);
            break;
            
        case 'quran':
            item.surah = getVal('input-surah');
            item.status = getVal('input-status');
            item.notes = getVal('input-notes');
            if (!item.surah) return alert('Please select a surah');
            if (!currentEditItem) appData.religious.quran.push(item);
            break;
            
        case 'mealPrep':
            item.meal = getVal('input-meal');
            item.ingredients = getVal('input-ingredients');
            item.date = getVal('input-date');
            item.mealtime = getVal('input-mealtime');
            if (!item.meal) return alert('Please enter meal name');
            if (!currentEditItem) appData.religious.meals.push(item);
            break;
            
        case 'goodDeed':
            const today = new Date().toDateString();
            if (!appData.religious.goodDeeds) appData.religious.goodDeeds = [];
            appData.religious.goodDeeds.push({
                id: Date.now(),
                deed: getVal('input-deed'),
                time: getVal('input-time'),
                date: today
            });
            break;
            
        case 'badDeed':
            const todayBad = new Date().toDateString();
            if (!appData.religious.badDeeds) appData.religious.badDeeds = [];
            appData.religious.badDeeds.push({
                id: Date.now(),
                deed: getVal('input-deed'),
                lesson: getVal('input-lesson'),
                date: todayBad
            });
            break;
            
        case 'school':
        case 'video':
        case 'lesson':
        case 'reminder':
            item.title = getVal('input-title');
            item.details = getVal('input-details');
            item.deadline = getVal('input-deadline');
            item.date = getVal('input-date');
            item.day = getVal('input-day');
            item.datetime = getVal('input-datetime');
            item.repeat = getVal('input-repeat');
            item.active = true;
            
            if (!item.title && type !== 'reminder') return alert('Please enter a title');
            if (type === 'reminder' && (!item.title || !item.datetime)) return alert('Please fill all fields');
            
            if (!currentEditItem) {
                appData.professional[type].push(item);
                if (type === 'reminder') scheduleNotification(item);
            }
            break;
    }
    
    saveData();
    renderAll();
    closeModal();
}

// ═══════════════════════════════════════════════════════════
// RENDER FUNCTIONS
// ═══════════════════════════════════════════════════════════

function renderAll() {
    renderList('education-list', appData.personal.education, 'education', 'personal');
    renderList('visa-list', appData.personal.visa, 'visa', 'personal');
    renderList('license-list', appData.personal.license, 'license', 'personal');
    renderList('school-list', appData.professional.school, 'school', 'professional');
    renderList('video-list', appData.professional.video, 'video', 'professional');
    renderList('lesson-list', appData.professional.lessons, 'lesson', 'professional');
    renderList('reminders-list', appData.professional.reminders, 'reminder', 'professional');
    renderHealthNotes();
    renderQuranList();
    renderMealsList();
    loadHabits();
    loadPrayers();
    loadRamadan();
}

function renderList(containerId, items, type, category) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!items || items.length === 0) {
        container.innerHTML = '<p class="empty-state">No items yet.</p>';
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="item ${item.completed ? 'completed' : ''}">
            <input type="checkbox" class="item-checkbox" 
                   ${item.completed ? 'checked' : ''} 
                   onchange="toggleComplete('${type}', '${category}', ${item.id})">
            <div class="item-content">
                <div class="item-title">${item.title || ''}</div>
                ${item.details ? `<div class="item-details">${item.details}</div>` : ''}
                ${item.deadline ? `<div class="item-details">📅 ${item.deadline}</div>` : ''}
                ${item.datetime ? `<div class="item-details">⏰ ${new Date(item.datetime).toLocaleString()}</div>` : ''}
                ${item.day ? `<div class="item-details">📅 ${item.day}</div>` : ''}
            </div>
            <button class="btn-delete" onclick="deleteItem('${type}', '${category}', ${item.id})">🗑️</button>
        </div>
    `).join('');
}

function renderHealthNotes() {
    const container = document.getElementById('health-notes-list');
    if (!container) return;
    
    const notes = appData.health.notes || [];
    if (notes.length === 0) {
        container.innerHTML = '<p class="empty-state">No notes yet.</p>';
        return;
    }
    
    container.innerHTML = notes.map(n => `
        <div class="item">
            <div class="item-content">
                <div class="item-title">${n.date || ''}</div>
                <div class="item-details">${n.note}</div>
            </div>
            <button class="btn-delete" onclick="deleteHealthNote(${n.id})">🗑️</button>
        </div>
    `).join('');
}

function renderQuranList() {
    const container = document.getElementById('quran-list');
    if (!container) return;
    
    const surahs = appData.religious.quran || [];
    if (surahs.length === 0) {
        container.innerHTML = '<p class="empty-state">No surahs tracked yet. Add one above!</p>';
        return;
    }
    
    container.innerHTML = surahs.map(s => `
        <div class="item">
            <div class="item-content">
                <div class="item-title">📖 ${s.surah}</div>
                <div class="item-details">Status: ${s.status || 'memorizing'}</div>
                ${s.notes ? `<div class="item-details">${s.notes}</div>` : ''}
            </div>
            <button class="btn-delete" onclick="deleteQuran(${s.id})">🗑️</button>
        </div>
    `).join('');
}

function renderMealsList() {
    const container = document.getElementById('ramadan-meals-list');
    if (!container) return;
    
    const meals = appData.religious.meals || [];
    if (meals.length === 0) {
        container.innerHTML = '<p class="empty-state">No meals planned yet.</p>';
        return;
    }
    
    container.innerHTML = meals.map(m => `
        <div class="item">
            <div class="item-content">
                <div class="item-title">🍽️ ${m.meal} (${m.mealtime})</div>
                ${m.ingredients ? `<div class="item-details">Ingredients: ${m.ingredients}</div>` : ''}
                <div class="item-details">📅 ${m.date}</div>
            </div>
            <button class="btn-delete" onclick="deleteMeal(${m.id})">🗑️</button>
        </div>
    `).join('');
}

// ═══════════════════════════════════════════════════════════
// ACTIONS (FIX: Delete not working in professional tab)
// ═══════════════════════════════════════════════════════════

function toggleComplete(type, category, id) {
    const items = appData[category][type];
    const item = items.find(i => i.id === id);
    if (item) {
        item.completed = !item.completed;
        saveData();
        renderAll();
    }
}

function deleteItem(type, category, id) {
    if (!confirm('Delete this item?')) return;
    
    // FIX: Make sure we're accessing the right category
    appData[category][type] = appData[category][type].filter(i => i.id !== id);
    
    saveData();
    renderAll();
}

function deleteHealthNote(id) {
    if (!confirm('Delete this note?')) return;
    appData.health.notes = appData.health.notes.filter(n => n.id !== id);
    saveData();
    renderHealthNotes();
}

function deleteQuran(id) {
    if (!confirm('Delete this surah?')) return;
    appData.religious.quran = appData.religious.quran.filter(s => s.id !== id);
    saveData();
    renderQuranList();
}

function deleteMeal(id) {
    if (!confirm('Delete this meal?')) return;
    appData.religious.meals = appData.religious.meals.filter(m => m.id !== id);
    saveData();
    renderMealsList();
}

// ═══════════════════════════════════════════════════════════
// HABITS & PRAYERS
// ═══════════════════════════════════════════════════════════

function saveHabit(type) {
    const today = new Date().toDateString();
    if (!appData.health.habits[today]) appData.health.habits[today] = {};
    const checked = document.getElementById(`habit-${type}`).checked;
    appData.health.habits[today][type] = checked;
    
    // Update UI
    const item = document.getElementById(`habit-${type}-item`);
    if (item) {
        if (checked) item.classList.add('completed');
        else item.classList.remove('completed');
    }
    
    saveData();
}

function loadHabits() {
    const today = new Date().toDateString();
    const habits = appData.health.habits[today] || {};
    ['wakeup', 'water', 'veg'].forEach(h => {
        const el = document.getElementById(`habit-${h}`);
        const item = document.getElementById(`habit-${h}-item`);
        if (el) {
            el.checked = habits[h] || false;
            if (item && habits[h]) item.classList.add('completed');
        }
    });
}

function savePrayer(type) {
    const today = new Date().toDateString();
    if (!appData.religious.prayers[today]) appData.religious.prayers[today] = {};
    const checked = document.getElementById(`check-${type}`).checked;
    appData.religious.prayers[today][type] = checked;
    
    const box = document.getElementById(`prayer-${type}`);
    if (box) {
        if (checked) box.classList.add('prayed');
        else box.classList.remove('prayed');
    }
    saveData();
}

function loadPrayers() {
    const today = new Date().toDateString();
    const prayers = appDataa.religious.prayers[today] || {};
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'taraweeh'].forEach(p => {
        const el = document.getElementById(`check-${p}`);
        const box = document.getElementById(`prayer-${p}`);
        if (el) {
            el.checked = prayers[p] || false;
            if (box && prayers[p]) box.classList.add('prayed');
        }
    });
}

function saveRamadan(type) {
    const today = new Date().toDateString();
    if (!appData.religious.ramadan[today]) appData.religious.ramadan[today] = {};
    appData.religious.ramadan[today][type] = document.getElementById(`ramadan-${type}`).checked;
    saveData();
}

function loadRamadan() {
    const today = new Date().toDateString();
    const ramadan = appData.religious.ramadan[today] || {};
    ['fasting', 'suhoor', 'iftar'].forEach(r => {
        const el = document.getElementById(`ramadan-${r}`);
        if (el) el.checked = ramadan[r] || false;
    });
}

function checkDailyReset() {
    // Data resets automatically by using today's date as key
}

// ═══════════════════════════════════════════════════════════
// NOTIFICATIONS WITH SOUND
// ═══════════════════════════════════════════════════════════

function enableNotifications() {
    if (!('Notification' in window)) {
        alert('❌ Your browser does not support notifications. Please use Chrome, Firefox, or Edge.');
        return;
    }
    
    if (Notification.permission === 'granted') {
        playNotificationSound();
        new Notification('✅ Notifications Already Enabled!', {
            body: 'Test notification - you will receive prayer reminders',
            requireInteraction: false
        });
        return;
    }
    
    Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
            playNotificationSound();
            new Notification('🎉 Notifications Enabled!', {
                body: 'You will now receive prayer time reminders and task alerts',
                requireInteraction: false
            });
        } else {
            alert('❌ Notifications blocked. Please:\n\n1. Click the 🔒 lock icon in address bar\n2. Find "Notifications"\n3. Change to "Allow"\n4. Reload the page');
        }
    });
}

function playNotificationSound() {
    if (notificationSound) {
        try {
            notificationSound();
        } catch(e) {
            console.log('Could not play sound');
        }
    }
}

function setupPrayerNotifications() {
    // Set notifications for all prayer times
    Object.keys(PRAYER_TIMES).forEach(prayer => {
        schedulePrayerNotification(prayer, PRAYER_TIMES[prayer]);
    });
}

function schedulePrayerNotification(prayerName, time) {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const prayerTime = new Date();
    prayerTime.setHours(hours, minutes, 0, 0);
    
    if (prayerTime < now) {
        prayerTime.setDate(prayerTime.getDate() + 1);
    }
    
    const timeUntil = prayerTime - now;
    
    setTimeout(() => {
        if (Notification.permission === 'granted') {
            playNotificationSound();
            new Notification(`🕌 ${prayerName.charAt(0).toUpperCase() + prayerName.slice(1)} Prayer Time`, {
                body: `It's time for ${prayerName} prayer (${time})`,
                requireInteraction: true,
                tag: `prayer-${prayerName}`
            });
        }
        // Reschedule for tomorrow
        setTimeout(() => schedulePrayerNotification(prayerName, time), 86400000);
    }, timeUntil);
}

function checkPrayerTimes() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    
    Object.keys(PRAYER_TIMES).forEach(prayer => {
        if (PRAYER_TIMES[prayer] === currentTime) {
            const today = new Date().toDateString();
            const prayers = appData.religious.prayers[today] || {};
            
            if (!prayers[prayer]) {
                if (Notification.permission === 'granted') {
                    playNotificationSound();
                    new Notification(`🕌 ${prayer.charAt(0).toUpperCase() + prayer.slice(1)} Prayer Time`, {
                        body: `It's time for ${prayer} prayer!`,
                        requireInteraction: true
                    });
                }
            }
        }
    });
}

function scheduleNotification(reminder) {
    if (Notification.permission !== 'granted') return;
    
    const reminderTime = new Date(reminder.datetime).getTime();
    const now = Date.now();
    const timeUntil = reminderTime - now;
    
    if (timeUntil > 0 && timeUntil < 86400000) {
        setTimeout(() => {
            playNotificationSound();
            new Notification(`⏰ ${reminder.title}`, {
                body: reminder.details || 'Reminder!',
                requireInteraction: true
            });
        }, timeUntil);
    }
}

function checkReminders() {
    const now = Date.now();
    (appData.professional.reminders || []).forEach(r => {
        if (!r.active) return;
        const rTime = new Date(r.datetime).getTime();
        if (rTime <= now && rTime > (now - 60000)) {
            if (Notification.permission === 'granted') {
                playNotificationSound();
                new Notification(`⏰ ${r.title}`, {
                    body: r.details || 'Reminder!',
                    requireInteraction: true
                });
            }
            if (r.repeat === 'once') r.active = false;
            saveData();
        }
    });
}

// ═══════════════════════════════════════════════════════════
// STORAGE
// ═══════════════════════════════════════════════════════════

function saveData() {
    try {
        localStorage.setItem('lifeTrackerData', JSON.stringify(appData));
    } catch (e) {
        console.error('Error saving:', e);
    }
}

function loadData() {
    try {
        const data = localStorage.getItem('lifeTrackerData');
        if (data) {
            appData = JSON.parse(data);
        }
    } catch (e) {
        console.error('Error loading:', e);
    }
}

// Register service worker
if ('serviceWorker' in navigator) {
    // ═══════════════════════════════════════════════════════════
// NOUSHEEN'S LIFE TRACKER - COMPLETE FIXED VERSION
// All bugs fixed + All Ramadan features + Notifications working
// ═══════════════════════════════════════════════════════════

// Complete list of all 114 Surahs
const QURAN_SURAHS = [
    "1. Al-Fatihah", "2. Al-Baqarah", "3. Ali 'Imran", "4. An-Nisa", "5. Al-Ma'idah",
    "6. Al-An'am", "7. Al-A'raf", "8. Al-Anfal", "9. At-Tawbah", "10. Yunus",
    "11. Hud", "12. Yusuf", "13. Ar-Ra'd", "14. Ibrahim", "15. Al-Hijr",
    "16. An-Nahl", "17. Al-Isra", "18. Al-Kahf", "19. Maryam", "20. Ta-Ha",
    "21. Al-Anbya", "22. Al-Hajj", "23. Al-Mu'minun", "24. An-Nur", "25. Al-Furqan",
    "26. Ash-Shu'ara", "27. An-Naml", "28. Al-Qasas", "29. Al-'Ankabut", "30. Ar-Rum",
    "31. Luqman", "32. As-Sajdah", "33. Al-Ahzab", "34. Saba", "35. Fatir",
    "36. Ya-Sin", "37. As-Saffat", "38. Sad", "39. Az-Zumar", "40. Ghafir",
    "41. Fussilat", "42. Ash-Shuraa", "43. Az-Zukhruf", "44. Ad-Dukhan", "45. Al-Jathiyah",
    "46. Al-Ahqaf", "47. Muhammad", "48. Al-Fath", "49. Al-Hujurat", "50. Qaf",
    "51. Adh-Dhariyat", "52. At-Tur", "53. An-Najm", "54. Al-Qamar", "55. Ar-Rahman",
    "56. Al-Waqi'ah", "57. Al-Hadid", "58. Al-Mujadila", "59. Al-Hashr", "60. Al-Mumtahanah",
    "61. As-Saf", "62. Al-Jumu'ah", "63. Al-Munafiqun", "64. At-Taghabun", "65. At-Talaq",
    "66. At-Tahrim", "67. Al-Mulk", "68. Al-Qalam", "69. Al-Haqqah", "70. Al-Ma'arij",
    "71. Nuh", "72. Al-Jinn", "73. Al-Muzzammil", "74. Al-Muddaththir", "75. Al-Qiyamah",
    "76. Al-Insan", "77. Al-Mursalat", "78. An-Naba", "79. An-Nazi'at", "80. 'Abasa",
    "81. At-Takwir", "82. Al-Infitar", "83. Al-Mutaffifin", "84. Al-Inshiqaq", "85. Al-Buruj",
    "86. At-Tariq", "87. Al-A'la", "88. Al-Ghashiyah", "89. Al-Fajr", "90. Al-Balad",
    "91. Ash-Shams", "92. Al-Layl", "93. Ad-Duhaa", "94. Ash-Sharh", "95. At-Tin",
    "96. Al-'Alaq", "97. Al-Qadr", "98. Al-Bayyinah", "99. Az-Zalzalah", "100. Al-'Adiyat",
    "101. Al-Qari'ah", "102. At-Takathur", "103. Al-'Asr", "104. Al-Humazah", "105. Al-Fil",
    "106. Quraysh", "107. Al-Ma'un", "108. Al-Kawthar", "109. Al-Kafirun", "110. An-Nasr",
    "111. Al-Masad", "112. Al-Ikhlas", "113. Al-Falaq", "114. An-Nas"
];

// Prayer times (you can customize these)
const PRAYER_TIMES = {
    fajr: "05:30",
    dhuhr: "12:30",
    asr: "15:45",
    maghrib: "18:15",
    isha: "19:45",
    tahajjud: "04:00",
    taraweeh: "21:00"
};

// Global state
let appData = {
    personal: { education: [], visa: [], license: [] },
    health: { habits: {}, notes: [] },
    religious: { 
        prayers: {}, 
        quran: [], 
        ramadan: {},
        ramadanActivities: {},
        goodDeeds: [],
        badDeeds: [],
        meals: []
    },
    professional: { school: [], video: [], lessons: [], reminders: [] }
};

let currentModal = null;
let currentEditItem = null;
let notificationSound = null;

// ═══════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Loading Life Tracker...');
    loadData();
    renderAll();
    checkDailyReset();
    setupPrayerNotifications();
    setInterval(checkReminders, 60000);
    setInterval(checkPrayerTimes, 60000);
    
    // Create notification sound
    createNotificationSound();
    
    console.log('✅ App loaded!');
});

function createNotificationSound() {
    // Create audio context for notification beep
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioContext();
        
        notificationSound = () => {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.5);
        };
    } catch(e) {
        console.log('Audio not supported');
        notificationSound = () => {};
    }
}

// ═══════════════════════════════════════════════════════════
// TAB SWITCHING (FIX: Prevent page refresh on scroll)
// ═══════════════════════════════════════════════════════════

function switchTab(tabName) {
    // Prevent default behavior
    event.preventDefault();
    event.stopPropagation();
    
    document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    // Find and activate the correct tab
    const buttons = document.querySelectorAll('.tab-button');
    buttons.forEach(btn => {
        if (btn.getAttribute('onclick').includes(tabName)) {
            btn.classList.add('active');
        }
    });
    
    const content = document.getElementById(tabName);
    if (content) {
        content.classList.add('active');
        // Scroll to top of content area
        content.scrollTop = 0;
    }
}

// ═══════════════════════════════════════════════════════════
// MODAL MANAGEMENT
// ═══════════════════════════════════════════════════════════

function openModal(type, editItem = null) {
    currentModal = type;
    currentEditItem = editItem;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeNow = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    
    const templates = {
        education: `
            <input type="text" id="input-title" placeholder="Title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('education')">${editItem ? 'Update' : 'Add'}</button>
        `,
        visa: `
            <input type="text" id="input-title" placeholder="Title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('visa')">${editItem ? 'Update' : 'Add'}</button>
        `,
        license: `
            <input type="text" id="input-title" placeholder="Title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('license')">${editItem ? 'Update' : 'Add'}</button>
        `,
        healthNote: `
            <textarea id="input-note" placeholder="Health note..." rows="4" required></textarea>
            <input type="date" id="input-date" value="${today}">
            <button class="btn-primary" onclick="submitModal('healthNote')">Add</button>
        `,
        quran: `
            <label>Select Surah:</label>
            <select id="input-surah" required>
                <option value="">Choose Surah...</option>
                ${QURAN_SURAHS.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
            <label>Status:</label>
            <select id="input-status">
                <option value="memorizing">Currently Memorizing</option>
                <option value="memorized">Memorized</option>
                <option value="revising">Revising</option>
            </select>
            <textarea id="input-notes" placeholder="Notes, progress..." rows="3"></textarea>
            <button class="btn-primary" onclick="submitModal('quran')">Add</button>
        `,
        mealPrep: `
            <input type="text" id="input-meal" placeholder="Meal name (e.g., Biryani for Iftar)" required>
            <textarea id="input-ingredients" placeholder="Ingredients needed..." rows="2"></textarea>
            <input type="date" id="input-date" value="${today}">
            <label>Meal time:</label>
            <select id="input-mealtime">
                <option value="suhoor">Suhoor</option>
                <option value="iftar">Iftar</option>
                <option value="prep">Meal Prep</option>
            </select>
            <button class="btn-primary" onclick="submitModal('mealPrep')">Add</button>
        `,
        goodDeed: `
            <textarea id="input-deed" placeholder="What good deed did you do?" rows="3" required></textarea>
            <input type="time" id="input-time" value="${timeNow}">
            <button class="btn-primary" onclick="submitModal('goodDeed')">Add</button>
        `,
        badDeed: `
            <textarea id="input-deed" placeholder="What happened? (to avoid next time)" rows="3" required></textarea>
            <textarea id="input-lesson" placeholder="Lesson learned / How to improve..." rows="2"></textarea>
            <button class="btn-primary" onclick="submitModal('badDeed')">Add</button>
        `,
        school: `
            <input type="text" id="input-title" placeholder="Task title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('school')">${editItem ? 'Update' : 'Add'}</button>
        `,
        video: `
            <input type="text" id="input-title" placeholder="Video title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Description..." rows="3">${editItem?.details || ''}</textarea>
            <input type="date" id="input-deadline" value="${editItem?.deadline || ''}">
            <button class="btn-primary" onclick="submitModal('video')">${editItem ? 'Update' : 'Add'}</button>
        `,
        lesson: `
            <select id="input-day" required>
                <option value="">Select Day...</option>
                <option value="MON">Monday</option>
                <option value="TUE">Tuesday</option>
                <option value="WED">Wednesday</option>
                <option value="THU">Thursday</option>
                <option value="FRI">Friday</option>
            </select>
            <input type="text" id="input-title" placeholder="Lesson title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Lesson plan..." rows="4">${editItem?.details || ''}</textarea>
            <input type="date" id="input-date" value="${editItem?.date || today}">
            <button class="btn-primary" onclick="submitModal('lesson')">${editItem ? 'Update' : 'Add'}</button>
        `,
        reminder: `
            <input type="text" id="input-title" placeholder="Reminder title" value="${editItem?.title || ''}" required>
            <textarea id="input-details" placeholder="Details..." rows="2">${editItem?.details || ''}</textarea>
            <input type="datetime-local" id="input-datetime" value="${editItem?.datetime || ''}" required>
            <select id="input-repeat">
                <option value="once">Once</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
            </select>
            <button class="btn-primary" onclick="submitModal('reminder')">${editItem ? 'Update' : 'Add'}</button>
        `
    };
    
    title.textContent = editItem ? 'Edit Item' : 'Add Item';
    body.innerHTML = templates[type] || '<p>Unknown form type</p>';
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
    currentModal = null;
    currentEditItem = null;
}

function submitModal(type) {
    const getVal = (id) => document.getElementById(id)?.value.trim() || '';
    
    let item = currentEditItem || { id: Date.now(), completed: false, createdAt: new Date().toISOString() };
    
    switch(type) {
        case 'education':
        case 'visa':
        case 'license':
            item.title = getVal('input-title');
            item.details = getVal('input-details');
            item.deadline = getVal('input-deadline');
            if (!item.title) return alert('Please enter a title');
            if (!currentEditItem) appData.personal[type].push(item);
            break;
            
        case 'healthNote':
            item.note = getVal('input-note');
            item.date = getVal('input-date');
            if (!item.note) return alert('Please enter a note');
            if (!currentEditItem) appData.health.notes.push(item);
            break;
            
        case 'quran':
            item.surah = getVal('input-surah');
            item.status = getVal('input-status');
            item.notes = getVal('input-notes');
            if (!item.surah) return alert('Please select a surah');
            if (!currentEditItem) appData.religious.quran.push(item);
            break;
            
        case 'mealPrep':
            item.meal = getVal('input-meal');
            item.ingredients = getVal('input-ingredients');
            item.date = getVal('input-date');
            item.mealtime = getVal('input-mealtime');
            if (!item.meal) return alert('Please enter meal name');
            if (!currentEditItem) appData.religious.meals.push(item);
            break;
            
        case 'goodDeed':
            const today = new Date().toDateString();
            if (!appData.religious.goodDeeds) appData.religious.goodDeeds = [];
            appData.religious.goodDeeds.push({
                id: Date.now(),
                deed: getVal('input-deed'),
                time: getVal('input-time'),
                date: today
            });
            break;
            
        case 'badDeed':
            const todayBad = new Date().toDateString();
            if (!appData.religious.badDeeds) appData.religious.badDeeds = [];
            appData.religious.badDeeds.push({
                id: Date.now(),
                deed: getVal('input-deed'),
                lesson: getVal('input-lesson'),
                date: todayBad
            });
            break;
            
        case 'school':
        case 'video':
        case 'lesson':
        case 'reminder':
            item.title = getVal('input-title');
            item.details = getVal('input-details');
            item.deadline = getVal('input-deadline');
            item.date = getVal('input-date');
            item.day = getVal('input-day');
            item.datetime = getVal('input-datetime');
            item.repeat = getVal('input-repeat');
            item.active = true;
            
            if (!item.title && type !== 'reminder') return alert('Please enter a title');
            if (type === 'reminder' && (!item.title || !item.datetime)) return alert('Please fill all fields');
            
            if (!currentEditItem) {
                appData.professional[type].push(item);
                if (type === 'reminder') scheduleNotification(item);
            }
            break;
    }
    
    saveData();
    renderAll();
    closeModal();
}

// ═══════════════════════════════════════════════════════════
// RENDER FUNCTIONS
// ═══════════════════════════════════════════════════════════

function renderAll() {
    renderList('education-list', appData.personal.education, 'education', 'personal');
    renderList('visa-list', appData.personal.visa, 'visa', 'personal');
    renderList('license-list', appData.personal.license, 'license', 'personal');
    renderList('school-list', appData.professional.school, 'school', 'professional');
    renderList('video-list', appData.professional.video, 'video', 'professional');
    renderList('lesson-list', appData.professional.lessons, 'lesson', 'professional');
    renderList('reminders-list', appData.professional.reminders, 'reminder', 'professional');
    renderHealthNotes();
    renderQuranList();
    renderMealsList();
    loadHabits();
    loadPrayers();
    loadRamadan();
}

function renderList(containerId, items, type, category) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!items || items.length === 0) {
        container.innerHTML = '<p class="empty-state">No items yet.</p>';
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="item ${item.completed ? 'completed' : ''}">
            <input type="checkbox" class="item-checkbox" 
                   ${item.completed ? 'checked' : ''} 
                   onchange="toggleComplete('${type}', '${category}', ${item.id})">
            <div class="item-content">
                <div class="item-title">${item.title || ''}</div>
                ${item.details ? `<div class="item-details">${item.details}</div>` : ''}
                ${item.deadline ? `<div class="item-details">📅 ${item.deadline}</div>` : ''}
                ${item.datetime ? `<div class="item-details">⏰ ${new Date(item.datetime).toLocaleString()}</div>` : ''}
                ${item.day ? `<div class="item-details">📅 ${item.day}</div>` : ''}
            </div>
            <button class="btn-delete" onclick="deleteItem('${type}', '${category}', ${item.id})">🗑️</button>
        </div>
    `).join('');
}

function renderHealthNotes() {
    const container = document.getElementById('health-notes-list');
    if (!container) return;
    
    const notes = appData.health.notes || [];
    if (notes.length === 0) {
        container.innerHTML = '<p class="empty-state">No notes yet.</p>';
        return;
    }
    
    container.innerHTML = notes.map(n => `
        <div class="item">
            <div class="item-content">
                <div class="item-title">${n.date || ''}</div>
                <div class="item-details">${n.note}</div>
            </div>
            <button class="btn-delete" onclick="deleteHealthNote(${n.id})">🗑️</button>
        </div>
    `).join('');
}

function renderQuranList() {
    const container = document.getElementById('quran-list');
    if (!container) return;
    
    const surahs = appData.religious.quran || [];
    if (surahs.length === 0) {
        container.innerHTML = '<p class="empty-state">No surahs tracked yet. Add one above!</p>';
        return;
    }
    
    container.innerHTML = surahs.map(s => `
        <div class="item">
            <div class="item-content">
                <div class="item-title">📖 ${s.surah}</div>
                <div class="item-details">Status: ${s.status || 'memorizing'}</div>
                ${s.notes ? `<div class="item-details">${s.notes}</div>` : ''}
            </div>
            <button class="btn-delete" onclick="deleteQuran(${s.id})">🗑️</button>
        </div>
    `).join('');
}

function renderMealsList() {
    const container = document.getElementById('ramadan-meals-list');
    if (!container) return;
    
    const meals = appData.religious.meals || [];
    if (meals.length === 0) {
        container.innerHTML = '<p class="empty-state">No meals planned yet.</p>';
        return;
    }
    
    container.innerHTML = meals.map(m => `
        <div class="item">
            <div class="item-content">
                <div class="item-title">🍽️ ${m.meal} (${m.mealtime})</div>
                ${m.ingredients ? `<div class="item-details">Ingredients: ${m.ingredients}</div>` : ''}
                <div class="item-details">📅 ${m.date}</div>
            </div>
            <button class="btn-delete" onclick="deleteMeal(${m.id})">🗑️</button>
        </div>
    `).join('');
}

// ═══════════════════════════════════════════════════════════
// ACTIONS (FIX: Delete not working in professional tab)
// ═══════════════════════════════════════════════════════════

function toggleComplete(type, category, id) {
    const items = appData[category][type];
    const item = items.find(i => i.id === id);
    if (item) {
        item.completed = !item.completed;
        saveData();
        renderAll();
    }
}

function deleteItem(type, category, id) {
    if (!confirm('Delete this item?')) return;
    
    // FIX: Make sure we're accessing the right category
    appData[category][type] = appData[category][type].filter(i => i.id !== id);
    
    saveData();
    renderAll();
}

function deleteHealthNote(id) {
    if (!confirm('Delete this note?')) return;
    appData.health.notes = appData.health.notes.filter(n => n.id !== id);
    saveData();
    renderHealthNotes();
}

function deleteQuran(id) {
    if (!confirm('Delete this surah?')) return;
    appData.religious.quran = appData.religious.quran.filter(s => s.id !== id);
    saveData();
    renderQuranList();
}

function deleteMeal(id) {
    if (!confirm('Delete this meal?')) return;
    appData.religious.meals = appData.religious.meals.filter(m => m.id !== id);
    saveData();
    renderMealsList();
}

// ═══════════════════════════════════════════════════════════
// HABITS & PRAYERS
// ═══════════════════════════════════════════════════════════

function saveHabit(type) {
    const today = new Date().toDateString();
    if (!appData.health.habits[today]) appData.health.habits[today] = {};
    const checked = document.getElementById(`habit-${type}`).checked;
    appData.health.habits[today][type] = checked;
    
    // Update UI
    const item = document.getElementById(`habit-${type}-item`);
    if (item) {
        if (checked) item.classList.add('completed');
        else item.classList.remove('completed');
    }
    
    saveData();
}

function loadHabits() {
    const today = new Date().toDateString();
    const habits = appData.health.habits[today] || {};
    ['wakeup', 'water', 'veg'].forEach(h => {
        const el = document.getElementById(`habit-${h}`);
        const item = document.getElementById(`habit-${h}-item`);
        if (el) {
            el.checked = habits[h] || false;
            if (item && habits[h]) item.classList.add('completed');
        }
    });
}

function savePrayer(type) {
    const today = new Date().toDateString();
    if (!appData.religious.prayers[today]) appData.religious.prayers[today] = {};
    const checked = document.getElementById(`check-${type}`).checked;
    appData.religious.prayers[today][type] = checked;
    
    const box = document.getElementById(`prayer-${type}`);
    if (box) {
        if (checked) box.classList.add('prayed');
        else box.classList.remove('prayed');
    }
    saveData();
}

function loadPrayers() {
    const today = new Date().toDateString();
    const prayers = appDataa.religious.prayers[today] || {};
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'taraweeh'].forEach(p => {
        const el = document.getElementById(`check-${p}`);
        const box = document.getElementById(`prayer-${p}`);
        if (el) {
            el.checked = prayers[p] || false;
            if (box && prayers[p]) box.classList.add('prayed');
        }
    });
}

function saveRamadan(type) {
    const today = new Date().toDateString();
    if (!appData.religious.ramadan[today]) appData.religious.ramadan[today] = {};
    appData.religious.ramadan[today][type] = document.getElementById(`ramadan-${type}`).checked;
    saveData();
}

function loadRamadan() {
    const today = new Date().toDateString();
    const ramadan = appData.religious.ramadan[today] || {};
    ['fasting', 'suhoor', 'iftar'].forEach(r => {
        const el = document.getElementById(`ramadan-${r}`);
        if (el) el.checked = ramadan[r] || false;
    });
}

function checkDailyReset() {
    // Data resets automatically by using today's date as key
}

// ═══════════════════════════════════════════════════════════
// NOTIFICATIONS WITH SOUND
// ═══════════════════════════════════════════════════════════

function enableNotifications() {
    if (!('Notification' in window)) {
        alert('❌ Your browser does not support notifications. Please use Chrome, Firefox, or Edge.');
        return;
    }
    
    if (Notification.permission === 'granted') {
        playNotificationSound();
        new Notification('✅ Notifications Already Enabled!', {
            body: 'Test notification - you will receive prayer reminders',
            requireInteraction: false
        });
        return;
    }
    
    Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
            playNotificationSound();
            new Notification('🎉 Notifications Enabled!', {
                body: 'You will now receive prayer time reminders and task alerts',
                requireInteraction: false
            });
        } else {
            alert('❌ Notifications blocked. Please:\n\n1. Click the 🔒 lock icon in address bar\n2. Find "Notifications"\n3. Change to "Allow"\n4. Reload the page');
        }
    });
}

function playNotificationSound() {
    if (notificationSound) {
        try {
            notificationSound();
        } catch(e) {
            console.log('Could not play sound');
        }
    }
}

function setupPrayerNotifications() {
    // Set notifications for all prayer times
    Object.keys(PRAYER_TIMES).forEach(prayer => {
        schedulePrayerNotification(prayer, PRAYER_TIMES[prayer]);
    });
}

function schedulePrayerNotification(prayerName, time) {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const prayerTime = new Date();
    prayerTime.setHours(hours, minutes, 0, 0);
    
    if (prayerTime < now) {
        prayerTime.setDate(prayerTime.getDate() + 1);
    }
    
    const timeUntil = prayerTime - now;
    
    setTimeout(() => {
        if (Notification.permission === 'granted') {
            playNotificationSound();
            new Notification(`🕌 ${prayerName.charAt(0).toUpperCase() + prayerName.slice(1)} Prayer Time`, {
                body: `It's time for ${prayerName} prayer (${time})`,
                requireInteraction: true,
                tag: `prayer-${prayerName}`
            });
        }
        // Reschedule for tomorrow
        setTimeout(() => schedulePrayerNotification(prayerName, time), 86400000);
    }, timeUntil);
}

function checkPrayerTimes() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    
    Object.keys(PRAYER_TIMES).forEach(prayer => {
        if (PRAYER_TIMES[prayer] === currentTime) {
            const today = new Date().toDateString();
            const prayers = appData.religious.prayers[today] || {};
            
            if (!prayers[prayer]) {
                if (Notification.permission === 'granted') {
                    playNotificationSound();
                    new Notification(`🕌 ${prayer.charAt(0).toUpperCase() + prayer.slice(1)} Prayer Time`, {
                        body: `It's time for ${prayer} prayer!`,
                        requireInteraction: true
                    });
                }
            }
        }
    });
}

function scheduleNotification(reminder) {
    if (Notification.permission !== 'granted') return;
    
    const reminderTime = new Date(reminder.datetime).getTime();
    const now = Date.now();
    const timeUntil = reminderTime - now;
    
    if (timeUntil > 0 && timeUntil < 86400000) {
        setTimeout(() => {
            playNotificationSound();
            new Notification(`⏰ ${reminder.title}`, {
                body: reminder.details || 'Reminder!',
                requireInteraction: true
            });
        }, timeUntil);
    }
}

function checkReminders() {
    const now = Date.now();
    (appData.professional.reminders || []).forEach(r => {
        if (!r.active) return;
        const rTime = new Date(r.datetime).getTime();
        if (rTime <= now && rTime > (now - 60000)) {
            if (Notification.permission === 'granted') {
                playNotificationSound();
                new Notification(`⏰ ${r.title}`, {
                    body: r.details || 'Reminder!',
                    requireInteraction: true
                });
            }
            if (r.repeat === 'once') r.active = false;
            saveData();
        }
    });
}

// ═══════════════════════════════════════════════════════════
// STORAGE
// ═══════════════════════════════════════════════════════════

function saveData() {
    try {
        localStorage.setItem('lifeTrackerData', JSON.stringify(appData));
    } catch (e) {
        console.error('Error saving:', e);
    }
}

function loadData() {
    try {
        const data = localStorage.getItem('lifeTrackerData');
        if (data) {
            appData = JSON.parse(data);
        }
    } catch (e) {
        console.error('Error loading:', e);
    }
}

// Register service worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
        .then(() => console.log('✅ Service Worker registered'))
        .catch(err => console.log('Service Worker error:', err));
}

console.log('✅ Life Tracker fully loaded!');

        .then(() => console.log('✅ Service Worker registered'))
        .catch(err => console.log('Service Worker error:', err));
}

console.log('✅ Life Tracker fully loaded!');
