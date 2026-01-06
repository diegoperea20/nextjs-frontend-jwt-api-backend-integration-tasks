/**
 * Servicio de API para comunicarse con el backend Flask
 */

// La URL de la API ahora es relativa gracias a Next.js Rewrites.
// Esto permite que el BACKEND_URL real permanezca privado en el servidor.
const API_URL = "";

// Cookie configuration for secure JWT storage
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: "/",
};

export interface User {
  id: number;
  username: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  user: User;
}

export interface RegisterResponse {
  message: string;
  access_token: string;
  user: User;
}

export interface ProtectedResponse {
  message: string;
  user: User;
}

export interface Task {
  id?: number;
  user: string;
  title: string;
  description?: string;
  created_at?: string;
}

export interface TaskResponse {
  results?: Task[];
  message?: string;
}

/**
 * Guarda el token JWT en una cookie segura (server-side)
 */
export const setToken = async (token: string): Promise<void> => {
  try {
    await fetch("/api/auth/cookie", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, action: "set" }),
    });
  } catch (error) {
    console.error("Error setting token cookie:", error);
    throw error;
  }
};

/**
 * Obtiene el token JWT desde cookies (server-side)
 */
export const getToken = async (): Promise<string | null> => {
  try {
    const response = await fetch("/api/auth/cookie", {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data.token || null;
  } catch (error) {
    console.error("Error getting token from cookie:", error);
    return null;
  }
};

/**
 * Elimina el token JWT de las cookies (server-side)
 */
export const removeToken = async (): Promise<void> => {
  try {
    await fetch("/api/auth/cookie", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove" }),
    });
  } catch (error) {
    console.error("Error removing token cookie:", error);
    throw error;
  }
};

/**
 * Obtiene los headers con el token de autorización
 */
const getAuthHeaders = async (): Promise<HeadersInit> => {
  const token = await getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
};

/**
 * Registra un nuevo usuario
 */
export const register = async (
  username: string,
  password: string
): Promise<RegisterResponse> => {
  const response = await fetch(`${API_URL}/api/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al registrar usuario");
  }

  const data = await response.json();
  await setToken(data.access_token);
  return data;
};

/**
 * Inicia sesión con username y password
 */
export const login = async (
  username: string,
  password: string
): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/api/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al iniciar sesión");
  }

  const data = await response.json();
  await setToken(data.access_token);
  return data;
};

/**
 * Inicia sesión con Google OAuth
 */
export const loginWithGoogle = (): void => {
  window.location.href = `${API_URL}/api/login/google`;
};

/**
 * Intercambia un código temporal por un token JWT (para Google OAuth)
 */
export const exchangeGoogleCode = async (
  code: string
): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/api/auth/google/exchange`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.error || "Error al intercambiar código de autenticación"
    );
  }

  const data = await response.json();
  await setToken(data.access_token);
  return data;
};

/**
 * Obtiene el perfil del usuario autenticado
 */
export const getProfile = async (): Promise<ProtectedResponse> => {
  const response = await fetch(`${API_URL}/api/user/profile`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al obtener perfil");
  }

  return await response.json();
};

/**
 * Accede a una ruta protegida
 */
export const getProtectedData = async (): Promise<ProtectedResponse> => {
  const response = await fetch(`${API_URL}/api/protected`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al acceder a la ruta protegida");
  }

  return await response.json();
};

/**
 * Cierra sesión
 */
export const logout = async (): Promise<void> => {
  await removeToken();
  window.location.href = "/";
};

/**
 * Crea una nueva tarea
 */
export const createTask = async (
  task: Omit<Task, "id" | "created_at">
): Promise<Task> => {
  const response = await fetch(`${API_URL}/api/tasks`, {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al crear tarea");
  }

  return await response.json();
};

/**
 * Obtiene todas las tareas
 */
export const getAllTasks = async (): Promise<Task[]> => {
  const response = await fetch(`${API_URL}/api/tasks`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al obtener tareas");
  }

  return await response.json();
};

/**
 * Obtiene todas las tareas de un usuario
 */
export const getTasksByUser = async (user: string): Promise<Task[]> => {
  const response = await fetch(`${API_URL}/api/tasks/user/${user}`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al obtener tareas del usuario");
  }

  return await response.json();
};

/**
 * Obtiene una tarea por ID
 */
export const getTaskById = async (id: number, user: string): Promise<Task> => {
  const response = await fetch(
    `${API_URL}/api/tasks/${id}?user=${encodeURIComponent(user)}`,
    {
      method: "GET",
      headers: await getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al obtener tarea");
  }

  return await response.json();
};

/**
 * Actualiza una tarea
 */
export const updateTask = async (
  id: number,
  task: Partial<Task>
): Promise<Task> => {
  const response = await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "PUT",
    headers: await getAuthHeaders(),
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al actualizar tarea");
  }

  return await response.json();
};

/**
 * Elimina una tarea
 */
export const deleteTask = async (id: number): Promise<Task> => {
  const response = await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al eliminar tarea");
  }

  return await response.json();
};

/**
 * Elimina todas las tareas de un usuario
 */
export const deleteAllTasksByUser = async (user: string): Promise<Task[]> => {
  const response = await fetch(`${API_URL}/api/tasks/user/${user}/deleteall`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al eliminar todas las tareas");
  }

  return await response.json();
};

/**
 * Obtiene el conteo de usuarios con los mismos títulos
 */
export const getCountSameTitles = async (
  user: string
): Promise<TaskResponse> => {
  const response = await fetch(`${API_URL}/api/tasks/countsames/${user}`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al obtener conteo de títulos");
  }

  return await response.json();
};

/**
 * Obtiene los emails de usuarios con los mismos títulos
 */
export const getEmailsSameTitles = async (
  user: string
): Promise<TaskResponse> => {
  const response = await fetch(`${API_URL}/api/tasks/countsame/${user}`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error al obtener emails de títulos");
  }

  return await response.json();
};
