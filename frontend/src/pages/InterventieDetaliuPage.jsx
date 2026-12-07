import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import InterventieForm from "../components/InterventieForm.jsx";
import {
  deleteInterventie,
  fetchCategorii,
  fetchInterventie,
  fetchInterventiiMasina,
  updateInterventie,
} from "../api.js";
import { ETICHETE_TIP } from "../constants.js";
import { formatData, formatNumar, numarCu, textZile, zilePanaLa } from "../format.js";
import styles from "./InterventieDetaliuPage.module.css";

// Pagina unei singure intervenții, la adresa /interventii/:id.
// Are două moduri: afișare (cu istoricul mașinii) și editare (același formular ca la adăugare).
export default function InterventieDetaliuPage() {
  const { id } = useParams(); // text din URL, de exemplu "3"
  const navigate = useNavigate();
  const [interventie, setInterventie] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [istoric, setIstoric] = useState([]); // toate intervențiile aceleiași mașini
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  // Se reîncarcă dacă se schimbă id-ul din adresă (de exemplu, la un click în istoric)
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        // intervenția și categoriile pleacă în paralel
        const [data, dateCategorii] = await Promise.all([
          fetchInterventie(id),
          fetchCategorii(),
        ]);
        if (ignore) return;
        setInterventie(data);
        setCategorii(dateCategorii);
        setEditare(false);
        setError(null); // o eroare de la un id anterior nu mai este valabilă

        // Istoricul depinde de prima cerere: are nevoie de mașina intervenției.
        // Dacă eșuează, pagina rămâne utilizabilă, doar fără istoric.
        try {
          const aceeasiMasina = await fetchInterventiiMasina(data.masina);
          if (!ignore) setIstoric(aceeasiMasina.filter((i) => i.masina === data.masina));
        } catch {
          if (!ignore) setIstoric([]);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD: PATCH cu câmpurile din formular
  async function handleSave(modificari) {
    const actualizata = await updateInterventie(interventie.id, modificari);
    setInterventie(actualizata);
    setEditare(false);
    // mașina se poate schimba la editare, deci istoricul se cere din nou
    try {
      const aceeasiMasina = await fetchInterventiiMasina(actualizata.masina);
      setIstoric(aceeasiMasina.filter((i) => i.masina === actualizata.masina));
    } catch {
      setIstoric([]);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${interventie.titlu}”?`)) return;
    try {
      await deleteInterventie(interventie.id);
      navigate("/interventii"); // pagina intervenției nu mai există: înapoi la listă
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă intervenția...
      </p>
    );
  }

  if (error && !interventie) {
    return (
      <section className="panel">
        <p className="error" role="alert" data-testid="error">
          Intervenția nu a putut fi încărcată: {error}
        </p>
        <Link to="/interventii">Înapoi la intervenții</Link>
      </section>
    );
  }

  // Valori derivate pentru afișare
  const zile = zilePanaLa(interventie.data);
  const cronologic = [...istoric].sort((a, b) => b.data.localeCompare(a.data));
  const cheltuitMasina = istoric
    .filter((i) => i.efectuata)
    .reduce((suma, i) => suma + i.cost, 0);
  const masini = [...new Set(istoric.map((i) => i.masina))];

  return (
    <div className={styles.layout}>
      <section className={`panel ${styles.detail}`} data-testid="detail">
        <Link to="/interventii" className={styles.back}>
          ← Înapoi la intervenții
        </Link>

        {editare ? (
          <>
            <h2>Editează intervenția</h2>
            <InterventieForm
              categorii={categorii}
              masini={masini}
              initial={interventie}
              onSubmit={handleSave}
              submitLabel="Salvează"
              resetDupaSalvare={false}
              arataStatus
            />
            <button type="button" className={styles.cancel} onClick={() => setEditare(false)}>
              Renunță
            </button>
          </>
        ) : (
          <>
            <h2
              className={interventie.efectuata ? `${styles.title} ${styles.done}` : styles.title}
              data-testid="detail-title"
            >
              {interventie.titlu}
            </h2>

            <div className={styles.tags}>
              <span className={`badge badge-${interventie.tip}`}>
                {ETICHETE_TIP[interventie.tip]}
              </span>
              <span
                className={
                  interventie.efectuata ? `${styles.stare} ${styles.efectuata}` : styles.stare
                }
              >
                {interventie.efectuata ? "Efectuată" : "Programată"}
              </span>
              <span className={styles.cand}>{textZile(zile)}</span>
            </div>

            <dl className={styles.fields}>
              <dt>Mașina</dt>
              <dd>{interventie.masina}</dd>
              <dt>Categorie</dt>
              <dd>{interventie.categorie_nume ?? "Fără categorie"}</dd>
              <dt>Data</dt>
              <dd>{formatData(interventie.data)}</dd>
              <dt>Kilometraj</dt>
              <dd>{formatNumar(interventie.km)} km</dd>
              <dt>Cost</dt>
              <dd>{formatNumar(interventie.cost)} lei</dd>
              <dt>Adăugată la</dt>
              <dd>{new Date(interventie.created_at).toLocaleString("ro-RO")}</dd>
            </dl>

            {error && (
              <p className="error" role="alert" data-testid="error">
                {error}
              </p>
            )}

            <div className={styles.actions}>
              <button className="btn" onClick={() => setEditare(true)} data-testid="detail-edit">
                Editează
              </button>
              <button className="btn-danger" onClick={handleDelete} data-testid="detail-delete">
                Șterge
              </button>
            </div>
          </>
        )}
      </section>

      <section className="panel">
        <h2>Istoricul mașinii</h2>
        <p className={styles.rezumat}>
          {numarCu(istoric.length, "intervenție", "intervenții")} pentru{" "}
          <strong>{interventie.masina}</strong> · cheltuit:{" "}
          <strong>{formatNumar(cheltuitMasina)} lei</strong>
        </p>

        <ol className={styles.timeline}>
          {cronologic.map((i) => (
            <li
              key={i.id}
              className={i.id === interventie.id ? `${styles.pas} ${styles.curent}` : styles.pas}
            >
              <span className={styles.pasData}>{formatData(i.data)}</span>
              {i.id === interventie.id ? (
                <span className={styles.pasTitlu}>Această intervenție</span>
              ) : (
                <Link to={`/interventii/${i.id}`} className={styles.pasTitlu}>
                  {i.titlu}
                </Link>
              )}
              <span className={styles.pasMeta}>
                {formatNumar(i.km)} km · {i.efectuata ? "efectuată" : "programată"}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
