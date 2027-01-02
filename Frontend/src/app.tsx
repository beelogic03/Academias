import { useEffect } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { ArrowRight, UserRound } from "lucide-react";
import { Button } from "./components/ui/button";
import { EnrollmentPage } from "./pages/enrollment";
import { FamilyPage } from "./pages/family";
import { HomePage } from "./pages/home";
import { SitePage } from "./pages/site";

function RoutePosition() {
  const { pathname, hash, key } = useLocation();
  const anchorNavigation = hash ? key : pathname;
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        target?.scrollIntoView({ block: "start" });
        target?.focus({ preventScroll: true });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, anchorNavigation]);
  return null;
}

function Header() {
  const { pathname, hash } = useLocation();
  const familyActive = pathname === "/familia" || pathname === "/matricula";
  return (
    <header className="site-header">
      <div className="wrap masthead">
        <Link className="brand" to="/" aria-label="NG Natación, inicio">NG Natación</Link>
        <nav className="public-nav" aria-label="Navegación principal">
          <Link to="/" aria-current={pathname === "/" && !hash ? "page" : undefined}>Inicio</Link>
          <Link to="/#clases" aria-current={pathname === "/" && (hash === "#clases" || hash === "#horarios") ? "location" : undefined}>Clases</Link>
          <Link to="/sedes/guapiles" aria-current={pathname.startsWith("/sedes") ? "location" : undefined}>Sedes</Link>
          <Link to="/#conoce-ng" aria-current={pathname === "/" && hash === "#conoce-ng" ? "location" : undefined}>Conocé NG</Link>
        </nav>
        <Button asChild variant="outline" className="account-button">
          <NavLink to="/familia" className={familyActive ? "account-active" : undefined}>
            <UserRound aria-hidden="true" /> Mi cuenta
          </NavLink>
        </Button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div><Link className="brand" to="/">NG Natación</Link><p>Guápiles · Siquirres · Cariari</p></div>
        <nav aria-label="Navegación del pie de página">
          <Link to="/#clases">Clases y horarios</Link>
          <Link to="/#conoce-ng">Conocé NG</Link>
          <Link to="/familia">Mi cuenta</Link>
        </nav>
        <p className="footer-note">Demostración con contenido e imágenes ilustrativas. No realiza reservas ni pagos reales.</p>
      </div>
    </footer>
  );
}

export function NotFound() {
  return (
    <main className="wrap page-space" id="contenido" tabIndex={-1}>
      <h1>No encontramos esa página</h1>
      <p className="page-intro">Podés volver al inicio para consultar las sedes, las clases y la cuenta familiar.</p>
      <Button asChild><Link to="/">Ir al inicio <ArrowRight aria-hidden="true" /></Link></Button>
    </main>
  );
}

export function App() {
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <RoutePosition />
      <Header />
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="/sedes/:siteId" element={<SitePage />} />
        <Route path="/familia" element={<FamilyPage />} />
        <Route path="/matricula" element={<EnrollmentPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
