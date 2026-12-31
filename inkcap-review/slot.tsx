import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "@fungi.computer/agar/query";
import { Toaster } from "@fungi.computer/caps/components/toaster";
import "./src/inkcap.css";
import "@fungi.computer/caps/fonts.css";
import { InkcapRepositoryApp } from "./src/InkcapRepositoryApp.js";
import { createRepositoryFixture } from "./workbench/repository-fixture.js";
const fixture = createRepositoryFixture();
fixture.installKeys(document.body);
createRoot(document.getElementById("inkcap-root")!).render(
  <QueryClientProvider client={createQueryClient()}>
    <Toaster />
    <InkcapRepositoryApp
      connection={fixture.connection}
      repository="field-notes"
      initialBranch="main"
      initialPath="src/garden.ts"
      openRequestId="test-slot"
      transport={(method, input) =>
        ["files.read", "files.save", "files.discard", "files.sync"].includes(
          method,
        )
          ? window.trialRequest(method, input)
          : fixture.request(method, input)
      }
    />
  </QueryClientProvider>,
);
