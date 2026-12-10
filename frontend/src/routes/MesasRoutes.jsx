import { Route, Routes } from "react-router-dom";
import MesasPage from "../pages/mesas/MesasPage";
import CuentaPage from "../pages/mesas/CuentaPage";

// Se monta en App.jsx con: <Route path="/mesas/*" element={<MesasRoutes />} />
export default function MesasRoutes() {
    return (
        <Routes>
        <Route index element={<MesasPage />} />
        <Route path="cuenta/:id" element={<CuentaPage />} />
        </Routes>
    );
}