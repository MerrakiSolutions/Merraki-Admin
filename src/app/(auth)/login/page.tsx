import { Suspense } from "react";
import LoginPage from "./LoginPage"; // move current file to LoginPage.tsx

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}