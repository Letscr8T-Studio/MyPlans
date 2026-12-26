/** Every saved thing is a small document. `u` is when it last changed, `del` marks it deleted. */
interface Base { id: string; u?: number; del?: 0 | 1 }

/** f = main, s = keep going, p = later */
export type Role = "f" | "s" | "p";
export interface Task { id: string; t: string; s: string; n: number; due?: string; who?: string; done?: boolean; dw?: number }
export interface BigDate { id: string; t: string; d: string; done?: boolean }

export interface Project extends Base {
  k: "p"; name: string; o: number; q: Role[];
  g0?: string; g1?: string; g2?: string; g3?: string; goal?: string; whyy?: string;
  unit?: string; from?: string; now?: string; to?: string; by?: string; if?: string; then?: string; notes?: string;
  tasks: Task[]; ms: BigDate[]; log: Record<string, Record<string, number>>;
}
/** `hb` lists the habits ticked that day. */
export interface Day extends Base { k: "d"; feel?: number | null; good?: string; t0?: string; t1?: string; t2?: string; x0?: boolean; x1?: boolean; x2?: boolean; hb?: string[] }
/** A small thing done every day, ticked on Today. */
export interface Habit extends Base { k: "h"; name: string; o: number }
export interface Post extends Base { k: "c"; t?: string; h?: string; pf?: string; pl?: string; d?: string; st?: number; p?: string; c?: string; r?: string }
export interface Week extends Base { k: "w"; win?: string; stuck?: string; change?: string; mood?: number }
export interface Review extends Base { k: "q"; proud?: string; learn?: string; drop?: string; next?: string; [decision: `d_${string}`]: number }
export interface Vision extends Base { k: "s"; word?: string; pray?: string; best?: string; hard?: string; less?: string; off?: string; thanks?: string; letter?: string; work?: string; life?: string; self?: string }
/** `soc`: show the social media planner. `lb`: the last month whose look-back was closed, as "2027-01". */
export interface Meta extends Base { k: "s"; name?: string; title?: string; why?: string; pal?: string; verse?: boolean; asked?: boolean; soc?: boolean; lb?: string }

export type Doc = Project | Day | Post | Week | Review | Vision | Meta | Habit;
export type Docs = Record<string, Doc>;
export type Kind = Doc["k"];
