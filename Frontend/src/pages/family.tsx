import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Pencil, Plus, UserRound } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ageFromBirthDate, dateLabel, getCourse, getPlan, getSite, getSlot, money, slotLabel, type Enrollment, type Student } from "@/lib/demo";
import { useDemo } from "@/lib/demo-state";

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function EnrollmentCard({ record }: { record: Enrollment }) {
  const plan = getPlan(record.planId);
  const course = getCourse(record.courseId);
  const site = getSite(record.siteId);
  const hasStarted = Boolean(record.firstAttendance);

  return (
    <article className="enrollment-record">
      <div className="record-title">
        <div><h3>{course?.name}</h3><p>{site?.name} · {plan?.name}</p></div>
        <span className={hasStarted && record.paid ? "seat-status" : "demo-label"}>
          {hasStarted ? (record.paid ? "Mensualidad pagada" : "Pago pendiente") : "Antes de la primera clase"}
        </span>
      </div>
      <ul className="record-slots">{record.slotIds.map((id) => {
        const slot = getSlot(id);
        return slot ? <li key={id}><CalendarDays aria-hidden="true" /> {slotLabel(slot)}</li> : null;
      })}</ul>
      <dl className="record-facts">
        <div><dt>Importe del paquete</dt><dd>{plan?.price != null ? `${money(plan.price)} / mes` : "Por confirmar"}</dd></div>
        <div><dt>Primera asistencia</dt><dd>{record.firstAttendance ? dateLabel(record.firstAttendance) : "Por registrar"}</dd></div>
        <div><dt>Mensualidad</dt><dd>{hasStarted ? "Estado de ejemplo" : "Aún no inicia"}</dd></div>
      </dl>
      {!hasStarted && <p className="small-note">La mensualidad empieza con la primera asistencia. Esta demo no cobra ni guarda una reserva real.</p>}
    </article>
  );
}

function ProfileForm({ student, onSave, onCancel }: {
  student?: Student;
  onSave: (details: Omit<Student, "id">) => void;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    const birthDate = String(values.get("birthDate") ?? "");
    const relationship = values.get("relationship");
    if (!name) { setError("Escribí un nombre ficticio para este perfil."); return; }
    const age = ageFromBirthDate(birthDate);
    if (!birthDate || !Number.isFinite(age) || age < 0 || age > 120) {
      setError("Ingresá una fecha de nacimiento de ejemplo válida.");
      return;
    }
    if (relationship !== "Titular" && relationship !== "Hijo/a" && relationship !== "Otro familiar") return;
    onSave({ name, birthDate, relationship });
  }

  return (
    <form className="profile-form" onSubmit={submit}>
      <h2>{student ? "Editar perfil" : "Agregar un estudiante"}</h2>
      <p>No ingresés datos reales. Este perfil solo se guarda en tu navegador para probar la interfaz.</p>
      <div className="profile-fields">
        <div className="field"><label htmlFor="perfil-nombre">Nombre de ejemplo</label><input id="perfil-nombre" name="name" defaultValue={student?.name} required maxLength={70} /></div>
        <div className="field"><label htmlFor="perfil-fecha">Fecha de nacimiento</label><input id="perfil-fecha" name="birthDate" type="date" min="1906-01-01" defaultValue={student?.birthDate} required /></div>
        <div className="field"><label htmlFor="perfil-vinculo">Vínculo familiar</label><select id="perfil-vinculo" name="relationship" defaultValue={student?.relationship ?? "Hijo/a"}><option>Titular</option><option>Hijo/a</option><option>Otro familiar</option></select></div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="button-row">
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">Guardar perfil de ejemplo</Button>
      </div>
    </form>
  );
}

