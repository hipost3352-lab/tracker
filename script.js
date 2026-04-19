let habits = JSON.parse(localStorage.getItem("habits")) || [];
let currentDates = {}; // для хранения текущей даты календаря для каждой привычки

const input = document.getElementById("habitInput");
const addBtn = document.getElementById("addBtn");

// 📅 локальная дата (сегодня)
function getLocalDate() {
    const d = new Date();
    return formatDate(d);
}

// 📅 форматирование любой даты
function formatDate(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// ➕ Добавление
addBtn.onclick = () => {
    const name = input.value.trim();
    if (!name) return;

    habits.push({
        id: Date.now(),
        name,
        dates: []
    });

    input.value = "";
    save();
    render();
};

// 💾 Сохранение
function save() {
    localStorage.setItem("habits", JSON.stringify(habits));
}

// ✏ Редактирование
function editHabit(id) {
    const habit = habits.find(h => h.id === id);
    if (!habit) return;

    const newName = prompt("Введите новое название привычки:", habit.name);
    if (newName && newName.trim()) {
        habit.name = newName.trim();
        save();
        render();
    }
}

// ✔ Отметка/снятие отметки
function toggleHabit(id, date) {
    const today = date || getLocalDate();

    habits = habits.map(h => {
        if (h.id === id) {
            if (h.dates.includes(today)) {
                h.dates = h.dates.filter(d => d !== today);
            } else {
                h.dates.push(today);
            }
        }
        return h;
    });

    save();
    render();
}

// ❌ Удаление
function deleteHabit(id) {
    if (confirm("Вы уверены, что хотите удалить эту привычку?")) {
        habits = habits.filter(h => h.id !== id);
        save();
        render();
    }
}

// 🔥 серия дней подряд
function getStreak(dates) {
    let streak = 0;
    let d = new Date();

    while (true) {
        let str = formatDate(d);
        if (dates.includes(str)) {
            streak++;
            d.setDate(d.getDate() - 1);
        } else break;
    }

    return streak;
}

// 📊 статистика за период
function getStats(days) {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - days);

    let done = 0;
    let total = habits.length * days;

    habits.forEach(h => {
        h.dates.forEach(dateStr => {
            const d = new Date(dateStr);
            if (d >= past) done++;
        });
    });

    return total ? Math.round((done / total) * 100) : 0;
}

// 📊 общее количество отметок
function getTotalChecks() {
    let total = 0;
    habits.forEach(h => {
        total += h.dates.length;
    });
    return total;
}

// 📅 рендер календаря для конкретной привычки
function renderCalendar(habitId, dates) {
    if (!currentDates[habitId]) {
        currentDates[habitId] = new Date();
    }

    const currentDate = currentDates[habitId];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startDay = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = getLocalDate();

    let html = `
        <div class="calendar-wrapper">
            <div class="calendar-header">
                <div class="calendar-nav">
                    <button onclick="changeMonth(${habitId}, -1)">◀</button>
                    <span class="current-month">${currentDate.toLocaleString('ru', { month: 'long', year: 'numeric' })}</span>
                    <button onclick="changeMonth(${habitId}, 1)">▶</button>
                    <button onclick="resetMonth(${habitId})">📅 Сегодня</button>
                </div>
                <div class="legend">
                    <span><div class="legend-color" style="background: #e2e8f0;"></div> Нет</span>
                    <span><div class="legend-color" style="background: #10b981;"></div> Выполнено</span>
                </div>
            </div>
            <div class="calendar">
                <div class="calendar-grid">
    `;

    // Дни недели
    const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    for (let i = 0; i < 7; i++) {
        html += `<div class="weekday">${weekdays[i]}</div>`;
    }

    // Пустые ячейки до начала месяца
    const offset = startDay === 0 ? 6 : startDay - 1;
    for (let i = 0; i < offset; i++) {
        html += `<div class="calendar-day other-month"></div>`;
    }

    // Дни месяца
    for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, month, i);
        const dateStr = formatDate(date);
        const isDone = dates.includes(dateStr);
        const isToday = dateStr === today;
        const isFuture = date > new Date();

        let dayClass = 'calendar-day';
        if (isDone) dayClass += ' done';
        if (isToday) dayClass += ' today';
        if (isFuture) dayClass += ' future';

        html += `
            <div class="${dayClass}" onclick="toggleHabit(${habitId}, '${dateStr}')">
                ${i}
            </div>
        `;
    }

    html += `
                </div>
            </div>
        </div>
    `;

    return html;
}

// Переключение месяца
function changeMonth(habitId, delta) {
    if (!currentDates[habitId]) {
        currentDates[habitId] = new Date();
    }
    const newDate = new Date(currentDates[habitId]);
    newDate.setMonth(newDate.getMonth() + delta);
    currentDates[habitId] = newDate;
    render();
}

// Сброс к текущему месяцу
function resetMonth(habitId) {
    currentDates[habitId] = new Date();
    render();
}

// 🖥 рендер
function render() {
    const container = document.getElementById("habits");
    container.innerHTML = "";

    if (habits.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                📭
                <p>У вас пока нет привычек</p>
                <p style="font-size: 13px;">Добавьте первую привычку выше</p>
            </div>
        `;
    } else {
        habits.forEach(h => {
            const div = document.createElement("div");
            div.className = "habit";

            div.innerHTML = `
                <div class="habit-header">
                    <div class="habit-name">
                        ${h.name}
                        <span class="streak-badge">🔥 ${getStreak(h.dates)} дней</span>
                    </div>
                    <div class="habit-actions">
                        <button class="edit-btn" onclick="editHabit(${h.id})">✏️ Редакт</button>
                        <button class="check-btn" onclick="toggleHabit(${h.id}, '${getLocalDate()}')">✔️ Отметить</button>
                        <button class="delete-btn" onclick="deleteHabit(${h.id})">🗑️ Удалить</button>
                    </div>
                </div>
                ${renderCalendar(h.id, h.dates)}
            `;

            container.appendChild(div);
        });
    }

    // Обновляем статистику
    document.getElementById("week").textContent = getStats(7) + "%";
    document.getElementById("month").textContent = getStats(30) + "%";
    document.getElementById("streak").textContent = Math.max(...habits.map(h => getStreak(h.dates)), 0) + " дней";
    document.getElementById("totalChecks").textContent = getTotalChecks();
}

// старт
render();