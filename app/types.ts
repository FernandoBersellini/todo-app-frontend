/**
 * Todo type - matches backend API response
 * Best practice: Define types based on API contracts
 */
export type Todo = {
  id: string;
  title: string;
  description?: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt?: string;
};
