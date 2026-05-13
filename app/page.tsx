import { Header } from "./components/Header";
import { TodoApp } from "./components/TodoApp";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-12 sm:py-16">
      <Header />
      <TodoApp />
    </main>
  );
}
