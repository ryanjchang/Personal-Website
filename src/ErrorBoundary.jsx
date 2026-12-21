import { Component } from "react";
import { APP_ERROR_MESSAGE, COLORS, FONT_FAMILIES } from "./notebook/constants";

// Catches a crash anywhere in the site while rendering, so the visitor sees a short
// message and a reload button on the paper background instead of a blank page.
// The error itself still reaches the console.

const fallbackStyle = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "16px",
  padding: "24px",
  boxSizing: "border-box",
  background: COLORS.background,
  color: COLORS.ink,
  colorScheme: "light",
  fontFamily: FONT_FAMILIES.text,
  textAlign: "center",
};

const reloadButtonStyle = {
  padding: "8px 20px",
  border: `1px solid ${COLORS.ink}`,
  borderRadius: "6px",
  background: "none",
  color: COLORS.ink,
  font: "inherit",
  cursor: "pointer",
};

export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("The site crashed while rendering:", error, errorInfo.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" style={fallbackStyle}>
        <p style={{ margin: 0 }}>{APP_ERROR_MESSAGE.heading}</p>
        <button type="button" style={reloadButtonStyle} onClick={() => window.location.reload()}>
          {APP_ERROR_MESSAGE.reloadLabel}
        </button>
      </div>
    );
  }
}
