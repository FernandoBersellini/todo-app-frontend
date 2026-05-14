"use client";

import type { ReactNode } from "react";
import { Component } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: (error: Error, retry: () => void) => ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

/**
 * Error boundary for catching and displaying errors
 * Best practice: Isolate error handling from component logic
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  retry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.retry);
      }

      return (
        <div className="rounded-3xl border border-red-900/60 bg-red-950/20 p-5">
          <h2 className="text-lg font-semibold text-red-300">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-red-400">{this.state.error.message}</p>
          <button
            onClick={this.retry}
            className="mt-4 h-9 rounded-xl border border-red-900/60 px-4 text-sm font-medium text-red-300 transition-colors hover:bg-red-950/40"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
