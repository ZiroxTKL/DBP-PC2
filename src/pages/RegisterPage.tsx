import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, apiError } from '../api';
import type { User } from '../api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [apiErrorMsg, setApiErrorMsg] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiErrorMsg('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    let nextNameError = '';
    if (trimmedName.length === 0) {
      nextNameError = 'El nombre es obligatorio.';
    } else if (trimmedName.length > 100) {
      nextNameError = 'El nombre no puede superar los 100 caracteres.';
    }

    let nextEmailError = '';
    if (trimmedEmail.length === 0) {
      nextEmailError = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextEmailError = 'Ingresa un correo electrónico válido.';
    }

    let nextPasswordError = '';
    if (password.length < 8 || password.length > 72) {
      nextPasswordError = 'La contraseña debe tener entre 8 y 72 caracteres.';
    }

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextNameError || nextEmailError || nextPasswordError) {
      return;
    }

    setSending(true);
    try {
      const res = await api.post<User>('/auth/register', {
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      if (res.status === 201) {
        navigate('/login');
      }
    } catch (err) {
      const { code, message } = apiError(err);
      if (code === 'EMAIL_EXISTS') {
        setApiErrorMsg(message || 'El correo ya está registrado.');
      } else {
        setApiErrorMsg(message);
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
        <h1 className="text-xl font-bold">Crear cuenta</h1>

        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <input
          id="name"
          type="text"
          required
          minLength={1}
          maxLength={100}
          pattern=".*\S.*"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setNameError('');
          }}
          className="rounded border p-2"
        />
        {nameError && <p className="text-sm text-red-600">{nameError}</p>}

        <label htmlFor="email" className="text-sm font-medium">
          Correo electrónico
        </label>
        <input
          id="email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailError('');
          }}
          className="rounded border p-2"
        />
        {emailError && <p className="text-sm text-red-600">{emailError}</p>}

        <label htmlFor="password" className="text-sm font-medium">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setPasswordError('');
          }}
          className="rounded border p-2"
        />
        {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}

        {apiErrorMsg && <p className="text-sm text-red-600">{apiErrorMsg}</p>}

        <button
          type="submit"
          disabled={sending}
          className="mt-2 rounded bg-black px-3 py-1 text-white disabled:opacity-40"
        >
          {sending ? 'Registrando...' : 'Registrarse'}
        </button>

        <p className="mt-2 text-sm">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="underline">
            Inicia sesión
          </Link>
        </p>
      </form>
    </main>
  );
}
