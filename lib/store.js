// Estado persistente pequeño: jornadas (entrada/salida), visitas del jefe y registro de evidencias.
// Se guarda en un JSON dentro de DATA_DIR (en Railway, montar un volumen ahí).
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';

export function createStore(dir) {
  const file = path.join(dir, 'state.json');
  let state = { sessions: [], visits: [], telegram: {}, bossTasks: [], evidence: [] };
  try {
    const raw = JSON.parse(readFileSync(file, 'utf8'));
    // doneIds: tareas que ya estaban completadas (para avisar solo de las nuevas).
    // evidence: fotos subidas desde HabitGuard. evidenceExempt: tareas que ya estaban hechas
    // cuando empezó a pedirse evidencia (siguen contando sin foto).
    state = {
      sessions: raw.sessions || [], visits: raw.visits || [], telegram: raw.telegram || {}, doneIds: raw.doneIds,
      bossTasks: raw.bossTasks || [], evidence: raw.evidence || [], evidenceExempt: raw.evidenceExempt,
      evidenceSince: raw.evidenceSince,
    };
  } catch {}

  function save() {
    // Conservar solo lo reciente
    state.sessions = state.sessions.slice(-400);
    state.visits = state.visits.slice(-300);
    state.bossTasks = state.bossTasks.slice(-500);
    state.evidence = state.evidence.slice(-3000);
    mkdirSync(dir, { recursive: true });
    const tmp = file + '.tmp';
    writeFileSync(tmp, JSON.stringify(state, null, 1));
    renameSync(tmp, file);
  }

  return { state, save, file };
}
