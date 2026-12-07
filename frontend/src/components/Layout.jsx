import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./Layout.module.css";

// NavLink marchează singur pagina curentă
function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

// Tema de pornire: cea aleasă anterior (pusă pe <html> de main.jsx) sau cea a sistemului
function temaInitiala() {
  const aleasa = document.documentElement.dataset.theme;
  if (aleasa === "dark" || aleasa === "light") return aleasa;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Antetul (cu meniul lateral), conținutul paginii curente și subsolul,
// comune tuturor paginilor. Pagina curentă se desenează în locul lui <Outlet />.
export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const [meniuDeschis, setMeniuDeschis] = useState(false);
  const [derulat, setDerulat] = useState(false);
  const { pathname, hash } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Pe pagina de start antetul stă transparent peste imagine
  const peStart = pathname === "/";

  // La schimbarea paginii, pornim de sus (React Router păstrează altfel poziția de derulare).
  // Excepție: linkurile cu # (de exemplu /#despre), care duc la o secțiune.
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Ținem minte dacă pagina a fost derulată (antetul de pe pagina de start își schimbă fundalul)
  useEffect(() => {
    function laDerulare() {
      setDerulat(window.scrollY > 40);
    }
    laDerulare();
    window.addEventListener("scroll", laDerulare, { passive: true });
    return () => window.removeEventListener("scroll", laDerulare);
  }, []);

  // Meniul se închide cu tasta Escape
  useEffect(() => {
    if (!meniuDeschis) return;
    function laTasta(e) {
      if (e.key === "Escape") setMeniuDeschis(false);
    }
    window.addEventListener("keydown", laTasta);
    return () => window.removeEventListener("keydown", laTasta);
  }, [meniuDeschis]);

  function handleTema() {
    const noua = tema === "dark" ? "light" : "dark";
    setTema(noua);
    document.documentElement.dataset.theme = noua;
    try {
      localStorage.setItem("tema", noua);
    } catch {
      // fără localStorage, tema se pierde la refresh; nu e o eroare
    }
  }

  function inchideMeniul() {
    setMeniuDeschis(false);
  }

  function handleLogout() {
    inchideMeniul();
    logout();
    navigate("/login");
  }

  // „Despre noi” e o secțiune a paginii de start. Dacă suntem deja acolo,
  // derulăm direct (adresa /#despre poate fi deja cea curentă).
  function laDespre() {
    inchideMeniul();
    if (pathname === "/") {
      document.getElementById("despre")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <>
      <header
        className={
          peStart
            ? `${styles.header} ${styles.transparent} ${derulat ? styles.plin : ""}`
            : styles.header
        }
      >
        <div className={styles.inner}>
          <button
            type="button"
            className={meniuDeschis ? `${styles.burger} ${styles.deschis}` : styles.burger}
            onClick={() => setMeniuDeschis(!meniuDeschis)}
            aria-expanded={meniuDeschis}
            aria-controls="meniu-principal"
            aria-label={meniuDeschis ? "Închide meniul" : "Deschide meniul"}
          >
            <span />
            <span />
            <span />
          </button>

          <Link to="/" className={styles.logo} onClick={inchideMeniul}>
            Auto<span>Jurnal</span>
          </Link>

          {/* Contul: numele și Ieșire, sau linkurile pentru vizitatori */}
          <div className={styles.cont}>
            {user ? (
              <>
                <span className={styles.user} title={user.email}>
                  {user.nume}
                </span>
                <button
                  type="button"
                  className={styles.logout}
                  onClick={handleLogout}
                  data-testid="logout"
                >
                  Ieșire
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={styles.contLink}>
                  Autentificare
                </NavLink>
                <NavLink to="/register" className={`${styles.contLink} ${styles.contNou}`}>
                  Cont nou
                </NavLink>
              </>
            )}
          </div>

          <button
            type="button"
            className={styles.tema}
            onClick={handleTema}
            aria-pressed={tema === "dark"}
          >
            {tema === "dark" ? "Mod luminos" : "Mod întunecat"}
          </button>
        </div>
      </header>

      {/* Fundalul întunecat din spatele meniului: un click pe el închide meniul */}
      <div
        className={meniuDeschis ? `${styles.fundal} ${styles.vizibil}` : styles.fundal}
        onClick={inchideMeniul}
        aria-hidden="true"
      />

      {/* Meniul lateral. Rămâne în pagină și când e închis (doar ascuns din CSS). */}
      <aside
        id="meniu-principal"
        className={meniuDeschis ? `${styles.meniu} ${styles.vizibil}` : styles.meniu}
        aria-hidden={!meniuDeschis}
      >
        <p className={styles.meniuTitlu}>Meniu</p>
        <nav data-testid="nav">
          <ul className={styles.lista}>
            <li>
              <Link to="/#despre" className={styles.link} onClick={laDespre}>
                Despre noi
              </Link>
            </li>
            <li>
              <NavLink to="/servicii" className={navClass} onClick={inchideMeniul}>
                Serviciile noastre
              </NavLink>
            </li>
            <li>
              <NavLink to="/interventii" className={navClass} onClick={inchideMeniul}>
                Intervenții
              </NavLink>
            </li>
          </ul>
        </nav>
      </aside>

      <main className={peStart ? styles.mainStart : styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>AutoJurnal · Proiect Tehnologii Web</footer>
    </>
  );
}
