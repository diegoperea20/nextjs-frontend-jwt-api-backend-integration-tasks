/**
 * API service to communicate with the Flask backend
 */

// The API URL is now relative thanks to Next.js Rewrites.
// This keeps the actual BACKEND_URL private on the server.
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
 * Gets the JWT token from cookies (server-side)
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
 * Removes the JWT token from cookies (server-side)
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
 * Gets headers with the authorization token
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
 * Registers a new user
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
    throw new Error(error.error || "Error registering user");
  }

  const data = await response.json();
  await setToken(data.access_token);
  return data;
};

/**
 * Logs in with username and password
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
    throw new Error(error.error || "Error logging in");
  }

  const data = await response.json();
  await setToken(data.access_token);
  return data;
};

/**
 * Logs in with Google OAuth
 */
export const loginWithGoogle = (): void => {
  window.location.href = `${API_URL}/api/login/google`;
};

/**
 * Exchanges a temporary code for a JWT token (for Google OAuth)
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
    throw new Error(error.error || "Error exchanging authentication code");
  }

  const data = await response.json();
  await setToken(data.access_token);
  return data;
};

/**
 * Gets the authenticated user's profile
 */
export const getProfile = async (): Promise<ProtectedResponse> => {
  const response = await fetch(`${API_URL}/api/user/profile`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error getting profile");
  }

  return await response.json();
};

/**
 * Accesses a protected route
 */
export const getProtectedData = async (): Promise<ProtectedResponse> => {
  const response = await fetch(`${API_URL}/api/protected`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error accessing protected route");
  }

  return await response.json();
};

/**
 * Logs out
 */
export const logout = async (): Promise<void> => {
  await removeToken();
  window.location.href = "/";
};

/**
 * Creates a new task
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
    throw new Error(error.error || "Error creating task");
  }

  return await response.json();
};

/**
 * Gets all tasks
 */
export const getAllTasks = async (): Promise<Task[]> => {
  const response = await fetch(`${API_URL}/api/tasks`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error getting tasks");
  }

  return await response.json();
};

/**
 * Gets all tasks for a user
 */
export const getTasksByUser = async (user: string): Promise<Task[]> => {
  const response = await fetch(`${API_URL}/api/tasks/user/${user}`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error getting tasks for user");
  }

  return await response.json();
};

/**
 * Gets a task by ID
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
    throw new Error(error.error || "Error getting task");
  }

  return await response.json();
};

/**
 * Updates a task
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
    throw new Error(error.error || "Error updating task");
  }

  return await response.json();
};

/**
 * Deletes a task
 */
export const deleteTask = async (id: number): Promise<Task> => {
  const response = await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error deleting task");
  }

  return await response.json();
};

/**
 * Deletes all tasks for a user
 */
export const deleteAllTasksByUser = async (user: string): Promise<Task[]> => {
  const response = await fetch(`${API_URL}/api/tasks/user/${user}/deleteall`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Error deleting all tasks for user");
  }

  return await response.json();
};

/**
 * Gets the count of users with the same titles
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
    throw new Error(error.error || "Error getting count of same titles");
  }

  return await response.json();
};

/**
 * Gets emails of users with the same titles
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
