import { createElement } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Protected } from "../features/auth/components/Protected.jsx";
import Home from "../features/auth/pages/Home.jsx";
import Login from "../features/auth/pages/Login.jsx";
import Register from "../features/auth/pages/Register.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: createElement(Protected, null, createElement(Home)),
  },
  {
    path: "/login",
    element: createElement(Login),
  },
  {
    path: "/register",
    element: createElement(Register),
  },
  {
    path: "*",
    element: createElement(Navigate, { to: "/", replace: true }),
  },
]);
