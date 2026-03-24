import { createBrowserRouter } from "react-router";
import { lazy, Suspense } from "react";
import { Root } from "./components/Root";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NotFound } from "./components/NotFound";

// Code-split each page — only loaded when user navigates to them
const Home = lazy(() => import("./components/Home").then(m => ({ default: m.Home })));
const Events = lazy(() => import("./components/Events").then(m => ({ default: m.Events })));
const Schedule = lazy(() => import("./components/Schedule").then(m => ({ default: m.Schedule })));
const Register = lazy(() => import("./components/Register").then(m => ({ default: m.Register })));

// Minimal fallback — matches site background, invisible transition
const PageFallback = () => (
  <div className="min-h-screen bg-[#0a0a0f]" aria-hidden="true" />
);

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<PageFallback />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    ErrorBoundary,
    children: [
      { index: true, element: withSuspense(Home), ErrorBoundary },
      { path: "events", element: withSuspense(Events), ErrorBoundary },
      { path: "schedule", element: withSuspense(Schedule), ErrorBoundary },
      { path: "register", element: withSuspense(Register), ErrorBoundary },
      { path: "*", Component: NotFound },
    ],
  },
]);
