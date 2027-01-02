import { useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { SelectField } from "@/components/class-finder";
import { Button } from "@/components/ui/button";
import {
  ageFromBirthDate, courses, findSlots, fitsCourse, getCourse, getPlan, getSite, getSlot,
  money, overlaps, plans, seatsLeft, sites, slotEnd, slotLabel, validateEnrollment,
  type CourseId, type PlanId, type SiteId,
} from "@/lib/demo";
import { useDemo } from "@/lib/demo-state";

const steps = ["Estudiante y clase", "Paquete y horarios", "Confirmación"];

export function EnrollmentPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data, saveEnrollment } = useDemo();
  const initialSite = getSite(params.get("sede"))?.id ?? "guapiles";
  const initialCourse = getCourse(params.get("curso"))?.id ?? "infantil";
  const suggestedId = params.get("horario");
  const [studentId, setStudentId] = useState(() =>
    data.students.find(({ id }) => id === params.get("estudiante"))?.id ??
    data.students.find((student) => fitsCourse(student, initialCourse) && !data.enrollments.some((item) => item.studentId === student.id))?.id ??
    data.students.find((student) => fitsCourse(student, initialCourse))?.id ?? data.students[0].id,
  );
  const [siteId, setSiteId] = useState<SiteId>(initialSite);
  const [courseId, setCourseId] = useState<CourseId>(initialCourse);
  const [planId, setPlanId] = useState<PlanId>("una");
  const [chosen, setChosen] = useState<string[]>(() => {
    const suggested = findSlots(initialSite, initialCourse).find(({ id }) => id === suggestedId);
    return suggested && seatsLeft(suggested, data.enrollments) && !data.enrollments.some((item) => item.studentId === studentId && item.slotIds.includes(suggested.id))
      ? [suggested.id] : [];
  });
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const student = data.students.find(({ id }) => id === studentId)!;
  const plan = getPlan(planId)!;
  const course = getCourse(courseId)!;
  const site = getSite(siteId)!;
  const draft = { studentId, siteId, courseId, planId, slotIds: chosen };
  const studentSlots = data.enrollments.filter((item) => item.studentId === studentId).flatMap((item) => item.slotIds);

  function move(next: number) {
    setStep(next);
    setError("");
    requestAnimationFrame(() => {
      const heading = document.getElementById("paso-actual");
      heading?.scrollIntoView({ block: "start" });
      heading?.focus({ preventScroll: true });
    });
  }

  function advance() {
    if (step === 0) {
      if (!fitsCourse(student, courseId)) {
        setError(`La edad del perfil no coincide con este curso (${course.ageLabel.toLowerCase()}). Elegí otro perfil o curso.`);
        return;
      }
      move(1);
    } else if (step === 1) {
      const problem = validateEnrollment(draft, data);
      if (problem) { setError(problem); return; }
      move(2);
    } else {
      const result = saveEnrollment(draft);
      if (result.ok) navigate(`/familia?estudiante=${encodeURIComponent(studentId)}&matricula=${encodeURIComponent(result.id)}`);
      else setError(result.message);
    }
  }

  const summarySlotIds = chosen.map(getSlot).filter((slot) => slot !== undefined);

  return (
    <main className="wrap page-space enroll-page" id="contenido" tabIndex={-1}>
      <Link className="back-link" to={`/familia?estudiante=${encodeURIComponent(studentId)}`}><ArrowLeft aria-hidden="true" /> Volver a mi cuenta</Link>
      <div className="page-heading">
        <div><h1>Matrícula</h1><p className="page-intro">Elegí un estudiante, su paquete y los horarios para cada semana.</p></div>
        <span className="demo-label">Demostración</span>
      </div>
      <ol className="steps" aria-label="Pasos de matrícula">
        {steps.map((item, index) => (
          <li key={item} aria-current={index === step ? "step" : undefined} className={index < step ? "complete-step" : undefined}>
            <span aria-hidden="true">{index < step ? <Check /> : index + 1}</span>{item}
          </li>
        ))}
      </ol>
      <div className="enroll-grid">
        <form className="enroll-form" onSubmit={(event) => { event.preventDefault(); advance(); }}>
          <h2 id="paso-actual" tabIndex={-1}>{steps[step]}</h2>
          {step === 0 && (
            <>
              <p>Estos perfiles, sedes y cursos son de ejemplo.</p>
              <div className="enroll-fields">
                <SelectField id="matricula-estudiante" label="Estudiante" value={studentId} options={data.students.map(({ id, name, birthDate }) => ({ id, name: `${name} · ${ageFromBirthDate(birthDate)} años` }))} onChange={(id) => { setStudentId(id); setChosen([]); setError(""); }} />
                <SelectField id="matricula-sede" label="Sede" value={siteId} options={sites} onChange={(id) => {
                  const selected = getSite(id);
                  if (selected) { setSiteId(selected.id); setChosen([]); setError(""); }
                }} />
                <SelectField id="matricula-curso" label="Curso" value={courseId} options={courses} onChange={(id) => {
                  const selected = getCourse(id);
                  if (selected) { setCourseId(selected.id); setChosen([]); setError(""); }
                }} />
              </div>
              <p className="small-note">{course.name} · {course.ageLabel}</p>
            </>
          )}
          {step === 1 && (
            <>
              <fieldset className="choice-group">
                <legend>Frecuencia semanal</legend>
                <div className="plan-choices">
                  {plans.map((option) => (
                    <label className="choice-row" key={option.id}>
                      <input type="radio" name="plan" value={option.id} checked={planId === option.id} disabled={option.price === null} onChange={() => {
                        setPlanId(option.id);
                        setChosen((previous) => previous.slice(0, option.frequency));
                        setError("");
                      }} />
                      <span><strong>{option.name}</strong><small>{option.price === null ? "No disponible en esta demo" : "Una mensualidad por estudiante"}</small></span>
                      <span className="choice-price">{option.price === null ? "Precio por confirmar" : `${money(option.price)} / mes`}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="choice-group">
                <legend>Elegí tus horarios</legend>
                <p className="choice-counter" aria-live="polite">{chosen.length} de {plan.frequency} {plan.frequency === 1 ? "horario seleccionado" : "horarios seleccionados"}</p>
                <div className="slot-choices">
                  {findSlots(siteId, courseId).map((slot) => {
                    const checked = chosen.includes(slot.id);
                    const alreadyChosen = studentSlots.includes(slot.id);
                    const conflicting = [...summarySlotIds, ...studentSlots.map(getSlot)].some((other) => other && other.id !== slot.id && overlaps(other, slot));
                    const seats = seatsLeft(slot, data.enrollments);
                    const full = seats === 0;
                    const limitReached = !checked && chosen.length >= plan.frequency;
                    const reason = full ? "Sin cupo" : alreadyChosen ? "Ya matriculado" : conflicting ? "Se superpone" : limitReached ? "Límite alcanzado" : `${seats} ${seats === 1 ? "cupo libre" : "cupos libres"}`;
                    return (
                      <label className="choice-row" key={slot.id}>
                        <input type="checkbox" checked={checked} disabled={!checked && (full || alreadyChosen || conflicting || limitReached)} onChange={() => {
                          setChosen((previous) => checked ? previous.filter((id) => id !== slot.id) : [...previous, slot.id]);
                          setError("");
                        }} />
                        <span><strong>{slotLabel(slot)}</strong><small>Hasta las {slotEnd(slot)}</small></span>
                        <span className="slot-reason">{reason}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </>
          )}
          {step === 2 && (
            <div className="enroll-confirmation">
              <p>Revisá que la sede, el estudiante y los horarios sean los que elegiste.</p>
              <dl className="confirm-facts">
                <div><dt>Estudiante</dt><dd>{student.name}</dd></div>
                <div><dt>Sede</dt><dd>{site.name}</dd></div>
                <div><dt>Curso</dt><dd>{course.name}</dd></div>
                <div><dt>Paquete</dt><dd>{plan.name}</dd></div>
              </dl>
              <ul className="record-slots">{summarySlotIds.map((slot) => <li key={slot.id}><CalendarDays aria-hidden="true" /> {slotLabel(slot)}</li>)}</ul>
              <p className="small-note">Al confirmar solo se actualiza la demo. La mensualidad no empieza hasta la primera asistencia.</p>
              <div className="summary-total confirm-total">
                <span>Mensualidad del paquete</span>
                <strong>{plan.price === null ? "Por confirmar" : money(plan.price)}</strong>
              </div>
            </div>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="button-row">
            {step > 0 && <Button variant="outline" onClick={() => move(step - 1)}><ArrowLeft aria-hidden="true" /> Atrás</Button>}
            <Button type="submit">{step === 2 ? "Confirmar matrícula de ejemplo" : "Continuar"} <ArrowRight aria-hidden="true" /></Button>
          </div>
        </form>
        <aside className="enroll-summary" aria-labelledby="resumen-matricula">
          <h2 id="resumen-matricula">Resumen</h2>
          <dl>
            <div><dt>Estudiante</dt><dd>{student.name}</dd></div>
            <div><dt>Sede y curso</dt><dd>{site.name} · {course.name}</dd></div>
            <div><dt>Frecuencia</dt><dd>{step === 0 ? "Por elegir" : plan.name}</dd></div>
          </dl>
          {summarySlotIds.length > 0 && <ul>{summarySlotIds.map((slot) => <li key={slot.id}>{slotLabel(slot)}</li>)}</ul>}
          {step < 2 && <div className="summary-total"><span>Mensualidad</span><strong>{step === 0 || plan.price === null ? "Por elegir" : money(plan.price)}</strong></div>}
          <p>Un solo importe por paquete. No se hacen cobros en esta demo.</p>
        </aside>
      </div>
    </main>
  );
}
