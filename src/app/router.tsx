
import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../layout/ProtectedRoute";

import { LoginPage } from "../auth/pages/LoginPage";
// import { RegisterPage } from "../auth/pages/RegisterPage";
import { HomePage } from "../activities/pages/HomePage";
import { PublicRoute } from "../layout/PublicRoute";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  // {
  //   path: "/register",
  //   element: (
  //     <PublicRoute>
  //       <RegisterPage />
  //     </PublicRoute>
  //   ),
  // },
  {
    path: "/app",
    element: (
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/",
    element: <Navigate to="/app" replace />,
  },
  {
    path: "*",
    element: <Navigate to="/app" replace />,
  },
]);
