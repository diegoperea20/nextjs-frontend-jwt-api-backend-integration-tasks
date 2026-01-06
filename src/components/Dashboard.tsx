"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getProtectedData, logout } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [protectedData, setProtectedData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchProtectedData = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getProtectedData();
      setProtectedData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProtectedData();
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-black dark:text-white">
              Dashboard
            </h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>

          {user && (
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-md">
              <h2 className="text-xl font-semibold text-black dark:text-white mb-2">
                Información del Usuario
              </h2>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>ID:</strong> {user.id}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Username:</strong> {user.username}
              </p>
            </div>
          )}

          <div className="mb-6">
            <button
              onClick={() => router.push("/tasks")}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors font-semibold text-lg"
            >
              Create Task
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-black dark:text-white mb-4">
              Ruta Protegida (JWT)
            </h2>
            <button
              onClick={fetchProtectedData}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50 mb-4"
            >
              {loading ? "Cargando..." : "Obtener Datos Protegidos"}
            </button>

            {error && (
              <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 rounded">
                {error}
              </div>
            )}

            {protectedData && (
              <div className="p-4 bg-green-50 dark:bg-green-900 rounded-md">
                <p className="text-green-800 dark:text-green-200 font-semibold mb-2">
                  {protectedData.message}
                </p>
                <pre className="text-sm text-gray-700 dark:text-gray-300 overflow-auto">
                  {JSON.stringify(protectedData, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div className="p-4 bg-yellow-50 dark:bg-yellow-900 rounded-md">
            <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
              Estado de Autenticación
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              ✅ Autenticado con JWT
            </p>
            <p className="text-gray-700 dark:text-gray-300 text-sm mt-2">
              El token JWT está almacenado en cookies seguras y se envía
              automáticamente en cada petición a rutas protegidas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
