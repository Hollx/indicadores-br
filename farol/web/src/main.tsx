import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import App from "./App";
import { iniciarRota } from "./rota";
import "./tailwind.css";

iniciarRota();

const raiz = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// O HTML já vem pronto do build. Se o servidor devolver a página de outro endereço, desenha do zero.
const atual = window.location.pathname.replace(/(.)\/$/, "$1");
if (raiz.dataset.pagina === atual) hydrateRoot(raiz, app);
else {
  raiz.replaceChildren();
  createRoot(raiz).render(app);
}
