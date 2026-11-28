import { createFileRoute } from "@tanstack/react-router";
import RoundPage from "@/components/round/RoundPage";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <section className="space-y-6">
      <h1 className="text-4xl font-bold">Fallacy Hunter</h1>
      <RoundPage />
    </section>
  );
}
