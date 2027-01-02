import { useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ScheduleList, SelectField } from "@/components/class-finder";
import { Button } from "@/components/ui/button";
import { courses, getCourse, getSite, sites, type CourseId, type SiteId } from "@/lib/demo";
import { useDemo } from "@/lib/demo-state";

function SiteContent({ siteId }: { siteId: SiteId }) {
  const [course, setCourse] = useState<CourseId>("infantil");
  const { data } = useDemo();
  const site = getSite(siteId)!;

  return (
    <main className="wrap page-space site-page" id="contenido" tabIndex={-1}>
      <Link className="back-link" to="/#sedes"><ArrowLeft aria-hidden="true" /> Todas las sedes</Link>
      <div className="site-title-band">
        <div>
          <span className="demo-label">Ficha de ejemplo</span>
          <h1>Sede {site.name}</h1>
          <p>{site.pitch}</p>
        </div>
        <div className="place-data"><MapPin aria-hidden="true" /><div><strong>{site.area}</strong><small>Ubicación exacta y contacto por confirmar</small></div></div>
      </div>
      <nav className="site-tabs" aria-label="Cambiar de sede">
        {sites.map((item) => <Link key={item.id} to={`/sedes/${item.id}`} aria-current={item.id === siteId ? "page" : undefined}>{item.name}</Link>)}
      </nav>
      <div className="site-course-picker">
        <SelectField id="sede-curso" label="Filtrar por curso" value={course} options={courses} onChange={(id) => {
          const selected = getCourse(id);
          if (selected) setCourse(selected.id);
        }} />
      </div>
      <ScheduleList selection={{ site: siteId, course }} enrollments={data.enrollments} />
      <div className="help-panel">
        <div><h2>Prepará tu matrícula</h2><p>Consultá los paquetes semanales y elegí cuántas clases querés tomar.</p></div>
        <Button asChild variant="outline"><Link to="/#paquetes">Ver paquetes</Link></Button>
      </div>
    </main>
  );
}

export function SitePage() {
  const { siteId } = useParams();
  const site = getSite(siteId);
  if (!site) {
    return <main className="wrap page-space" id="contenido" tabIndex={-1}><h1>No encontramos esa sede</h1><p className="page-intro">Consultá las tres sedes de la demostración.</p><Button asChild><Link to="/#sedes">Ver sedes</Link></Button></main>;
  }
  return <SiteContent siteId={site.id} key={site.id} />;
}
