import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="container-x grid min-h-[60vh] place-items-center text-center">
        <div>
          <p className="t-section">مشکلی پیش آمد</p>
          <p className="t-body mt-3 text-mute">صفحه را دوباره بارگذاری کنید.</p>
          <button className="btn btn-solid mt-8" onClick={() => location.reload()}>بارگذاری دوباره</button>
        </div>
      </div>
    );
  }
}
