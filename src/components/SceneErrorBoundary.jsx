import { Component } from 'react';
import { Layers } from 'lucide-react';

export class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-[#06110d] via-obsidian to-[#08130e]">
          <div className="glass-panel mx-4 max-w-md rounded-2xl p-6 text-center">
            <Layers className="mx-auto mb-3 h-7 w-7 text-brass" />
            <p className="font-display text-2xl text-alabaster">
              Spatial view unavailable
            </p>
            <p className="mt-2 text-sm text-sageMuted">
              WebGL could not initialize on this device. All 50 German job websites remain fully accessible below.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
