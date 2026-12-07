import { Router } from "express";
import { parseId, valideazaInterventie } from "../validation.js";

const router = Router();

// Etapa 9: datele stau în memorie și se pierd la repornire (Etapa 10 le mută în MariaDB)
let interventii = [
  { id: 1, titlu: "Schimb ulei și filtre", efectuata: false, tip: "revizie", masina: "VW Golf 7 · B 77 MRP", data: "2026-12-05", km: 152000, cost: 650 },
  { id: 2, titlu: "Înlocuire plăcuțe frână față", efectuata: true, tip: "reparatie", masina: "VW Golf 7 · B 77 MRP", data: "2026-10-14", km: 149800, cost: 420 },
  { id: 3, titlu: "Inspecție tehnică periodică (ITP)", efectuata: false, tip: "inspectie", masina: "Dacia Logan · IF 12 ABC", data: "2027-01-20", km: 98000, cost: 180 },
  { id: 4, titlu: "Diagnoză martor motor aprins", efectuata: true, tip: "diagnoza", masina: "Dacia Logan · IF 12 ABC", data: "2026-09-02", km: 96500, cost: 150 },
  { id: 5, titlu: "Schimb kit distribuție", efectuata: false, tip: "reparatie", masina: "Dacia Logan · IF 12 ABC", data: "2027-03-10", km: 100000, cost: 1800 },
  { id: 6, titlu: "Revizie anuală", efectuata: true, tip: "revizie", masina: "VW Golf 7 · B 77 MRP", data: "2026-03-18", km: 140200, cost: 900 },
  { id: 7, titlu: "Înlocuire baterie", efectuata: true, tip: "reparatie", masina: "Toyota Yaris · B 210 YRS", data: "2026-01-25", km: 61300, cost: 540 },
];
let nextId = 8;

// Validează :id și găsește elementul, sau răspunde cu 400 / 404
function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }
  const index = interventii.findIndex((i) => i.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Intervenția nu există" });
  }
  return index;
}

// GET /interventii (opțional ?masina=..., folosit de istoricul mașinii)
router.get("/", (req, res) => {
  const { masina } = req.query;
  res.json(masina ? interventii.filter((i) => i.masina === masina) : interventii);
});

// GET /interventii/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(interventii[index]);
});

// POST /interventii
router.post("/", (req, res) => {
  const { erori, date } = valideazaInterventie(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const interventie = { id: nextId++, ...date };
  interventii.push(interventie);
  res.status(201).json(interventie);
});

// PATCH /interventii/:id (modificare parțială)
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  const { erori, date } = valideazaInterventie(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  interventii[index] = { ...interventii[index], ...date };
  res.json(interventii[index]);
});

// DELETE /interventii/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  interventii.splice(index, 1);
  res.status(204).end();
});

export default router;
