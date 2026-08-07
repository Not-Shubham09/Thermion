import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  modelPath?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ModelErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('================================================');
    console.error('❌ MODEL LOADING FAILURE DETECTED');
    console.error('================================================');
    console.error('• Model Path:', this.props.modelPath || '/models/tesla_cybertruck_optimized.glb');
    console.error('• Error Message:', error.message);
    console.error('• Error Stack:', error.stack);
    console.error('• Component Stack:', errorInfo.componentStack);
    console.error('================================================');
  }

  public render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

export default ModelErrorBoundary;
