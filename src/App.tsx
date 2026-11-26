import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { LocationsPage } from "./pages/LocationsPage";
import { LocationDetailPage } from "./pages/LocationDetailPage";
import { MyTicketsPage } from "./pages/MyTicketsPage";

function ProtectedLayout() {
  const navigate = useNavigate();

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b">
        <div className="mx-auto flex max-w-4xl items-center justify-between p-4">
          <nav className="flex items-center gap-4">
            <Link to="/dashboard" className="font-bold">
              AulaSoporte
            </Link>
            <Link to="/dashboard" className="text-sm underline">
              Dashboard
            </Link>
            <Link to="/my-tickets" className="text-sm underline">
              Mis solicitudes
            </Link>
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded bg-black px-3 py-1 text-sm text-white"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<LocationsPage />} />
          <Route path="/location/:id" element={<LocationDetailPage />} />
          <Route path="/locations/:id" element={<LocationDetailPage />} />
          <Route path="/my-tickets" element={<MyTicketsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
