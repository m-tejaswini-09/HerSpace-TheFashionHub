import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="*"
          element={
            <main className="min-h-screen bg-[#FCFBF9] text-[#231C1E] flex flex-col items-center justify-center p-8 text-center">
              <h1 className="text-4xl font-serif font-semibold">HerSpace Frontend</h1>
              <p className="text-sm text-[#5C5053] mt-2 max-w-md">
                Standalone React + Vite + Axios client configured for the Java 25 Spring Boot API at{' '}
                <code className="font-mono">{import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}</code>.
                See the root README.md for copying shared pages from src/ when deploying standalone.
              </p>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
