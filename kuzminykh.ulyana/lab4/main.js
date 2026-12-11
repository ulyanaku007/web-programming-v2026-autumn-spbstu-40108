import {
    Travel,
    findTravelsAboveCountryCount,
    groupTravelsByCountryCount,
    getUniqueCountries,
    findTravelsByCountry,
    groupTravelersByCountry
} from './model.js';

const STORAGE_KEY = 'travelsLibrary';
let travels = [];
let minCountries = 2;

function saveTravels() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(travels.map((t) => t.toJSON()))
        );
    } catch (e) {
        console.error('Ошибка сохранения:', e);
    }
}

function loadTravels() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!Array.isArray(data)) return null;
        return data.map((d) => Travel.fromJSON(d));
    } catch (e) {
        console.error('Ошибка загрузки:', e);
        return null;
    }
}

function asyncAddTravel(travel) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (travels.some((t) => t.id === travel.id)) {
                reject(new Error(`Путешествие с ID ${travel.id} уже существует`));
                return;
            }
            travels.push(travel);
            resolve(travel);
        }, 300);
    });
}

function asyncRemoveTravelById(id) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const idx = travels.findIndex((t) => t.id === id);
            if (idx === -1) {
                reject(new Error('Путешествие не найдено'));
                return;
            }
            resolve(travels.splice(idx, 1)[0]);
        }, 280);
    });
}

function asyncAddCountry(travel, country) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!country || !country.trim()) {
                reject(new Error('Название страны не может быть пустым'));
                return;
            }
            travel.addCountry(country.trim());
            resolve(travel);
        }, 200);
    });
}

function asyncRemoveCountry(travel, country) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!travel.visitedCountries.includes(country)) {
                reject(new Error(`Страна "${country}" отсутствует`));
                return;
            }
            travel.removeCountry(country);
            resolve(travel);
        }, 200);
    });
}

function showMessage(text, isError) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.className = isError ? 'error' : '';
}

function renderTravels() {
    const container = document.querySelector('.travels-list');
    container.innerHTML = '';

    if (travels.length === 0) {
        container.textContent = 'Путешествий пока нет.';
        return;
    }

    for (const travel of travels) {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('data-testid', 'entity-card');

        const title = document.createElement('h3');
        title.textContent = `${travel.travelerName} (ID ${travel.id})`;

        const list = document.createElement('ul');
        if (travel.visitedCountries.length === 0) {
            const li = document.createElement('li');
            li.textContent = 'Стран пока нет';
            list.append(li);
        }
        for (const country of travel.visitedCountries) {
            const li = document.createElement('li');
            li.textContent = country;
            list.append(li);
        }

        const count = document.createElement('p');
        count.textContent = `Посещено стран: ${travel.visitedCount}`;

        const countryInput = document.createElement('input');
        countryInput.type = 'text';
        countryInput.placeholder = 'Страна';

        const addBtn = document.createElement('button');
        addBtn.textContent = 'Добавить страну';
        addBtn.addEventListener('click', () =>
            addCountryTo(travel, countryInput.value.trim())
        );

        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Удалить страну';
        removeBtn.addEventListener('click', () =>
            removeCountryFrom(travel, countryInput.value.trim())
        );

        const del = document.createElement('button');
        del.textContent = 'Удалить путешествие';
        del.setAttribute('data-testid', 'delete-entity');
        del.addEventListener('click', () => deleteTravel(travel.id));

        card.append(title, list, count, countryInput, addBtn, removeBtn, del);
        container.append(card);
    }
}

function renderStats() {
    const stats = document.getElementById('stats');
    stats.innerHTML = '';

    const label = document.createElement('p');
    label.append('Посетили более ');

    const input = document.createElement('input');
    input.type = 'number';
    input.min = 0;
    input.value = minCountries;
    input.className = 'small';
    input.addEventListener('change', () => {
        minCountries = Number(input.value);
        renderStats();
    });

    label.append(input, ' стран: ');

    const result = findTravelsAboveCountryCount(travels, minCountries).map(
        (t) => t.travelerName
    );

    label.append(result.length ? result.join(', ') : 'нет');
    stats.append(label);
}

function update() {
    saveTravels();
    renderTravels();
    renderStats();
}

async function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const id = Number(form.elements['id'].value);
    const name = form.elements['travelerName'].value.trim();

    if (!Number.isInteger(id) || id < 1) {
        showMessage('ID должен быть положительным целым числом.', true);
        return;
    }
    if (!name) {
        showMessage('Введите имя путешественника.', true);
        return;
    }

    try {
        await asyncAddTravel(new Travel(id, name));
        update();
        showMessage('Путешествие добавлено.');
        form.reset();
    } catch (err) {
        showMessage(err.message, true);
    }
}

async function deleteTravel(id) {
    try {
        await asyncRemoveTravelById(id);
        update();
        showMessage('Путешествие удалено.');
    } catch (err) {
        showMessage(err.message, true);
    }
}

async function addCountryTo(travel, country) {
    if (!country) {
        showMessage('Введите название страны.', true);
        return;
    }
    if (travel.visitedCountries.includes(country)) {
        showMessage('Эта страна уже есть в списке.', true);
        return;
    }
    try {
        await asyncAddCountry(travel, country);
        update();
        showMessage('Страна добавлена.');
    } catch (err) {
        showMessage(err.message, true);
    }
}

async function removeCountryFrom(travel, country) {
    if (!country) {
        showMessage('Введите название страны.', true);
        return;
    }
    try {
        await asyncRemoveCountry(travel, country);
        update();
        showMessage('Страна удалена.');
    } catch (err) {
        showMessage(err.message, true);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const saved = loadTravels();
    if (saved) {
        travels = saved;
    } else {
        travels = [
            new Travel(1, 'Анна', ['Франция', 'Италия', 'Испания']),
            new Travel(2, 'Борис', ['Япония', 'Китай']),
            new Travel(3, 'Виктор', ['Италия', 'Германия', 'Франция'])
        ];
    }

    document
        .getElementById('travelForm')
        .addEventListener('submit', handleSubmit);

    window.addEventListener('beforeunload', saveTravels);

    update();
});
