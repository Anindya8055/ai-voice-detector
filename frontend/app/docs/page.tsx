export const metadata = { title: "API Documentation" };

export default function DocsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="mb-4 text-2xl font-bold tracking-tight">API Documentation</h1>
      <p className="mb-6 text-muted-foreground">
        The backend exposes an interactive Swagger UI and OpenAPI schema, generated automatically by FastAPI.
      </p>
      <div className="space-y-3">
        <a href={`${apiBase}/docs`} target="_blank" rel="noreferrer" className="block rounded-xl border border-border p-4 hover:bg-muted/40">
          <p className="font-medium">Swagger UI</p>
          <p className="text-sm text-muted-foreground">{apiBase}/docs</p>
        </a>
        <a href={`${apiBase}/redoc`} target="_blank" rel="noreferrer" className="block rounded-xl border border-border p-4 hover:bg-muted/40">
          <p className="font-medium">ReDoc</p>
          <p className="text-sm text-muted-foreground">{apiBase}/redoc</p>
        </a>
        <a href={`${apiBase}/openapi.json`} target="_blank" rel="noreferrer" className="block rounded-xl border border-border p-4 hover:bg-muted/40">
          <p className="font-medium">OpenAPI Schema (JSON)</p>
          <p className="text-sm text-muted-foreground">{apiBase}/openapi.json</p>
        </a>
      </div>
    </div>
  );
}
