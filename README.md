# Next.js Frontend - Integration with Backend JWT API

This is a Next.js frontend that integrates with a Backend REST API using JWT authentication and Google OAuth, for a task creation application.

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

## 📋 Prerequisites

- Node.js 18 or higher
- npm or yarn
- Flask backend running at `http://localhost:5000`

## 🚀 Installation

1. **Navigate to the project directory**

```bash
cd nextfrontend
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

Create a `.env.local` file in the project root:

```env
BACKEND_URL=http://localhost:5000
```

## 🏃 Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔑 Features

### JWT Authentication

- **Registration**: Create a new account with username and password
- **Login**: Sign in with existing credentials
- **Token Management**: JWT token is automatically stored in secure cookies
- **Protected Routes**: Dashboard is only accessible to authenticated users

### Google OAuth Authentication

- **Google Login**: Button to sign in with Google
- **Automatic Callback**: Automatically handles Google OAuth callback and saves the token
- **Redirection**: Automatically redirects to dashboard after authentication

### Routes

- `/` - Login/Registration page
- `/dashboard` - Protected dashboard (requires authentication)
- `/auth/google/callback` - Google OAuth callback

## 🛠️ API Usage

The API service (`src/lib/api.ts`) provides the following functions:

```typescript
// Register
await register(username, password);

// Login
await login(username, password);

// Login with Google (redirects to Google)
loginWithGoogle();

// Get user profile
await getProfile();

// Access protected route
await getProtectedData();

// Logout
logout();
```

## 🔒 Authentication Management

The JWT token is stored in secure httpOnly cookies and is automatically included in all requests to protected routes via the `Authorization: Bearer <token>` header. Cookies are managed server-side for enhanced security.

The `AuthContext` provides:

- `user`: Current user data
- `loading`: Loading state
- `isAuthenticated`: Boolean indicating if the user is authenticated
- `refreshUser`: Function to refresh user data

## 🎨 Styles

The application uses Tailwind CSS with dark mode support. Styles are configured in `src/app/globals.css`.

## 📝 Notes

- The JWT token is stored in secure httpOnly cookies, which prevents access from JavaScript and XSS attacks. Cookies persist between page reloads and are managed server-side.
- Protected routes automatically redirect to login if the user is not authenticated
- The Google callback automatically handles the token and redirects to the dashboard

### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)
