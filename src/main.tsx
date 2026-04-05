import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import { TransactionProvider } from "./context/TransactionContext";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <TransactionProvider>
      <App />
    </TransactionProvider>
  </BrowserRouter>,
);
