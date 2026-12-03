import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Overview from "./pages/Overview";
import BedManagement from "./pages/BedManagement";
import EmergencyCases from "./pages/EmergencyCases";
import MedicalStaff from "./pages/MedicalStaff";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Layout from "./layout";
import { Toaster } from "react-hot-toast";

// The layout component is the container of all the content so we put everything inside it as (children)
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout/>,
    children: [
      { index: true, element: <Overview /> },
      { path: "beds", element: <BedManagement /> },
      { path: "cases", element: <EmergencyCases /> },
      { path: "staff", element: <MedicalStaff /> },
      { path: "analytics", element: <Analytics /> },
      { path: "settings", element: <Settings /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster/>
    </>
  )
}