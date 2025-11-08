import React from "react";
import Map from "./components/Map/Map";
import AppProviders from "./components/AppProviders";
import "./App.css";

function App() {
  return (
    <AppProviders>
      <div className="App">
        <Map />
      </div>
    </AppProviders>
  );
}

export default App;
