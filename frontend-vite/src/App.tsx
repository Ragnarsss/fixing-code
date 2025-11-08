import { AppProviders } from "./contexts/AppProviders";
import { Map } from "./components/Map/Map";
import { AppSidebar } from "./components/Sidebar/AppSidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "./components/ui/sidebar";
import "./App.css";

function App() {
  return (
    <AppProviders>
      <SidebarProvider>
        <div className="app-layout">
          <div className="app-sidebar-wrapper">
            <AppSidebar />
          </div>
          <SidebarInset className="app-main-content">
            <header className="app-header">
              <SidebarTrigger />
              <h1 className="app-header-title">
                Mapa Interactivo - Campus UCN
              </h1>
            </header>
            <main className="app-map-wrapper">
              <Map />
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </AppProviders>
  );
}

export default App;
