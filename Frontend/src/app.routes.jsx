import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";
import Protected from "./features/auth/components/Protected";

const Login = lazy(() => import("./features/auth/pages/login"));
const Register = lazy(() => import("./features/auth/pages/register"));
const Home = lazy(() => import("./features/interview/pages/Home"));
const Interview = lazy(() => import("./features/interview/pages/Interview"));

const routeFallback = (
    <main className="loading-screen" role="status" aria-label="Loading page">
        <div className="loading-spinner"></div>
        <p>Loading PrepPilot...</p>
    </main>
);

const withSuspense = (element) => (
    <Suspense fallback={routeFallback}>
        {element}
    </Suspense>
);

export const router = createBrowserRouter([
    {
        path: "/login",
        element: withSuspense(<Login />)
    },
    {
        path: "/register",
        element: withSuspense(<Register />)
    },
    {
        path: "/",
        element: withSuspense(<Protected><Home /></Protected>)
    },
    {
        path: "/interview/:interviewId",
        element: withSuspense(<Protected><Interview /></Protected>)
    }
])