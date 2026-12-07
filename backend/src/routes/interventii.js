import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaInterventie } from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_INTERVENTIE = `
  SELECT t.id, t.titlu, t.efectuata, t.tip, t.masina, t.data, t.km, t.cost,
         t.categorie_id, c.nume AS categorie_nume, t.created_at
  FROM interventii t
  LEFT JOIN categorii c ON c.id = t.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1, iar DECIMAL ca text
function mapInterventie(row) {
  return { ...row, efectuata: Boolean(row.efectuata), cost: Number(row.cost) };
}

async function getInterventie(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_INTERVENTIE} WHERE t.id = ? AND t.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapInterventie(rows[0]) : null;
}

// Validează :id și încarcă elementul, sau răspunde cu 400 / 404
async function loadInterventie(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const interventie = await getInterventie(id, req.user.id);
  if (!interventie) {
    res.status(404).json({ error: "Intervenția nu există" });
    return null;
  }
  return interventie;
}

// GET /interventii (opțional ?masina=..., folosit de istoricul mașinii)
router.get("/", async (req, res) => {
  const { masina } = req.query;
  const filtru = typeof masina === "string" && masina !== "" ? " AND t.masina = ?" : "";
  const params = filtru ? [req.user.id, masina] : [req.user.id];
  const [rows] = await pool.query(
    `${SELECT_INTERVENTIE} WHERE t.user_id = ?${filtru} ORDER BY t.data DESC, t.id DESC`,
    params
  );
  res.json(rows.map(mapInterventie));
});

// GET /interventii/:id
router.get("/:id", async (req, res) => {
  const interventie = await loadInterventie(req, res);
  if (interventie) res.json(interventie);
});

// POST /interventii
router.post("/", async (req, res) => {
  const { erori, date } = valideazaInterventie(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO interventii
       (user_id, categorie_id, titlu, efectuata, tip, masina, data, km, cost)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      date.categorie_id,
      date.titlu,
      date.efectuata,
      date.tip,
      date.masina,
      date.data,
      date.km,
      date.cost,
    ]
  );
  res.status(201).json(await getInterventie(result.insertId, req.user.id));
});

// PATCH /interventii/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const interventie = await loadInterventie(req, res);
  if (!interventie) return;
  const { erori, date } = valideazaInterventie(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaInterventie
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }
  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE interventii SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), interventie.id, req.user.id]
  );
  res.json(await getInterventie(interventie.id, req.user.id));
});

// DELETE /interventii/:id
router.delete("/:id", async (req, res) => {
  const interventie = await loadInterventie(req, res);
  if (!interventie) return;
  await pool.query("DELETE FROM interventii WHERE id = ? AND user_id = ?", [
    interventie.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
