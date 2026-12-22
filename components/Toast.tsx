"use client";
import { useEffect } from "react";
import { useToast } from "@/lib/store";

export function Toast() {
  const { toast, hide } = useToast();
  useEffect(() => { if (!toast) return; const t = setTimeout(hide, toast.undo ? 8000 : 3500); return () => clearTimeout(t); }, [toast, hide]);
  return <div id="toast" role="status" className={toast ? "on" : undefined}>{toast?.text}{toast?.undo && <button type="button" onClick={() => { toast.undo?.(); hide(); }}>Undo</button>}</div>;
}
