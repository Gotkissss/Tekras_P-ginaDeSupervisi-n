(() => {
  const supervisor = new URLSearchParams(location.search).get('vista') === 'supervisor';
  const role = supervisor ? 'boss' : 'owner';
  const selector = document.querySelector(supervisor ? '#demo-boss' : '#demo-owner');
  selector.classList.add('primary');
  selector.setAttribute('aria-current', 'page');

  const timezone = 'America/Guatemala';
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const yesterday = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10);
  const at = today + 'T16:30:00.000Z';
  const shared = { id: 'shared-example', at, note: 'Se adjunta la captura del resumen terminado.', thumb: true };
  const own = { id: 'personal-example', at: today + 'T17:00:00.000Z', note: 'Captura de una tarea personal de ejemplo.', thumb: true };
  const task = {
    id: 'shared-task', title: 'Preparar el resumen semanal', date: today, endDate: null,
    done: true, tags: ['Operaciones'], lastEdited: at, evidence: [shared],
  };
  const pending = {
    id: 'pending-task', title: 'Revisar el calendario de entregas', date: yesterday, endDate: null,
    done: false, tags: ['Planificacion'], lastEdited: at, evidence: [],
  };

  const photos = new Map();
  function sampleImage(title, color, rows) {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 590;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#edf0f5';
    ctx.fillRect(0, 0, 960, 590);
    ctx.fillStyle = '#fff';
    ctx.fillRect(70, 52, 820, 486);
    ctx.fillStyle = color;
    ctx.fillRect(70, 52, 820, 8);
    ctx.fillStyle = '#475569';
    ctx.font = '18px system-ui';
    ctx.fillText('CAPTURA DE EJEMPLO', 110, 107);
    ctx.fillStyle = '#182132';
    ctx.font = 'bold 43px system-ui';
    ctx.fillText(title, 110, 179);
    ctx.font = '23px system-ui';
    rows.forEach((row, index) => {
      const y = 254 + index * 71;
      ctx.fillStyle = '#f3f5f8';
      ctx.fillRect(110, y - 32, 740, 49);
      ctx.fillStyle = color;
      ctx.fillRect(126, y - 15, 11, 11);
      ctx.fillStyle = '#243147';
      ctx.fillText(row, 156, y);
    });
    const image = canvas.toDataURL('image/png').split(',')[1];
    return URL.createObjectURL(new Blob([Uint8Array.from(atob(image), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  }
  photos.set(shared.id, sampleImage('Resumen semanal', '#327455', ['Entregas revisadas', 'Resultados registrados', 'Resumen listo para compartir']));
  photos.set(own.id, sampleImage('Plan personal', '#8a5789', ['Ideas organizadas', 'Recursos guardados', 'Seguimiento preparado']));
  window.previewImage = (id) => photos.get(id);

  const gallery = [{ ...shared, taskId: task.id, title: task.title, date: today, tag: task.tags[0] }];
  if (!supervisor) gallery.unshift({ ...own, taskId: 'personal-task', title: 'Organizar mi plan personal', date: today, tag: 'Personal' });
  window.previewTasks = () => Response.json({
    role, today, timezone, owner: 'Ejemplo', source: 'demo', syncedAt: new Date().toISOString(),
    tasks: [task, pending], tagColors: { Operaciones: 'green', Planificacion: 'blue' },
    recentEvidence: gallery, assigned: [], presence: null, authEnabled: false, canAssign: false,
  });
  window.previewPresence = () => Response.json(null);
})();
