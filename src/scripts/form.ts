/**
 * FORMULARIOS — validación clara, envío vía formsubmit.co,
 * salida digna si algo falla. Sin dependencias.
 */

const ENDPOINT = 'https://formsubmit.co/ajax/contact@jjdelatorre.co';
const TIMEOUT = 12_000;

async function post(payload: Record<string, unknown>) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(String(res.status));
}

/* --- Evento (escenarios) --- */
function initEvento(form: HTMLFormElement) {
  if (form.dataset.init) return;
  form.dataset.init = '1';

  const msgBox = form.querySelector<HTMLElement>('[data-form-msg]')!;
  const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const btnLabel = btn.textContent ?? 'Enviar';
  const done = document.querySelector<HTMLElement>('[data-form-done]');

  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]').forEach((field) => {
    field.addEventListener('input', () => {
      field.closest<HTMLElement>('[data-campo]')?.removeAttribute('data-error');
      field.removeAttribute('aria-invalid');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    msgBox.textContent = '';
    msgBox.dataset.state = '';

    let primero: HTMLElement | null = null;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]').forEach((field) => {
      const wrap = field.closest<HTMLElement>('[data-campo]');
      const valor = field.value.trim();
      const mal = !valor || (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor));
      if (wrap) wrap.dataset.error = mal ? 'true' : 'false';
      if (mal) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      if (mal && !primero) primero = field;
    });
    if (primero) {
      (primero as HTMLElement).focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = form.dataset.sending ?? '…';

    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await post({ ...data, _subject: form.dataset.subject ?? 'jjdelatorre.co' });
      form.hidden = true;
      if (done) {
        done.hidden = false;
        done.focus();
      }
    } catch {
      msgBox.textContent = form.dataset.errorSend ?? 'Error';
      msgBox.dataset.state = 'error';
      btn.disabled = false;
      btn.textContent = btnLabel;
    }
  });
}

/* --- Newsletter --- */
function initNewsletter(form: HTMLFormElement) {
  if (form.dataset.init) return;
  form.dataset.init = '1';

  const msg = form.querySelector<HTMLElement>('[data-msg]')!;
  const input = form.querySelector<HTMLInputElement>('input[type="email"]')!;
  const btn = form.querySelector<HTMLButtonElement>('button')!;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      msg.textContent = form.dataset.error ?? 'Revisa el correo.';
      msg.dataset.state = 'error';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    msg.textContent = '…';
    msg.dataset.state = '';
    btn.disabled = true;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await post({ ...data, _subject: form.dataset.subject ?? 'Newsletter Designed' });
      msg.textContent = form.dataset.ok ?? 'Hecho.';
      msg.dataset.state = 'ok';
      input.setAttribute('disabled', '');
    } catch {
      msg.textContent = form.dataset.errorSend ?? 'Error';
      msg.dataset.state = 'error';
      btn.disabled = false;
    }
  });
}

function init() {
  document.querySelectorAll<HTMLFormElement>('form[data-evento]').forEach(initEvento);
  document.querySelectorAll<HTMLFormElement>('form[data-newsletter]').forEach(initNewsletter);
}

document.addEventListener('astro:page-load', init);
