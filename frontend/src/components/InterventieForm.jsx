import { useState } from "react";
import { TIPURI } from "../constants.js";
import { TITLU_MAX, MASINA_MAX, valideazaInterventie } from "../validare.js";
import styles from "./InterventieForm.module.css";

// Data de azi, în formatul cerut de <input type="date">: "2026-11-12"
function azi() {
  const d = new Date();
  const luna = String(d.getMonth() + 1).padStart(2, "0");
  const zi = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${luna}-${zi}`;
}

// Valorile unui formular gol (data de azi se calculează la fiecare formular nou)
function gol() {
  return {
    titlu: "",
    tip: "revizie",
    masina: "",
    data: azi(),
    km: "",
    cost: "",
    categorie_id: null,
    efectuata: false,
  };
}

// Formular controlat, folosit și la adăugare (pagina cu lista), și la editare
// (pagina de detaliu). Nu știe ce face cu datele: le dă funcției onSubmit.
// masini = mașinile existente, propuse ca sugestii în câmpul Mașina.
export default function InterventieForm({
  categorii = [],
  masini = [],
  initial = null,
  onSubmit,
  submitLabel = "Adaugă",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const start = initial ?? gol();
  const [titlu, setTitlu] = useState(start.titlu);
  const [tip, setTip] = useState(start.tip);
  const [masina, setMasina] = useState(start.masina);
  const [data, setData] = useState(start.data);
  // câmpurile numerice se țin ca text cât timp se scrie în ele
  const [km, setKm] = useState(String(start.km));
  const [cost, setCost] = useState(String(start.cost));
  const [categorieId, setCategorieId] = useState(start.categorie_id);
  const [efectuata, setEfectuata] = useState(start.efectuata);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // oprește reîncărcarea paginii

    // Câmpurile numerice se transformă abia acum.
    // Un câmp gol devine NaN pentru km (obligatoriu) și 0 pentru cost (opțional).
    const interventie = {
      titlu: titlu.trim(),
      tip,
      masina: masina.trim(),
      data,
      km: km.trim() === "" ? NaN : Number(km),
      cost: cost.trim() === "" ? 0 : Number(cost),
      categorie_id: categorieId,
      efectuata,
    };

    const mesaj = valideazaInterventie(interventie);
    if (mesaj) {
      setEroare(mesaj);
      return; // nu se trimite nimic la server
    }

    setEroare("");
    setTrimite(true);
    try {
      await onSubmit(interventie);
      // Golirea se face doar dacă salvarea a reușit
      if (resetDupaSalvare) {
        setTitlu("");
        setTip("revizie");
        setKm("");
        setCost("");
        setCategorieId(null);
        // mașina și data rămân: de obicei se adaugă mai multe intervenții la aceeași mașină
      }
    } catch (err) {
      setEroare(`Nu am putut salva intervenția: ${err.message}`);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Titlu
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Schimb ulei și filtre"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>

      <label>
        Tip
        <select value={tip} onChange={(e) => setTip(e.target.value)} data-testid="form-tip">
          {TIPURI.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Mașina
        <input
          type="text"
          value={masina}
          onChange={(e) => setMasina(e.target.value)}
          placeholder="Ex: VW Golf 7 · B 77 MRP"
          maxLength={MASINA_MAX}
          list="masini-existente"
          data-testid="form-masina"
        />
      </label>
      <datalist id="masini-existente">
        {masini.map((m) => (
          <option key={m} value={m} />
        ))}
      </datalist>

      <label>
        Categorie
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          value={categorieId ?? ""}
          onChange={(e) =>
            setCategorieId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-categorie_id"
        >
          <option value="">Fără categorie</option>
          {categorii.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.row}>
        <label>
          Data
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            data-testid="form-data"
          />
        </label>
        <label>
          Kilometraj
          <input
            type="number"
            inputMode="numeric"
            min="0"
            value={km}
            onChange={(e) => setKm(e.target.value)}
            placeholder="Ex: 152000"
            data-testid="form-km"
          />
        </label>
      </div>

      <label>
        Cost (lei)
        <input
          type="number"
          inputMode="decimal"
          min="0"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          placeholder="Ex: 650"
          data-testid="form-cost"
        />
      </label>

      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={efectuata}
            onChange={(e) => setEfectuata(e.target.checked)}
            data-testid="form-efectuata"
          />
          Efectuată
        </label>
      )}

      {eroare && (
        <p className="error" role="alert" data-testid="form-error">
          {eroare}
        </p>
      )}

      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
