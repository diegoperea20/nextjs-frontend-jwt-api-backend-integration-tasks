"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { exchangeGoogleCode } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function GoogleCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const { refreshUser } = useAuth();

  useEffect(() => {
    const processCallback = async () => {
      try {
        // Verificar si hay un código en la URL (sistema seguro)
        const code = searchParams.get("code");

        if (code) {
          // Intercambiar el código por el token JWT de forma segura
          await exchangeGoogleCode(code);
          await refreshUser();
          router.push("/dashboard");
        } else {
          // Verificar si hay un error
          const errorParam = searchParams.get("error");
          if (errorParam) {
            let errorMessage = "Error al autenticarse con Google";
            
            if (errorParam === "no_email") {
              errorMessage = "No se pudo obtener el email de Google. Por favor, asegúrate de otorgar los permisos necesarios.";
            } else if (errorParam === "auth_failed") {
              errorMessage = "Error en la autenticación. Por favor, inténtalo de nuevo.";
            }
            
            setError(errorMessage);
          } else {
            setError("No se recibió código de autenticación");
          }
        }
      } catch (err) {
        console.error("Error en callback de Google:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Error al procesar la autenticación de Google"
        );
      } finally {
        setLoading(false);
      }
    };

    processCallback();
  }, [searchParams, router, refreshUser]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="mb-4">
            <svg
              className="mx-auto h-12 w-12 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-black dark:text-white mb-2">
            Error de Autenticación
          </h2>
          <p className="text-red-600 dark:text-red-400 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Procesando autenticación de Google...
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
            Por favor espera, esto puede tomar unos segundos
          </p>
        </div>
      </div>
    );
  }

  return null;
}
