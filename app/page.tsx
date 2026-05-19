import { AuthGate } from "./components/AuthGate";
import { Header } from "./components/Header";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-12 sm:py-16">
      <Header />
      <AuthGate />
    </main>
  );
}
