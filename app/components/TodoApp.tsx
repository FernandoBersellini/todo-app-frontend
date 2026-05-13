"use client";

import { useTodos } from "@/app/hooks/useTodos";
import { CreateTodoForm } from "./CreateTodoForm";
import { TodoList } from "./TodoList";

export function TodoApp() {
  const { todos, addTodo, toggleTodo, updateTodo, deleteTodo } = useTodos();


  return (
    <div className="flex flex-col gap-8">
      <CreateTodoForm onCreate={addTodo} />
      <TodoList
        todos={todos}
        onToggle={toggleTodo}
        onUpdate={updateTodo}
        onDelete={deleteTodo}
      />
    </div>
  );
}
