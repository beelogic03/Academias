import { ArrowRight, ChevronDown, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import {
  courses, findSlots, getCourse, getSite, seatsLeft, sites, slotEnd, slotLabel,
  type CourseId, type Enrollment, type SiteId,
} from "@/lib/demo";

export type Filters = { site: SiteId; course: CourseId };

export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: ReadonlyArray<{ id: string; name: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="select-control">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => <option value={option.id} key={option.id}>{option.name}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
      </div>
    </div>
  );
}

export function FilterForm({ value, onChange, onSearch, prefix }: {
  value: Filters;
  onChange: (filters: Filters) => void;
  onSearch: () => void;
  prefix: string;
}) {
  return (
    <form className="finder" onSubmit={(event) => { event.preventDefault(); onSearch(); }}>
      <SelectField id={`${prefix}-sede`} label="Sede" value={value.site} options={sites} onChange={(site) => {
        const selected = getSite(site);
        if (selected) onChange({ ...value, site: selected.id });
      }} />
      <SelectField id={`${prefix}-curso`} label="Curso" value={value.course} options={courses} onChange={(course) => {
        const selected = getCourse(course);
        if (selected) onChange({ ...value, course: selected.id });
      }} />
      <Button type="submit">Ver horarios <ArrowRight aria-hidden="true" /></Button>
    </form>
  );
}

export function ScheduleList({ selection, enrollments }: { selection: Filters; enrollments: Enrollment[] }) {
  const site = getSite(selection.site)!;
  const course = getCourse(selection.course)!;
  const sessions = findSlots(site.id, course.id);
  const query = new URLSearchParams({ sede: site.id, curso: course.id });

  return (
    <div className="schedule" aria-labelledby="horarios">
      <div className="schedule-head">
        <div>
          <h2 id="horarios" tabIndex={-1}>Horarios en {site.name}</h2>
          <p>{course.name} · {course.ageLabel}</p>
        </div>
        <span className="demo-label">Cupos de ejemplo</span>
      </div>
      {sessions.length ? (
        <ul className="schedule-list">
          {sessions.map((session) => {
            const seats = seatsLeft(session, enrollments);
            return (
              <li key={session.id}>
                <div className="schedule-time">
                  <Clock3 aria-hidden="true" />
                  <div><strong>{slotLabel(session)}</strong><small>Hasta las {slotEnd(session)}</small></div>
                </div>
                <span className={seats ? "seat-status" : "seat-status seat-full"}>
                  {seats === 0 ? "Sin cupo" : seats === 1 ? "1 cupo libre" : `${seats} cupos libres`}
                </span>
                {seats ? (
                  <Button asChild variant="outline" size="compact">
                    <Link to={`/matricula?${query}&horario=${session.id}`} aria-label={`Elegir ${slotLabel(session)}`}>Elegir <ArrowRight aria-hidden="true" /></Link>
                  </Button>
                ) : <span className="schedule-unavailable">No disponible</span>}
              </li>
            );
          })}
        </ul>
      ) : <p className="empty-note">Todavía no hay horarios de ejemplo para este curso. Probá otra sede o curso.</p>}
    </div>
  );
}
