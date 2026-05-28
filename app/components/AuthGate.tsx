"use client";

import { useAuth } from "@/app/hooks/useAuth";
import { LoginForm } from "./LoginForm";
import { TodoApp } from "./TodoApp";

export function AuthGate() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <TodoApp /> : <LoginForm />;
}
