export class Travel {
    constructor(id, travelerName, visitedCountries = []) {
        this.id = id;
        this.travelerName = travelerName;
        // массив стран (без дубликатов)
        this.visitedCountries = Array.from(new Set(visitedCountries));
    }

    addCountry(country) {
        const name = String(country).trim();
        if (name && !this.visitedCountries.includes(name)) {
            this.visitedCountries.push(name);
        }
    }

    removeCountry(country) {
        const idx = this.visitedCountries.indexOf(country);
        if (idx !== -1) {
            this.visitedCountries.splice(idx, 1);
        }
    }

    get visitedCount() {
        return this.visitedCountries.length;
    }

    // Для сохранения в localStorage
    toJSON() {
        return {
            id: this.id,
            travelerName: this.travelerName,
            visitedCountries: this.visitedCountries
        };
    }

    // Для восстановления из localStorage
    static fromJSON(data) {
        return new Travel(data.id, data.travelerName, data.visitedCountries);
    }
}

// 1. Группировка путешествий по количеству посещённых стран
export function travelsByCountryCount(travels) {
    let groups = {};
    for (let travel of travels) {
        let num = travel.visitedCount;
        groups[num] = groups[num] || [];
        groups[num].push(travel);
    }
    return groups;
}

// 2. Уникальный список всех посещённых стран
export function uniqueCountries(travels) {
    let set = new Set();
    for (let travel of travels) {
        for (let country of travel.visitedCountries) {
            set.add(country);
        }
    }
    return Array.from(set);
}

// 3. Путешествия, включающие заданную страну
export function travelsByCountry(travels, country) {
    let result = [];
    for (let travel of travels) {
        if (travel.visitedCountries.includes(country)) {
            result.push(travel);
        }
    }
    return result;
}

// 4. Группировка путешественников по странам (страна -> массив путешественников)
export function travelersByCountry(travels) {
    let groups = {};
    for (let travel of travels) {
        for (let country of travel.visitedCountries) {
            groups[country] = groups[country] || [];
            groups[country].push(travel.travelerName);
        }
    }
    return groups;
}

// 5. Путешественники, посетившие более N стран
export function travelersVisitedMoreThan(travels, n) {
    let result = [];
    for (let travel of travels) {
        if (travel.visitedCount > n) {
            result.push(travel);
        }
    }
    return result;
}

// Асинхронные функции

export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function asyncAddTravel(travels, travel) {
    return delay(300).then(() => {
        if (travels.some(t => t.id === travel.id)) {
            throw new Error(`Путешествие с ID ${travel.id} уже существует`);
        }
        travels.push(travel);
        return travel;
    });
}

export function asyncRemoveTravelById(travels, id) {
    return delay(280).then(() => {
        const index = travels.findIndex(t => t.id === id);
        if (index === -1) {
            throw new Error("Путешествие не найдено");
        }
        return travels.splice(index, 1)[0];
    });
}

export function asyncAddCountry(travel, country) {
    return delay(200).then(() => {
        if (!country || country.trim() === "") {
            throw new Error("Название страны не может быть пустым");
        }
        travel.addCountry(country.trim());
        return travel;
    });
}

export function asyncRemoveCountry(travel, country) {
    return delay(200).then(() => {
        if (!travel.visitedCountries.includes(country)) {
            throw new Error(`Страна "${country}" отсутствует`);
        }
        travel.removeCountry(country);
        return travel;
    });
}

const STORAGE_KEY = 'travelsLibrary';

export function saveTravelsToLocalStorage(travels) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(travels.map(t => t.toJSON())));
    } catch (error) {
        console.error('Ошибка сохранения:', error);
    }
}

export function loadTravelsFromLocalStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved).map(d => Travel.fromJSON(d));
        }
    } catch (error) {
        console.error('Ошибка загрузки:', error);
    }
    return null;
}

export const groupTravelsByCountryCount = travelsByCountryCount;
export const getUniqueCountries = uniqueCountries;
export const findTravelsByCountry = travelsByCountry;
export const groupTravelersByCountry = travelersByCountry;
export const findTravelersVisitedMoreThan = travelersVisitedMoreThan;
