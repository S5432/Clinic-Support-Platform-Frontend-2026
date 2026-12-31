import { Component } from "react";
import Button from "./ui/Button.jsx";

// Catches render-time crashes so a bug in one screen never leaves a blank page.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    // Hook up your error tracker here (Sentry, etc.). Never log tokens or form values.
    console.error("Unhandled UI error", error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="splash">
        <div className="glass card splash__card" role="alert">
          <h1 className="card__title">Something went wrong</h1>
          <p className="card__desc">
            The page hit an unexpected error. Reloading usually fixes it.
          </p>
          <Button block onClick={() => window.location.reload()}>
            Reload the page
          </Button>
        </div>
      </div>
    );
  }
}
