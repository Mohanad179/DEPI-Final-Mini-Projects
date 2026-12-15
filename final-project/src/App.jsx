import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Layout from "./Layout.jsx";
import { Toaster } from "react-hot-toast";
import ProtectedRoutes from "./components/ProtectedRoutes/ProtectedRoutes";
import AuthRoute from "./components/AuthRoute/AuthRoute";
const Overview = lazy(() => import("./pages/Overview"));
const BedManagement = lazy(() => import("./pages/BedManagement"));
const EmergencyCases = lazy(() => import("./pages/EmergencyCases"));
const MedicalStaff = lazy(() => import("./pages/MedicalStaff"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Login = lazy(() => import("./pages/Login"));

function protectedPage(Page) {
  return (
    <ProtectedRoutes>
      <Suspense fallback={<div role="status" className="p-6 text-sm text-muted">Loading page...</div>}>
        <Page />
      </Suspense>
    </ProtectedRoutes>
  );
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <AuthRoute>
        <Suspense fallback={<div role="status" className="p-6 text-sm text-muted">Loading page...</div>}>
          <Login />
        </Suspense>
      </AuthRoute>
    ),
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: protectedPage(Overview) },
      { path: "beds", element: protectedPage(BedManagement) },
      { path: "cases", element: protectedPage(EmergencyCases) },
      { path: "staff", element: protectedPage(MedicalStaff) },
      { path: "analytics", element: protectedPage(Analytics) },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  )
}