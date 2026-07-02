"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru">
      <body>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif", padding: "1rem" }}>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: "2rem", fontWeight: "900", color: "#0f172a", marginBottom: "0.5rem" }}>
              Что-то пошло не так
            </h1>
            <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
              Произошла ошибка. Попробуйте обновить страницу.
            </p>
            <button
              onClick={reset}
              style={{
                backgroundColor: "#059669",
                color: "white",
                border: "none",
                padding: "0.75rem 2rem",
                borderRadius: "0.75rem",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Попробовать снова
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
