import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Overview from "./pages/Overview";
import BedManagement from "./pages/BedManagement";
import EmergencyCases from "./pages/EmergencyCases";
import MedicalStaff from "./pages/MedicalStaff";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/beds" element={<BedManagement />} />
        <Route path="/cases" element={<EmergencyCases />} />
        <Route path="/staff" element={<MedicalStaff />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}