// Progressive enhancement only: every page reads and works without this file.
// Written for older Android browsers too (Tecno, Oppo, old WebView): no optional chaining, no replaceChildren.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection && navigator.connection.saveData);

  // Videos play only while on screen, and always offer a pause button (WCAG 2.2.2).
  document.querySelectorAll('video[data-auto]').forEach((video) => {
    const button = video.parentElement.querySelector('.vid-toggle');
    let wanted = !still;
    const label = () => (button.textContent = video.paused ? button.dataset.play : button.dataset.pause);
    button.hidden = false;
    button.addEventListener('click', () => {
      wanted = video.paused;
      if (wanted) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && wanted) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 }).observe(video);
  });

  // The drawing leans slightly toward the pointer.
  const stage = document.querySelector('.stage');
  if (stage && !still && matchMedia('(pointer: fine)').matches) {
    stage.addEventListener('pointermove', (e) => {
      const box = stage.getBoundingClientRect();
      stage.style.setProperty('--px', (e.clientX - box.left) / box.width - 0.5);
      stage.style.setProperty('--py', (e.clientY - box.top) / box.height - 0.5);
    });
  }

  const menu = document.querySelector('.menu');
  if (menu) menu.addEventListener('click', (e) => e.target.closest('a') && menu.removeAttribute('open'));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  // Trade-in builder: the choices write the WhatsApp message.
  const form = document.querySelector('.builder');
  if (!form) return;
  const { devices, deviceLegend } = JSON.parse(form.dataset.devices);
  const tpl = JSON.parse(form.dataset.template);
  const message = form.elements.text;
  const area = form.querySelector('[data-area]');
  const deviceSet = form.querySelector('[data-field="device"]');
  const picked = (name) => {
    const input = form.querySelector(`input[name="${name}"]:checked`);
    return input ? input.value : undefined;
  };
  const fill = (key, value) => tpl[key].replace('{x}', () => value);

  const showDevices = (goal) => {
    deviceSet.querySelector('legend').textContent = deviceLegend[goal];
    const chips = deviceSet.querySelector('.chips');
    chips.textContent = '';
    chips.append(...devices[goal].map((name, i) => {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'device', value: name, checked: i === 0 });
      const text = document.createElement('span');
      const bdi = document.createElement('bdi');
      bdi.textContent = name;
      text.append(bdi);
      label.append(input, text);
      return label;
    }));
  };

  const compose = () => {
    const goal = picked('goal');
    const buying = goal === 'buy';
    form.querySelector('[data-field="condition"]').hidden = buying;
    form.querySelector('[data-field="pads"]').hidden = buying;
    const lines = [tpl.hello, fill(goal, picked('device'))];
    if (!buying) lines.push(fill('condition', picked('condition')), fill('pads', picked('pads')));
    if (area.value.trim()) lines.push(fill('area', area.value.trim()));
    message.value = lines.join('\n');
  };

  form.addEventListener('change', (e) => {
    if (e.target === message) return;
    if (e.target.name === 'goal') showDevices(e.target.value);
    compose();
  });
  area.addEventListener('input', compose);
})();
