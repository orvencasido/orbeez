import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Auth } from "./Auth";
import { App } from "./App";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
const client = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>
      <Auth>{(id, name) => <App key={id} id={id} name={name} />}</Auth>
    </BrowserRouter>
  </QueryClientProvider>,
);
