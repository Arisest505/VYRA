import { Suspense } from "react";
import { ResultView } from "./result-view";

export default function PackResultPage(): React.ReactElement {
  return (
    <Suspense fallback={null}>
      <ResultView />
    </Suspense>
  );
}
