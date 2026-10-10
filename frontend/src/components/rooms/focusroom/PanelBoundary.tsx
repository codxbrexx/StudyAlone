import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { captureException } from '@/lib/sentry';

interface Props {
  /** Shown in the fallback so the user knows which part of the room failed. */
  region: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * A region-scoped boundary for the Focus Room. The app-level ErrorBoundary replaces the
 * whole screen and navigates home, which is the wrong response to a chat render error —
 * a chat failure must not blank the group timer. This keeps the failure inside one panel
 * and offers a local retry, so the rest of the room stays live.
 */
export class PanelBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Focus Room ${this.props.region} failed:`, error, errorInfo);
    captureException(error, { componentStack: errorInfo.componentStack, region: this.props.region });
  }

  private handleRetry = () => this.setState({ hasError: false });

  public render() {
    if (this.state.hasError) {
      return (
        <div className="focusroom-glass rounded-[18px] p-5 flex flex-col items-center justify-center gap-3 text-center min-h-[140px]">
          <AlertTriangle className="w-5 h-5 text-white/40" aria-hidden="true" />
          <p className="text-[13px] text-white/70 font-medium">
            {this.props.region} couldn&apos;t load.
          </p>
          <button
            onClick={this.handleRetry}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
