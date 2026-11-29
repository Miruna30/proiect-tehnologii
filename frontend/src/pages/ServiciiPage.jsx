import { Link } from "react-router-dom";
import { ETICHETE_TIP } from "../constants.js";
import { formatNumar } from "../format.js";
import { SERVICII } from "../servicii.js";
import styles from "./ServiciiPage.module.css";

// Catalogul serviciilor: câte o secțiune pentru fiecare tip de intervenție,
// cu lucrările obișnuite și câteva detalii despre fiecare.
export default function ServiciiPage() {
  return (
    <>
      <section className={styles.intro}>
        <p className={styles.supratitlu}>Serviciile noastre</p>
        <h1 className={styles.titlu}>Ce intervenții poți ține în evidență</h1>
        <p className={styles.lead}>
          Fiecare lucrare de mai jos poate fi adăugată în jurnal, programată pentru o dată
          viitoare și bifată când s-a efectuat. Prețurile și duratele sunt orientative.
        </p>
      </section>

      {SERVICII.map((grup) => (
        <section key={grup.tip} className={`panel ${styles.grup}`}>
          <div className={styles.antet}>
            <span className={`badge badge-${grup.tip}`}>{ETICHETE_TIP[grup.tip]}</span>
            <p className={styles.descriere}>{grup.descriere}</p>
          </div>

          <ul className={styles.lucrari}>
            {grup.lucrari.map((lucrare) => (
              <li key={lucrare.nume} className={styles.lucrare}>
                <h3>{lucrare.nume}</h3>
                <p className={styles.detalii}>{lucrare.detalii}</p>
                <dl className={styles.info}>
                  <dt>Durată</dt>
                  <dd>{lucrare.durata}</dd>
                  <dt>Când</dt>
                  <dd>{lucrare.interval}</dd>
                </dl>
                <p className={styles.pret}>
                  de la <strong>{formatNumar(lucrare.pret)} lei</strong>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className={styles.final}>
        <Link to="/interventii" className="btn">
          Adaugă o intervenție
        </Link>
      </div>
    </>
  );
}
