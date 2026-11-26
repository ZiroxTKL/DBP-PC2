import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, apiError } from "../api";
import type { TokenResponse } from "../api";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }

    setSending(true);
    try {
      const { data } = await api.post<TokenResponse>("/auth/login", {
        email: trimmedEmail,
        password,
      });
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (err) {
      const { status, message } = apiError(err);
      if (status === 401) {
        setError(message || "Credenciales incorrectas.");
      } else {
        setError(message);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="mx-auto mt-10 max-w-sm p-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2 rounded border p-4"
      >
        <h1 className="text-xl font-bold">Iniciar sesión</h1>

        <label htmlFor="email" className="text-sm font-medium">
          Correo electrónico
        </label>
        <input
          id="email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded border p-2"
        />

        <label htmlFor="password" className="text-sm font-medium">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded border p-2"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={sending}
          className="mt-2 rounded bg-black px-3 py-1 text-white disabled:opacity-40"
        >
          {sending ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="mt-2 text-sm">
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="underline">
            Regístrate
          </Link>
        </p>
      </form>
    </main>
  );
}
