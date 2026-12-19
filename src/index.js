import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./store";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import axios from "axios";
import { logOut } from "./actions/userActions";

//REACT_APP_BASE_URL is Render,
//REACT_APP_BASE_URL1 is Cyclic
const { REACT_APP_BASE_URL1 } = process.env;
// axios.defaults.baseURL = "http://localhost:5000";
axios.defaults.baseURL = REACT_APP_BASE_URL1;
axios.defaults.withCredentials = true;
axios.defaults.headers.post["Content-Type"] = "application/json";

//The login has expired (after 7 days) or the user no longer exists.
//Requests without a token, like logging in, are not affected.
axios.interceptors.response.use(undefined, (error) => {
  const sentToken = error.config?.headers?.Authorization;
  if (error.response?.status === 401 && sentToken) {
    store.dispatch(logOut("Your login has expired. Please log in again."));
  }
  return Promise.reject(error);
});

const root = createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <App />
  </Provider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
