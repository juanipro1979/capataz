export type ItemStatus = "terminado" | "en curso" | "pendiente" | "coordinado";

export type TaskItem = {
  id: string;
  text: string;
  rubro: string;
  status: ItemStatus;
  time: string;
};

export type MaterialItem = {
  id: string;
  name: string;
  note: string;
};

export type ProgressItem = {
  rubro: string;
  pct: number;
  note: string;
};

export type Photo = {
  src: string;
  caption: string;
};

export type Report = {
  id: string;
  obra: string;
  fecha: string;
  fechaLarga: string;
  hora: string;
  segundos: number;
  transcript: string;
  tasks: TaskItem[];
  materials: MaterialItem[];
  progress: ProgressItem[];
  tomorrow: string[];
  photos: Photo[];
};
