// Catalogul serviciilor, grupat pe tipurile de intervenție din constants.js.
// Conținut fix, afișat de pagina „Serviciile noastre”.
// Prețurile și duratele sunt orientative.

export const SERVICII = [
  {
    tip: "revizie",
    descriere:
      "Întreținerea periodică, după kilometri sau timp, care previne defecțiunile mari.",
    lucrari: [
      {
        nume: "Schimb ulei și filtre",
        detalii: "Ulei de motor, filtru de ulei, de aer și de polen, verificarea nivelurilor.",
        durata: "1 oră",
        interval: "la 10.000–15.000 km sau anual",
        pret: 450,
      },
      {
        nume: "Revizie anuală completă",
        detalii: "Schimb de ulei și filtre, plus verificarea frânelor, suspensiei și luminilor.",
        durata: "2–3 ore",
        interval: "anual",
        pret: 800,
      },
      {
        nume: "Schimb lichid de frână",
        detalii: "Înlocuirea lichidului și aerisirea circuitului de frânare.",
        durata: "1 oră",
        interval: "la 2 ani",
        pret: 250,
      },
    ],
  },
  {
    tip: "reparatie",
    descriere: "Înlocuirea pieselor uzate sau defecte, cu piese noi și garanție.",
    lucrari: [
      {
        nume: "Plăcuțe și discuri de frână",
        detalii: "Înlocuirea pe o punte, cu verificarea etrierelor.",
        durata: "1–2 ore",
        interval: "la 30.000–60.000 km",
        pret: 400,
      },
      {
        nume: "Kit de distribuție",
        detalii: "Curea sau lanț, role, întinzător și pompa de apă, la nevoie.",
        durata: "4–6 ore",
        interval: "la 90.000–120.000 km",
        pret: 1600,
      },
      {
        nume: "Înlocuire baterie",
        detalii: "Testarea sistemului de încărcare și montarea unei baterii noi.",
        durata: "30 de minute",
        interval: "la 4–6 ani",
        pret: 500,
      },
    ],
  },
  {
    tip: "diagnoza",
    descriere:
      "Identificarea problemei înainte de reparație, cu aparatură de diagnoză computerizată.",
    lucrari: [
      {
        nume: "Diagnoză computerizată",
        detalii: "Citirea și interpretarea codurilor de eroare din calculatorul mașinii.",
        durata: "30–60 de minute",
        interval: "când se aprinde un martor de bord",
        pret: 150,
      },
      {
        nume: "Verificare înainte de cumpărare",
        detalii: "Starea motorului, a caroseriei și a trenului de rulare, cu un raport scris.",
        durata: "1–2 ore",
        interval: "înainte de a cumpăra o mașină",
        pret: 250,
      },
    ],
  },
  {
    tip: "inspectie",
    descriere: "Verificările obligatorii și cele recomandate înainte de un drum lung.",
    lucrari: [
      {
        nume: "Inspecție tehnică periodică (ITP)",
        detalii: "Verificarea obligatorie, la o stație autorizată RAR.",
        durata: "1 oră",
        interval: "la 1–2 ani, după vechimea mașinii",
        pret: 180,
      },
      {
        nume: "Verificare înainte de drum lung",
        detalii: "Frâne, anvelope, lumini, lichide și baterie.",
        durata: "45 de minute",
        interval: "înainte de vacanță",
        pret: 120,
      },
    ],
  },
];
