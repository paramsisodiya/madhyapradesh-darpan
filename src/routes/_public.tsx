import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";

export const Route = createFileRoute("/_public")({
  component: PublicLayout,
});

function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
