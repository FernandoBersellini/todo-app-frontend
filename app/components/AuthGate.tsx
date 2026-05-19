"use client";

import { useAuth } from "@/app/hooks/useAuth";
import { LoginForm } from "./LoginForm";
import { TodoApp } from "./TodoApp";

export function AuthGate() {
  const { isAuthenticated } = useAuth();
  console.log("isAuthenticated", isAuthenticated);
  return isAuthenticated ? <TodoApp /> : <LoginForm />;
}
