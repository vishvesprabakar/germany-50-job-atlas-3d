import { Component } from 'react';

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
        <div className="flex min-h-[420px] items-center justify-center rounded-lg border border-rule bg-surfaceAlt p-8 text-center">
          <div className="max-w-sm">
            <p className="font-serif text-2xl text-ink">3D Map unavailable</p>
            <p className="mt-2 text-sm text-inkSecondary">
              WebGL could not start on this device. All 50 job websites remain available in List view.
            </p>
            {this.props.onSwitchToList && (
              <button
                type="button"
                onClick={this.props.onSwitchToList}
                className="mt-4 inline-flex items-center rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forestHover"
              >
                Switch to List view
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
