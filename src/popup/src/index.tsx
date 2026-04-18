import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { I18nextProvider } from "react-i18next";
import { Store } from "webext-redux";
import App from "./App";

import { Store as IStore } from "@hls-downloader/core/lib/store/configure-store";

import i18n from "./i18n";
import "./index.css";

(async () => {
  const store = new Store();

  await store.ready();

  const root = document.querySelector("#root");

  ReactDOM.createRoot(root!).render(
    <Provider store={store as IStore}>
      <I18nextProvider i18n={i18n}>
        <React.StrictMode>
          <App />
        </React.StrictMode>
      </I18nextProvider>
    </Provider>
  );
})();
