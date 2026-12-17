const CITY_REGION_MAP = {
  'Nord': ['Cluj-Napoca','Oradea','Baia Mare','Satu Mare','Bistrița','Suceava','Botoșani','Piatra Neamț','Iași','Bacău'],
  'Sud': ['București','Craiova','Pitești','Ploiești','Giurgiu','Alexandria','Târgu Jiu','Drobeta-Turnu Severin','Fetești','Slobozia'],
  'Est': ['Constanța','Galați','Brăila','Buzău','Focșani','Tulcea','Mangalia','Huși','Bârlad','Vaslui'],
  'Vest': ['Timișoara','Arad','Lugoj','Reghin','Alba Iulia','Sibiu','Brașov','Târgu Mureș','Miercurea Ciuc','Dej'],
};

export function getRegionForCity(city) {
  if (!city) return null;
  const normalized = city.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  for (const [region, cities] of Object.entries(CITY_REGION_MAP)) {
    for (const c of cities) {
      if (c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === normalized) {
        return region;
      }
    }
  }
  return null;
}

export function getRegionCities(regionName) {
  return CITY_REGION_MAP[regionName] || [];
}

export { CITY_REGION_MAP };
