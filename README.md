# Frontend Next.js - Integración con Backend JWT API tasks

[English version](https://github.com/diegoperea20/nextjs-frontend-jwt-api-backend-integration-tasks/tree/taskenglish)

Este es el frontend Next.js que se integra con la API REST de Backend que utiliza autenticación JWT y OAuth de Google ,donde se crean tareas y se pueden ver las tareas de un usuario.

<p align="center">
  <img src="README-images/sigin.png" alt="Step1">
</p>

<p align="center">
  <img src="README-images/signup.png" alt="Step2">
</p>

<p align="center">
  <img src="README-images/user1home.png" alt="Step3">
</p>


<p align="center">
  <img src="README-images/tasks.png" alt="Step4">
</p>

<p align="center">
  <img src="README-images/createTask.png" alt="Step5">
</p>

<p align="center">
  <img src="README-images/taskget.png" alt="Step6">
</p>

<p align="center">
  <img src="README-images/same.png" alt="Step7">
</p>
<p align="center">
  <img src="README-images/countPeopleTiltle.png" alt="Step8">
</p>

<p align="center">
  <img src="README-images/peopleSameTitle.png" alt="Step9">
</p>



## 📋 Requisitos Previos

- Node.js 18 o superior
- npm o yarn
- Backend Flask ejecutándose en `http://localhost:5000`

## 🚀 Instalación

1. **Navegar al directorio del proyecto**

```bash
cd nextfrontend
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

Crea un archivo `.env.local` en la raíz del proyecto:

```env
BACKEND_URL=http://localhost:5000
```

## 🏃 Ejecutar la aplicación

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🔑 Funcionalidades

### Autenticación JWT

- **Registro**: Crea una nueva cuenta con username y password
- **Login**: Inicia sesión con credenciales existentes
- **Token Management**: El token JWT se almacena automáticamente en cookies seguras
- **Rutas Protegidas**: El dashboard solo es accesible para usuarios autenticados

### Autenticación Google OAuth

- **Login con Google**: Botón para iniciar sesión con Google
- **Callback Automático**: Maneja automáticamente el callback de Google y guarda el token
- **Redirección**: Redirige automáticamente al dashboard después de autenticarse

### Rutas

- `/` - Página de login/registro
- `/dashboard` - Dashboard protegido (requiere autenticación)
- `/auth/google/callback` - Callback de Google OAuth

## 🛠️ Uso de la API

El servicio de API (`src/lib/api.ts`) proporciona las siguientes funciones:

```typescript
// Registro
await register(username, password);

// Login
await login(username, password);

// Login con Google (redirige a Google)
loginWithGoogle();

// Obtener perfil del usuario
await getProfile();

// Acceder a ruta protegida
await getProtectedData();

// Cerrar sesión
logout();
```

## 🔒 Manejo de Autenticación

El token JWT se almacena en cookies seguras (httpOnly) y se incluye automáticamente en todas las peticiones a rutas protegidas mediante el header `Authorization: Bearer <token>`. Las cookies son gestionadas server-side para mayor seguridad.

El `AuthContext` proporciona:

- `user`: Datos del usuario actual
- `loading`: Estado de carga
- `isAuthenticated`: Boolean que indica si el usuario está autenticado
- `refreshUser`: Función para actualizar los datos del usuario

## 🎨 Estilos

La aplicación utiliza Tailwind CSS con soporte para modo oscuro. Los estilos están configurados en `src/app/globals.css`.



## 📝 Notas

- El token JWT se almacena en cookies seguras (httpOnly), lo que previene acceso desde JavaScript y ataques XSS. Las cookies persisten entre recargas de página y son gestionadas server-side.
- Las rutas protegidas redirigen automáticamente al login si el usuario no está autenticado
- El callback de Google maneja automáticamente el token y redirige al dashboard


### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)