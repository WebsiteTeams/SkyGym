import { LoginForm, type DemoCredentials } from "./LoginForm";

/**
 * Demo credentials are shown (with a click-to-fill button) only in development, or when a deployment
 * explicitly opts in with SHOW_DEMO_LOGIN=true. On a real live site they are never sent to the browser.
 */
function demoCredentials(): DemoCredentials | null {
  const enabled = process.env.NODE_ENV !== "production" || process.env.SHOW_DEMO_LOGIN === "true";
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  return enabled && email && password ? { email, password } : null;
}

export default function AdminLoginPage() {
  return <LoginForm demo={demoCredentials()} />;
}
