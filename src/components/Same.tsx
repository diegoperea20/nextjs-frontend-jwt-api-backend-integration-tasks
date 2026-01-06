"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  getCountSameTitles,
  getEmailsSameTitles,
  TaskResponse,
} from "@/lib/api";

interface CountResult {
  "Number of titles": number;
  title: string;
}

interface EmailResult {
  title: string;
  emails: string[];
}

export default function SameComponent() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState<"none" | "count" | "emails">("none");
  const [countData, setCountData] = useState<CountResult[]>([]);
  const [emailData, setEmailData] = useState<EmailResult[]>([]);
  const [message, setMessage] = useState("");

  const handleCountSameTitles = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    setMessage("");
    setView("count");
    setCountData([]);
    setEmailData([]);

    try {
      const response = await getCountSameTitles(user.username);
      if (response.message) {
        setMessage(response.message);
        setCountData([]);
      } else if (response.results && response.results.length > 0) {
        setCountData(response.results as CountResult[]);
        setMessage("");
      } else {
        setMessage("Ningún título coincide con otros usuarios.");
        setCountData([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching data");
      setView("none");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailsSameTitles = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    setMessage("");
    setView("emails");
    setCountData([]);
    setEmailData([]);

    try {
      const response = await getEmailsSameTitles(user.username);
      if (response.message) {
        setMessage(response.message);
        setEmailData([]);
      } else if (response.results && response.results.length > 0) {
        setEmailData(response.results as EmailResult[]);
        setMessage("");
      } else {
        setMessage("Ningún título coincide con otros usuarios.");
        setEmailData([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching data");
      setView("none");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-black dark:text-white">
              Same
            </h1>
            <div className="flex gap-3">
              <button
                onClick={() => router.push("/dashboard")}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => router.push("/tasks")}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
              >
                Task
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 rounded">
              {error}
            </div>
          )}

          <div className="mb-6 flex gap-3 flex-wrap">
            <button
              onClick={handleCountSameTitles}
              disabled={loading}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors disabled:opacity-50 font-semibold"
            >
              {loading && view === "count"
                ? "Loading..."
                : "Count People Same title"}
            </button>
            <button
              onClick={handleEmailsSameTitles}
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-colors disabled:opacity-50 font-semibold"
            >
              {loading && view === "emails"
                ? "Loading..."
                : "People same title"}
            </button>
          </div>

          {message && (
            <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900 border border-yellow-400 text-yellow-800 dark:text-yellow-200 rounded-md">
              <p className="font-semibold">{message}</p>
            </div>
          )}

          {view === "count" && countData.length > 0 && (
            <div className="overflow-x-auto">
              <h3 className="text-xl font-semibold mb-4">
                Shared Title Counts
              </h3>
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-zinc-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      View Title Counts
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Title
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-zinc-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {countData.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {item["Number of titles"]}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {item.title}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {view === "emails" && emailData.length > 0 && (
            <div className="overflow-x-auto">
              <h3 className="text-xl font-semibold mb-4">People same title</h3>
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-zinc-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Users
                    </th>
                  </tr>
                </thead>
              </table>
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <tbody className="bg-white dark:bg-zinc-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {emailData.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {item.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex flex-col gap-1">
                          {item.emails.map((email, emailIndex) => (
                            <span key={emailIndex}>{email}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
