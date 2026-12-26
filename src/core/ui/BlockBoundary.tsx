import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "./ErrorState";

export interface BlockBoundaryProps {
  children: ReactNode;
  /** The title of the message in the place of the block. */
  title: string;
  body?: string;
  /** Called once per error, for example to report it. */
  onError?: (error: unknown, info: ErrorInfo) => void;
}

interface State {
  failed: boolean;
}

/**
 * An error in one part of a page stays in that part (I01-I03 5): the block shows ErrorState with
 * Probeer het opnieuw, and the rest of the page keeps working.
 */
export class BlockBoundary extends Component<BlockBoundaryProps, State> {
  override state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  private retry = () => this.setState({ failed: false });

  override render() {
    if (this.state.failed)
      return (
        <ErrorState
          title={this.props.title}
          body={this.props.body}
          onRetry={this.retry}
        />
      );
    return this.props.children;
  }
}
