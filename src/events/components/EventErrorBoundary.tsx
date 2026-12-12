"use client";

import React from "react";

interface EventErrorBoundaryProps {
  children: React.ReactNode;
}

interface EventErrorBoundaryState {
  hasError: boolean;
}

/**
 * Failsafe boundary wrapping all seasonal/event overlays.
 * If an animation or theme component ever throws in an unsupported browser,
 * it silently disables the event layer so the main website keeps running untouched.
 */
export class EventErrorBoundary extends React.Component<
  EventErrorBoundaryProps,
  EventErrorBoundaryState
> {
  constructor(props: EventErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): EventErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[Events Engine] Isolated event layer error:", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}
