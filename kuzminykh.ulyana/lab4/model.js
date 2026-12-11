export class Travel {
  constructor(id, travelerName, visitedCountries = []) {
    this.id = id;
    this.travelerName = travelerName;
    this.visitedCountries = Array.from(new Set(visitedCountries));
  }

  addCountry(country) {
    if (!this.visitedCountries.includes(country)) {
      this.visitedCountries.push(country);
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

  toJSON() {
    return {
      id: this.id,
      travelerName: this.travelerName,
      visitedCountries: this.visitedCountries,
    };
  }

  static fromJSON(data) {
    return new Travel(data.id, data.travelerName, data.visitedCountries);
  }
}

export function groupTravelsByCountryCount(travels) {
  const groups = {};
  for (const travel of travels) {
    const num = travel.visitedCount;
    if (!groups[num]) {
      groups[num] = [];
    }
    groups[num].push(travel);
  }
  return groups;
}

export function getUniqueCountries(travels) {
  const set = new Set();
  for (const travel of travels) {
    for (const country of travel.visitedCountries) {
      set.add(country);
    }
  }
  return Array.from(set);
}

export function findTravelsByCountry(travels, country) {
  return travels.filter((t) => t.visitedCountries.includes(country));
}

export function groupTravelersByCountry(travels) {
  const groups = {};
  for (const travel of travels) {
    for (const country of travel.visitedCountries) {
      if (!groups[country]) {
        groups[country] = [];
      }
      groups[country].push(travel.travelerName);
    }
  }
  return groups;
}

export function findTravelsAboveCountryCount(travels, n) {
  return travels.filter((t) => t.visitedCount > n);
}
