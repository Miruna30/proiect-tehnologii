import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import hero from "../assets/hero.jpg";
import styles from "./HomePage.module.css";

// Pagina de deschidere: imaginea de fundal cu titlul peste ea,
// iar la derulare secțiunea „Despre noi”.
export default function HomePage() {
  const { hash } = useLocation();

  // Linkul „Despre noi” din meniu duce la /#despre: derulăm până la secțiune.
  // Rulează și când utilizatorul e deja pe pagina de start și alege linkul din meniu.
  useEffect(() => {
    if (hash === "#despre") {
      document.getElementById("despre")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  return (
    <>
      <section className={styles.hero}>
        {/* Imaginea stă într-un element separat, ca să poată fi estompată fără text */}
        <div className={styles.imagine} style={{ backgroundImage: `url(${hero})` }} />

        <div className={styles.continut}>
          <p className={styles.eticheta}>Jurnalul de service al mașinii tale</p>
          <h1 className={styles.titlu}>
            Auto<span>Jurnal</span>
          </h1>
          <p className={styles.subtitlu}>
            Fiecare revizie, reparație și inspecție, într-un singur loc. Știi ce s-a
            făcut, ce urmează și cât a costat.
          </p>
          <div className={styles.butoane}>
            <Link to="/interventii" className="btn">
              Vezi intervențiile
            </Link>
            <Link to="/servicii" className={styles.btnContur}>
              Serviciile noastre
            </Link>
          </div>
        </div>

        <a href="#despre" className={styles.jos} aria-label="Derulează la Despre noi">
          <span>Despre noi</span>
          <span className={styles.sageata} aria-hidden="true" />
        </a>
      </section>

      <section id="despre" className={styles.despre}>
        <div className={styles.interior}>
          <p className={styles.supratitlu}>Despre noi</p>
          <h2 className={styles.h2}>
            Un istoric clar pentru <span>fiecare mașină</span>
          </h2>
          <p className={styles.lead}>
            AutoJurnal a pornit de la o problemă simplă: istoricul de service al unei mașini
            stă de obicei pe bonuri pierdute prin torpedou. Aplicația îl adună într-o singură
            listă, ușor de căutat, și te ajută să planifici ce urmează.
          </p>

          <ul className={styles.puncte}>
            <li>
              <span className={styles.numar}>01</span>
              <h3>Istoric complet</h3>
              <p>
                Revizii, reparații, diagnoze și inspecții, fiecare cu data, kilometrajul și
                costul ei.
              </p>
            </li>
            <li>
              <span className={styles.numar}>02</span>
              <h3>Planificare</h3>
              <p>
                O intervenție poate fi programată pentru o dată viitoare și bifată când s-a
                efectuat.
              </p>
            </li>
            <li>
              <span className={styles.numar}>03</span>
              <h3>Mai multe mașini</h3>
              <p>
                Lista se filtrează pe mașină, iar fiecare intervenție arată istoricul complet
                al mașinii și suma cheltuită pe ea.
              </p>
            </li>
          </ul>

          <div className={styles.proiect}>
            <h3>Despre proiect</h3>
            <p>
              AutoJurnal este proiectul de semestru la disciplina Tehnologii Web, construit
              pas cu pas, de la o machetă statică la o aplicație completă.
            </p>
            <p className={styles.stack}>
              React · Vite · React Router · CSS Modules · Node.js · Express · MariaDB · JWT
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