export function FamilyPage() {
  const [params, setParams] = useSearchParams();
  const { data, saveStudent } = useDemo();
  const student = data.students.find(({ id }) => id === params.get("estudiante")) ?? data.students[0];
  const [editor, setEditor] = useState<"add" | "edit" | null>(null);
  const [notice, setNotice] = useState("");
  const records = data.enrollments.filter((record) => record.studentId === student.id);
  const justEnrolled = records.some(({ id }) => id === params.get("matricula"));

  useEffect(() => {
    if (!editor) return;
    const frame = requestAnimationFrame(() => document.getElementById("perfil-nombre")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [editor]);

  function chooseStudent(id: string) {
    setEditor(null);
    setNotice("");
    setParams({ estudiante: id }, { preventScrollReset: true });
  }

  function closeEditor() {
    const trigger = editor === "add" ? "agregar-estudiante" : "editar-estudiante";
    setEditor(null);
    requestAnimationFrame(() => document.getElementById(trigger)?.focus());
  }

  return (
    <main className="wrap page-space family-page" id="contenido" tabIndex={-1}>
      <div className="page-heading">
        <div><h1>Mi cuenta familiar</h1><p className="page-intro">Consultá los perfiles, horarios y mensualidades de tu familia.</p></div>
        <span className="demo-label">Cuenta de ejemplo</span>
      </div>
      {justEnrolled && <div className="success-note" role="status"><CheckCircle2 aria-hidden="true" /><p><strong>Matrícula de ejemplo registrada.</strong> Los horarios ya aparecen en el perfil de {student.name}. No hicimos ninguna reserva real.</p></div>}
      {notice && <div className="success-note" role="status"><CheckCircle2 aria-hidden="true" /><p>{notice}</p></div>}
      <div className="family-grid">
        <section className="family-roster" aria-labelledby="estudiantes-heading">
          <h2 id="estudiantes-heading">Mis estudiantes</h2>
          <ul className="student-list">
            {data.students.map((person) => (
              <li key={person.id}>
                <button type="button" className="student-option" aria-pressed={student.id === person.id} onClick={() => chooseStudent(person.id)}>
                  <span className="student-initials" aria-hidden="true">{initials(person.name)}</span>
                  <span><strong>{person.name}</strong><small>{person.relationship}</small></span>
                  <ChevronRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <Button id="agregar-estudiante" variant="outline" onClick={() => { setNotice(""); setEditor("add"); }}><Plus aria-hidden="true" /> Agregar estudiante</Button>
        </section>
        <section className="family-detail" aria-label={`Perfil de ${student.name}`}>
          {editor ? (
            <ProfileForm key={editor === "edit" ? student.id : "new"} student={editor === "edit" ? student : undefined} onCancel={closeEditor} onSave={(details) => {
              const id = saveStudent(details, editor === "edit" ? student.id : undefined);
              chooseStudent(id);
              setNotice(`Perfil de ${details.name} guardado en la demo.`);
              requestAnimationFrame(() => document.getElementById("nombre-estudiante")?.focus());
            }} />
          ) : (
            <>
              <header className="profile-heading">
                <div><h2 id="nombre-estudiante" tabIndex={-1}>{student.name}</h2><p>{student.relationship} · {ageFromBirthDate(student.birthDate)} años</p></div>
                <Button id="editar-estudiante" variant="outline" size="compact" onClick={() => { setNotice(""); setEditor("edit"); }}><Pencil aria-hidden="true" /> Editar perfil</Button>
              </header>
              {records.length ? (
                <>
                  <h3 className="profile-subhead">Matrículas de ejemplo</h3>
                  <div className="record-list">{records.map((record) => <EnrollmentCard record={record} key={record.id} />)}</div>
                </>
              ) : (
                <div className="profile-empty">
                  <UserRound aria-hidden="true" />
                  <h3>Sin matrícula todavía</h3>
                  <p>Este perfil no tiene horarios reservados ni una mensualidad pendiente.</p>
                </div>
              )}
              <Button asChild className="profile-enroll">
                <Link to={`/matricula?estudiante=${encodeURIComponent(student.id)}`}>Matricular a {student.name.trim().split(/\s+/)[0]} <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </>
          )}
        </section>
      </div>
      <p className="storage-note">Esta cuenta funciona sin contraseña ni integración. Los cambios se guardan únicamente en este navegador.</p>
    </main>
  );
}
