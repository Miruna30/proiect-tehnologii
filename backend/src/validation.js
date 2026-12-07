// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile fixe trebuie să fie identice cu cele din frontend/src/constants.js.
export const TIPURI = ["revizie", "reparatie", "diagnoza", "inspectie"];

const TITLU_MAX = 100;
const MASINA_MAX = 60;
const KM_MAX = 2000000;
const COST_MAX = 1000000;

// "2026-12-05": formatul de la <input type="date">, și o dată care există în calendar
function dataValida(text) {
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

// partial = true pentru PATCH (se verifică doar câmpurile trimise).
// Întoarce erorile și obiectul date, care conține DOAR câmpurile cunoscute (lista albă).
export function valideazaInterventie(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.tip !== undefined) {
    const tip = body.tip ?? "revizie";
    if (!TIPURI.includes(tip)) {
      erori.push(`tip trebuie să fie una din: ${TIPURI.join(", ")}`);
    } else {
      date.tip = tip;
    }
  }

  if (!partial || body.masina !== undefined) {
    if (typeof body.masina !== "string" || body.masina.trim() === "") {
      erori.push("masina este obligatorie");
    } else if (body.masina.trim().length > MASINA_MAX) {
      erori.push(`masina are maximum ${MASINA_MAX} de caractere`);
    } else {
      date.masina = body.masina.trim();
    }
  }

  if (!partial || body.data !== undefined) {
    if (!dataValida(body.data)) {
      erori.push("data trebuie să fie o dată validă, în formatul AAAA-LL-ZZ");
    } else {
      date.data = body.data;
    }
  }

  if (!partial || body.km !== undefined) {
    if (!Number.isInteger(body.km) || body.km < 0 || body.km > KM_MAX) {
      erori.push(`km trebuie să fie un număr întreg între 0 și ${KM_MAX}`);
    } else {
      date.km = body.km;
    }
  }

  // costul e opțional: lipsă înseamnă 0
  if (!partial || body.cost !== undefined) {
    const cost = body.cost ?? 0;
    if (typeof cost !== "number" || !Number.isFinite(cost) || cost < 0 || cost > COST_MAX) {
      erori.push(`cost trebuie să fie un număr între 0 și ${COST_MAX}`);
    } else {
      date.cost = cost;
    }
  }

  if (body.efectuata !== undefined) {
    if (typeof body.efectuata !== "boolean") {
      erori.push("efectuata trebuie să fie true sau false");
    } else {
      date.efectuata = body.efectuata;
    }
  } else if (!partial) {
    date.efectuata = false;
  }

  // null sau lipsă înseamnă fără categorie
  if (!partial || body.categorie_id !== undefined) {
    const c = body.categorie_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      erori.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      date.categorie_id = c;
    }
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
