import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";
import ServiciiPage from "./pages/ServiciiPage.jsx";
import InterventiiPage from "./pages/InterventiiPage.jsx";
import InterventieDetaliuPage from "./pages/InterventieDetaliuPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

// Harta rutelor. Layout înconjoară fiecare pagină (antet cu meniu, subsol).
// Ruta de detaliu folosește numele resursei din tw.json: /interventii/:id
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Publice */}
        <Route path="/" element={<HomePage />} />
        <Route path="/servicii" element={<ServiciiPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Private: doar pentru utilizatori autentificați */}
        <Route element={<ProtectedRoute />}>
          <Route path="/interventii" element={<InterventiiPage />} />
          <Route path="/interventii/:id" element={<InterventieDetaliuPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
