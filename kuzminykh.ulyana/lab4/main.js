import {
    Travel,
    travelersVisitedMoreThan,
    asyncAddTravel,
    asyncRemoveTravelById,
    asyncAddCountry,
    asyncRemoveCountry,
    saveTravelsToLocalStorage,
    loadTravelsFromLocalStorage
} from './model.js';

let travels = [];
let minCountries = 2;

function showMessage(text, isError) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.className = isError ? 'error' : '';
}

function findTravel(id) {
    return travels.find(t => t.id === id);
}

function renderTravels() {
    const container = document.getElementById('travelsContainer');
    container.innerHTML = '';

    if (travels.length === 0) {
        container.textContent = 'Путешествий пока нет.';
        return;
    }

    for (const travel of travels) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.testid = 'entity-card';
        card.dataset.id = travel.id;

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
        addBtn.addEventListener('click', () => addCountryTo(travel, countryInput.value.trim()));

        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Удалить страну';
        removeBtn.addEventListener('click', () => removeCountryFrom(travel, countryInput.value.trim()));

        const del = document.createElement('button');
        del.textContent = 'Удалить путешествие';
        del.dataset.testid = 'delete-entity';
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
    const result = travelersVisitedMoreThan(travels, minCountries).map(t => t.travelerName);
    label.append(result.length ? result.join(', ') : 'нет');
    stats.append(label);
}

function update() {
    saveTravelsToLocalStorage(travels);
    renderTravels();
    renderStats();
}

async function addTravel(event) {
    event.preventDefault();
    const idInput = document.getElementById('travelId');
    const nameInput = document.getElementById('travelerName');
    const id = Number(idInput.value);
    const name = nameInput.value.trim();

    if (!Number.isInteger(id) || id < 1) {
        showMessage('ID должен быть положительным целым числом.', true);
        return;
    }
    if (!name) {
        showMessage('Введите имя путешественника.', true);
        return;
    }

    try {
        await asyncAddTravel(travels, new Travel(id, name));
        update();
        showMessage('Путешествие добавлено.');
        idInput.value = '';
        nameInput.value = '';
    } catch (err) {
        showMessage(err.message, true);
    }
}

async function deleteTravel(id) {
    try {
        await asyncRemoveTravelById(travels, id);
        update();
        showMessage('Путешествие удалено.');
    } catch (err) {
        showMessage(err.message, true);
    }
}

async function addCountryTo(travel, country) {
    if (!country) {
        showMessage('Введите название страны.', true);
        return false;
    }
    if (travel.visitedCountries.includes(country)) {
        showMessage('Эта страна уже есть в списке.', true);
        return false;
    }
    try {
        await asyncAddCountry(travel, country);
        update();
        showMessage('Страна добавлена.');
        return true;
    } catch (err) {
        showMessage(err.message, true);
        return false;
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

travels = loadTravelsFromLocalStorage() || [];

document.getElementById('travelForm').addEventListener('submit', addTravel);
window.addEventListener('beforeunload', () => saveTravelsToLocalStorage(travels));

update();
