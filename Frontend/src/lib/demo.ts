export const sites = [
  { id: "guapiles", name: "Guápiles", area: "Pococí, Limón", pitch: "Consultá opciones en Guápiles para iniciar o retomar tus clases." },
  { id: "siquirres", name: "Siquirres", area: "Siquirres, Limón", pitch: "Buscá un horario entre semana o el fin de semana." },
  { id: "cariari", name: "Cariari", area: "Pococí, Limón", pitch: "Elegí una frecuencia semanal y compará los turnos de la sede." },
] as const;
export type SiteId = (typeof sites)[number]["id"];

export const courses = [
  { id: "infantil", name: "Iniciación infantil", short: "Primer contacto con el agua.", ageLabel: "De 4 a 12 años", minAge: 4, maxAge: 12 },
  { id: "adultos", name: "Iniciación para adultos", short: "Aprendé a nadar desde cero.", ageLabel: "Personas adultas", minAge: 18, maxAge: 120 },
  { id: "tecnica", name: "Técnica de nado", short: "Practicá y mejorá tus estilos.", ageLabel: "Desde los 11 años", minAge: 11, maxAge: 120 },
] as const;
export type CourseId = (typeof courses)[number]["id"];

export const plans = [
  { id: "una", name: "Una clase por semana", frequency: 1, price: 15000 },
  { id: "dos", name: "Dos clases por semana", frequency: 2, price: 21000 },
  { id: "tres", name: "Tres clases por semana", frequency: 3, price: null },
] as const;
export type PlanId = (typeof plans)[number]["id"];

export const getSite = (id: string | null | undefined) => sites.find((site) => site.id === id);
export const getCourse = (id: string | null | undefined) => courses.find((course) => course.id === id);
export const getPlan = (id: string | null | undefined) => plans.find((plan) => plan.id === id);

const weekdays = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const monthNames = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export type Slot = {
  id: string;
  site: SiteId;
  course: CourseId;
  day: number;
  start: number;
  minutes: number;
  baseSeats: number;
};

const rows = [
  [
    [2, 960, 5], [2, 1050, 4], [4, 960, 2], [6, 540, 0],
  ],
  [
    [2, 1080, 3], [4, 1080, 7], [6, 510, 4], [6, 630, 0],
  ],
  [
    [1, 1020, 5], [3, 1020, 1], [5, 1020, 0], [6, 600, 2],
  ],
] as const;

export const slots: Slot[] = sites.flatMap((site, siteIndex) =>
  courses.flatMap((course, courseIndex) =>
    rows[courseIndex].map(([day, start, baseSeats], index) => ({
      id: `${site.id}-${course.id}-${index + 1}`,
      site: site.id,
      course: course.id,
      day: siteIndex === 1 && day === 2 ? 3 : day,
      start: start + siteIndex * 30,
      minutes: 45,
      baseSeats,
    })),
  ),
);

export function findSlots(site: SiteId, course: CourseId) {
  return slots.filter((slot) => slot.site === site && slot.course === course);
}

export function getSlot(id: string) {
  return slots.find((slot) => slot.id === id);
}

function hourLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hours < 12 ? "a. m." : "p. m."}`;
}

export function slotLabel(slot: Slot) {
  return `${weekdays[slot.day]}, ${hourLabel(slot.start)}`;
}

export function slotEnd(slot: Slot) {
  return hourLabel(slot.start + slot.minutes);
}

export function money(amount: number) {
  return "₡" + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function dateLabel(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} de ${monthNames[month - 1]} de ${year}`;
}

export function ageFromBirthDate(birthDate: string, at: Date = new Date()) {
  const [year, month, day] = birthDate.split("-").map(Number);
  const hadBirthday = at.getMonth() + 1 > month || (at.getMonth() + 1 === month && at.getDate() >= day);
  return at.getFullYear() - year - (hadBirthday ? 0 : 1);
}

export type Student = {
  id: string;
  name: string;
  birthDate: string;
  relationship: "Titular" | "Hijo/a" | "Otro familiar";
};

export type Enrollment = {
  id: string;
  studentId: string;
  siteId: SiteId;
  courseId: CourseId;
  planId: PlanId;
  slotIds: string[];
  firstAttendance?: string;
  paid?: boolean;
};

export type EnrollmentDraft = Omit<Enrollment, "id" | "firstAttendance" | "paid">;
export type DemoData = { students: Student[]; enrollments: Enrollment[] };

export const initialDemo: DemoData = {
  students: [
    { id: "andrea", name: "Andrea Mora", birthDate: "2017-05-06", relationship: "Hijo/a" },
    { id: "mateo", name: "Mateo Mora", birthDate: "2019-09-12", relationship: "Hijo/a" },
    { id: "valeria", name: "Valeria Mora", birthDate: "1990-11-18", relationship: "Titular" },
  ],
  enrollments: [
    {
      id: "ejemplo-andrea",
      studentId: "andrea",
      siteId: "guapiles",
      courseId: "infantil",
      planId: "una",
      slotIds: ["guapiles-infantil-1"],
      firstAttendance: "2026-12-15",
      paid: true,
    },
  ],
};

export function seatsLeft(slot: Slot, enrollments: Enrollment[]) {
  const count = enrollments.filter((enrollment) => enrollment.slotIds.includes(slot.id)).length;
  return Math.max(0, slot.baseSeats - count);
}

export function overlaps(a: Slot, b: Slot) {
  return a.day === b.day && a.start < b.start + b.minutes && b.start < a.start + a.minutes;
}

export function fitsCourse(student: Student, courseId: CourseId, at?: Date) {
  const course = getCourse(courseId)!;
  const age = ageFromBirthDate(student.birthDate, at);
  return age >= course.minAge && age <= course.maxAge;
}

export function validateEnrollment(draft: EnrollmentDraft, data: DemoData, at?: Date) {
  const student = data.students.find(({ id }) => id === draft.studentId);
  const plan = getPlan(draft.planId);
  if (!student) return "Elegí un perfil para continuar.";
  if (!fitsCourse(student, draft.courseId, at)) return "La edad del perfil no coincide con este curso de ejemplo.";
  if (!plan || plan.price === null) return "El precio de este paquete está por confirmar. Elegí otro para continuar.";
  if (draft.slotIds.length !== plan.frequency) return `Elegí ${plan.frequency === 1 ? "un horario" : "dos horarios"} para este paquete.`;

  const allowed = findSlots(draft.siteId, draft.courseId);
  const previous = data.enrollments.filter((item) => item.studentId === student.id);
  const selected: Slot[] = [];
  for (const id of draft.slotIds) {
    const slot = allowed.find((option) => option.id === id);
    if (!slot) return "Un horario no corresponde a la sede o al curso elegido.";
    if (seatsLeft(slot, data.enrollments) === 0) return "Un horario se quedó sin cupo. Elegí otro turno para continuar.";
    if (previous.some((item) => item.slotIds.includes(id))) return "Este estudiante ya está matriculado en uno de esos horarios.";
    if (
      selected.some((item) => overlaps(item, slot)) ||
      previous.some((item) => item.slotIds.some((previousId) => {
        const taken = getSlot(previousId);
        return taken && overlaps(taken, slot);
      }))
    ) return "Dos horarios se superponen. Elegí otra combinación.";
    selected.push(slot);
  }
  return null;
}
