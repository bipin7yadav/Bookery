import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter as Router } from "react-router-dom";
import App from "./App";
import { StateProvider } from "./StateProvider";
import { ModalPortal, ToastPortal } from "./Portals";

ReactDOM.render(
	<React.StrictMode>
		<Router>
			<StateProvider>
				<ToastPortal />
				<ModalPortal />
				<App />
			</StateProvider>
		</Router>
	</React.StrictMode>,
	document.getElementById("root")
);
