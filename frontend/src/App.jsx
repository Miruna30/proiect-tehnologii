import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import ServiciiPage from "./pages/ServiciiPage.jsx";
import InterventiiPage from "./pages/InterventiiPage.jsx";
import InterventieDetaliuPage from "./pages/InterventieDetaliuPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

// Harta rutelor. Layout înconjoară fiecare pagină (antet cu meniu, subsol).
// Ruta de detaliu folosește numele resursei din tw.json: /interventii/:id
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/servicii" element={<ServiciiPage />} />
        <Route path="/interventii" element={<InterventiiPage />} />
        <Route path="/interventii/:id" element={<InterventieDetaliuPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
