import React, { Component, ErrorInfo, ReactNode } from 'react';
import { FallbackCar } from './FallbackCar';

interface Props {
  children: ReactNode;
  scrollProgress?: number;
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
    console.error('=== 3D MODEL LOADING FAILURE DETECTED ===');
    console.error('Model Path:', this.props.modelPath || '/models/tesla_cybertruck_optimized.glb');
    console.error('Error Message:', error.message);
    console.error('Error Stack:', error.stack);
    console.error('Component Stack:', errorInfo.componentStack);
    console.warn('-> Switched rendering pipeline seamlessly to FallbackCar procedural model.');
  }

  public render() {
    if (this.state.hasError) {
      return <FallbackCar scrollProgress={this.props.scrollProgress || 0} />;
    }

    return this.props.children;
  }
}

export default ModelErrorBoundary;
