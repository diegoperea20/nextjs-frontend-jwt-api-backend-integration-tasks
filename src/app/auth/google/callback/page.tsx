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
        // Check if there's a code in the URL (secure system)
        const code = searchParams.get("code");

        if (code) {
          // Exchange the code for a JWT token securely
          await exchangeGoogleCode(code);
          await refreshUser();
          router.push("/dashboard");
        } else {
          // Check for errors
          const errorParam = searchParams.get("error");
          if (errorParam) {
            let errorMessage = "Error authenticating with Google";

            if (errorParam === "no_email") {
              errorMessage =
                "Could not get email from Google. Please make sure to grant the necessary permissions.";
            } else if (errorParam === "auth_failed") {
              errorMessage = "Authentication failed. Please try again.";
            }

            setError(errorMessage);
          } else {
            setError("No authentication code received");
          }
        }
      } catch (err) {
        console.error("Error in Google callback:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Error processing Google authentication"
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
            Authentication Error
          </h2>
          <p className="text-red-600 dark:text-red-400 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
          >
            Back to Home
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
            Processing Google authentication...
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
