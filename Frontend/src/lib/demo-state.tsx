import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialDemo, validateEnrollment, type DemoData, type EnrollmentDraft, type Student } from "./demo";

const storageKey = "ng-natacion-familias-demo-v1";
type DemoActions = {
  data: DemoData;
  saveStudent: (student: Omit<Student, "id">, id?: string) => string;
  saveEnrollment: (draft: EnrollmentDraft) => { ok: true; id: string } | { ok: false; message: string };
};

const DemoContext = createContext<DemoActions | null>(null);

function restore(): DemoData {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as DemoData | null;
    if (saved && Array.isArray(saved.students) && saved.students.length && Array.isArray(saved.enrollments)) return saved;
  } catch {
    // Start a fresh demo if local storage is unavailable or the demo state is invalid.
  }
  return initialDemo;
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(restore);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // The demo remains usable in this tab.
    }
  }, [data]);

  function saveStudent(student: Omit<Student, "id">, id?: string) {
    const studentId = id ?? crypto.randomUUID();
    setData((previous) => {
      const saved = { ...student, id: studentId };
      return {
        ...previous,
        students: id ? previous.students.map((item) => item.id === id ? saved : item) : [...previous.students, saved],
      };
    });
    return studentId;
  }

  function saveEnrollment(draft: EnrollmentDraft) {
    const message = validateEnrollment(draft, data);
    if (message) return { ok: false, message } as const;
    const id = crypto.randomUUID();
    setData((previous) => ({ ...previous, enrollments: [...previous.enrollments, { ...draft, id }] }));
    return { ok: true, id } as const;
  }

  return <DemoContext.Provider value={{ data, saveStudent, saveEnrollment }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const store = useContext(DemoContext);
  if (!store) throw new Error("DemoProvider is missing");
  return store;
}
