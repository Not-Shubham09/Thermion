import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ModelErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Failed to load 3D vehicle model' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('=== 3D MODEL LOAD ERROR ===', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div className="w-80 p-6 rounded-3xl bg-white/95 border border-red-200 shadow-2xl backdrop-blur-2xl text-center space-y-3 text-slate-900 pointer-events-none">
            <div className="flex items-center justify-center space-x-2 text-red-500">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">MODEL LOAD NOTICE</span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              3D preview unavailable: {this.state.errorMessage}
            </p>
          </div>
        </Html>
      );
    }

    return this.props.children;
  }
}

export default ModelErrorBoundary;
