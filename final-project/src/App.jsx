import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Overview from "./pages/Overview";
import BedManagement from "./pages/BedManagement";
import EmergencyCases from "./pages/EmergencyCases";
import MedicalStaff from "./pages/MedicalStaff";
import Analytics from "./pages/Analytics";
import Layout from "./layout";
import { Toaster } from "react-hot-toast";
import ProtectedRoutes from "./components/ProtectedRoutes/ProtectedRoutes";
import AuthRoute from "./components/AuthRoute/AuthRoute";
import Login from "./pages/Login";

// The layout component is the container of all the content so we put everything inside it as (children)
const router = createBrowserRouter([
  {
    path: "/login",
    element: <AuthRoute><Login /></AuthRoute>,
  },
  {
    path: "/",
    element: <Layout/>,
    children: [
      { index: true, element:( <ProtectedRoutes> <Overview /> </ProtectedRoutes> )},
      { path: "beds", element: ( <ProtectedRoutes> <BedManagement /> </ProtectedRoutes> ) },
      { path: "cases", element: ( <ProtectedRoutes> <EmergencyCases /> </ProtectedRoutes> ) },
      { path: "staff", element: ( <ProtectedRoutes> <MedicalStaff /> </ProtectedRoutes> ) },
      { path: "analytics", element: ( <ProtectedRoutes> <Analytics /> </ProtectedRoutes> ) },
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