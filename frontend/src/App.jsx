import { useState } from "react";
import "./App.css";
import AddAcademy from "./components/AddAcademy";
import AcademyList from "./components/AcademyList";
import AcademyDetail from "./components/AcademyDetail";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="navbar navbar-dark">
          <div className="container">
            <span className="navbar-brand">🏆 Sports Connect</span>
            <span className="navbar-pill">Local academies, faster choices</span>
          </div>
        </nav>

        <main className="app-main">
          <section className="app-hero text-center">
            <div className="hero-copy">
              <h1>Discover local academies for every sport</h1>
              <p>
                Browse, add, and filter sports academies with modern search and
                live stats in a polished responsive interface.
              </p>
              <div className="hero-actions">
                <span className="hero-badge">Fast registration</span>
                <span className="hero-badge">Live search</span>
                <span className="hero-badge">Sorted results</span>
              </div>
            </div>
          </section>

          <div className="container">
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <AddAcademy onAdded={handleRefresh} />
                    <AcademyList refreshTrigger={refreshKey} />
                  </>
                }
              />
              <Route path="/academies/:id" element={<AcademyDetail />} />
            </Routes>
          </div>
        </main>

        <footer className="app-footer text-center">
          <div className="container">
            <hr />
            <p>Sports Connect © 2026</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;