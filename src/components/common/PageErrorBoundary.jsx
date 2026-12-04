import React from 'react';

export default class PageErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="status-page" role="alert">
      <h1>This page couldn’t load.</h1>
      <p>Please check your connection and try again.</p>
      <button className="button-primary" onClick={() => window.location.reload()}>Reload page</button>
      <a className="underlined-link" href="/">Back to home</a>
    </main>;
  }
}
