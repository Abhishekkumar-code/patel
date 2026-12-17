import { useEffect } from "react";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth.js";
import { router } from "./app.routes.js";
import { store } from "./store.js";

function AppRoutes() {
  const { handleGetMe } = useAuth();

  useEffect(() => {
    handleGetMe();
  }, [handleGetMe]);

  return <RouterProvider router={router} />;
}

const App = () => {
  return (
    <Provider store={store}>
      <AppRoutes />
    </Provider>
  );
};

export default App;
