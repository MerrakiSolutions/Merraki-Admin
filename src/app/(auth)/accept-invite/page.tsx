import { Suspense } from "react";
import AcceptInvitePage from "./AcceptInvitePage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AcceptInvitePage />
    </Suspense>
  );
}