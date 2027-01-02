import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Plus } from "lucide-react";
import { FilterForm, ScheduleList, type Filters } from "@/components/class-finder";
import { Button } from "@/components/ui/button";
import { courses, money, plans, sites } from "@/lib/demo";
import { useDemo } from "@/lib/demo-state";

const questions = [
  { question: "¿Necesito una cuenta para ver los horarios?", answer: "No. Podés comparar sedes, cursos y horarios desde esta página. Usá la cuenta familiar de ejemplo para probar el proceso de matrícula." },
  { question: "¿Puedo matricular a más de una persona?", answer: "Sí. La cuenta de ejemplo tiene un perfil para cada estudiante. Elegí a quién querés matricular y revisá su paquete y sus horarios por separado." },
  { question: "¿Cómo se muestra la mensualidad?", answer: "El importe corresponde al paquete semanal, no a cada turno. En esta demostración, el cobro aparece como no iniciado hasta la primera asistencia. No hacemos cobros ni reservas reales." },
] as const;

export function HomePage() {
  const [filters, setFilters] = useState<Filters>({ site: "guapiles", course: "infantil" });
  const [selection, setSelection] = useState<Filters>(filters);
  const { data } = useDemo();

  function search() {
    setSelection(filters);
    requestAnimationFrame(() => {
      const results = document.getElementById("horarios");
      results?.scrollIntoView({ block: "start" });
      results?.focus({ preventScroll: true });
    });
  }

  return (
    <main id="contenido" tabIndex={-1}>
      <section className="home-hero" aria-labelledby="bienvenida">
        <figure className="hero-photo">
          <picture>
            <source media="(max-width: 620px)" srcSet="/images/hero-mobile.webp" />
            <source media="(max-width: 1080px)" srcSet="/images/hero-medium.webp" />
            <img src="/images/hero.webp" alt="Nadadora adulta practicando estilo libre en una piscina." width="1760" height="587" fetchPriority="high" />
          </picture>
          <figcaption>Foto ilustrativa</figcaption>
        </figure>
        <div className="wrap hero-inner">
          <h1 id="bienvenida"><span>Clases de natación</span><span>para toda la familia</span></h1>
          <p>Desde la primera vez en el agua hasta mejorar tu técnica.<br className="desktop-break" /> Elegí una sede y encontrá un horario que te quede bien.</p>
          <div className="hero-actions">
            <Button asChild variant="white"><Link to="/#clases">Ver clases <ArrowRight aria-hidden="true" /></Link></Button>
            <Button asChild variant="on-image"><Link to="/#conoce-ng">Conocé NG</Link></Button>
          </div>
        </div>
      </section>

      <section className="wrap browse" id="clases" tabIndex={-1} aria-labelledby="clases-heading">
        <div className="section-head">
          <h2 id="clases-heading">Encontrá tu clase</h2>
          <span className="demo-label">Demo · Datos de ejemplo</span>
        </div>
        <FilterForm value={filters} onChange={setFilters} onSearch={search} prefix="inicio" />
        <div className="course-strip">
          <div className="course-overview">
            <h3>Cursos de natación</h3>
            <ul>
              {courses.map((course) => (
                <li key={course.id}><strong>{course.name}</strong><p>{course.short}</p></li>
              ))}
            </ul>
          </div>
          <Link className="about-shortcut" to="/#conoce-ng">
            <span><strong>Conocé NG</strong><small>Historia y galería de la academia</small></span>
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <ScheduleList selection={selection} enrollments={data.enrollments} />
      </section>

      <section className="plan-band" aria-labelledby="paquetes">
        <div className="wrap">
          <div className="section-head"><h2 id="paquetes">Elegí tu frecuencia</h2><span className="demo-label">Oferta de la demo</span></div>
          <p>Un solo importe mensual por estudiante, según las clases que quiera tomar cada semana.</p>
          <ul className="public-plans">
            {plans.map((plan) => (
              <li key={plan.id}>
                <h3>{plan.name}</h3>
                {plan.price === null ? <p className="public-plan-pending">Precio por confirmar</p> : <p><strong>{money(plan.price)}</strong><span> / mes</span></p>}
                <small>{plan.price === null ? "Todavía no disponible para matricular." : `Elegí ${plan.frequency === 1 ? "un horario fijo" : "dos horarios compatibles"}.`}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap block-space" id="sedes" tabIndex={-1} aria-labelledby="sedes-heading">
        <div className="section-head"><h2 id="sedes-heading">Nuestras sedes</h2></div>
        <p className="section-copy">Elegí dónde querés nadar y consultá las clases y horarios de ejemplo de esa sede.</p>
        <ul className="site-grid">
          {sites.map((site) => (
            <li key={site.id}>
              <Link to={`/sedes/${site.id}`}>
                <MapPin aria-hidden="true" />
                <span><strong>{site.name}</strong><small>{site.area}</small></span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-band" id="conoce-ng" tabIndex={-1} aria-labelledby="about-heading">
        <div className="wrap">
          <div className="about-feature">
            <div className="about-copy">
              <h2 id="about-heading">Conocé NG</h2>
              <h3>De la primera brazada a tu propio ritmo</h3>
              <p>En NG Natación queremos que más personas se sientan a gusto en el agua. La idea es acompañar la primera clase y dar espacio para que cada estudiante practique y avance a su ritmo.</p>
              <p>Para las familias, todo empieza por conocer la academia, elegir una sede y encontrar una clase que encaje en su semana.</p>
              <small>Texto de ejemplo. La historia oficial y las fotos de NG se incorporarán cuando estén disponibles.</small>
            </div>
            <figure className="feature-photo">
              <img src="/images/gallery-lanes.webp" loading="lazy" decoding="async" width="1050" height="691" alt="Nadadores en varios carriles de una piscina, vistos desde arriba." />
              <figcaption>Foto ilustrativa de carriles de natación. <a href="https://commons.wikimedia.org/wiki/File:Swimming_Pool_Lanes_(194912721).jpeg" target="_blank" rel="noreferrer">Georgios Liakopoulos · CC BY-SA 3.0</a></figcaption>
            </figure>
          </div>
          <div className="gallery" aria-labelledby="gallery-heading">
            <div className="gallery-intro">
              <h3 id="gallery-heading">Una mirada a la piscina</h3>
              <p>Imágenes de ejemplo para la galería. No corresponden a instalaciones identificadas como NG.</p>
            </div>
            <div className="gallery-photos">
              <figure><img src="/images/gallery-indoor.webp" loading="lazy" decoding="async" width="603" height="800" alt="Vista de una piscina cubierta y su zona de acceso." /><figcaption>Vista de una piscina cubierta. <a href="https://commons.wikimedia.org/wiki/File:Joaquin_F._Enriquez_Memorial_Complex_Indoor_Pool.jpg" target="_blank" rel="noreferrer">Nhrjmhll · CC0</a></figcaption></figure>
              <figure><img src="/images/hero-medium.webp" loading="lazy" decoding="async" width="1040" height="410" alt="Una nadadora levanta el brazo en una brazada de estilo libre." /><figcaption>Práctica de estilo libre. Imagen del prototipo de ejemplo.</figcaption></figure>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap block-space faq" aria-labelledby="faq-heading">
        <div><h2 id="faq-heading">Antes de tu primera clase</h2><p className="section-copy">Lo que podés consultar antes de probar la matrícula.</p></div>
        <div className="question-list">
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<Plus aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="wrap family-invite" aria-labelledby="family-invite-title">
        <div><h2 id="family-invite-title">Una cuenta para toda la familia</h2><p>Probá cómo elegir un estudiante y consultar sus matrículas en un solo lugar.</p></div>
        <Button asChild><Link to="/familia">Abrir la cuenta de ejemplo <ArrowRight aria-hidden="true" /></Link></Button>
      </section>
    </main>
  );
}
