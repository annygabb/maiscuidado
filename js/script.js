/* Mais Cuidado · script.js
   JavaScript moderno, sem bibliotecas, carregado com defer (não bloqueia a página).
   Não lê medidas do layout, anima só transform/opacity, não usa innerHTML
   (compatível com Trusted Types) e respeita "reduzir movimento". */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temIO = 'IntersectionObserver' in window;

  /* 1 · Topo: ganha uma linha por baixo quando a página rola. */
  const topo = $('.topo');
  const heroi = $('.heroi');
  if (topo && heroi && temIO) {
    new IntersectionObserver(([e]) => topo.classList.toggle('is-rolado', e.boundingClientRect.top < 0), {
      threshold: [0, 1]
    }).observe(heroi);
  }

  /* 2 · Aparecer ao entrar no ecrã. Na primeira leitura, só esconde o que ainda está fora
     do ecrã, por isso o que se vê ao abrir nunca pisca. */
  if (!semMovimento && temIO) {
    const vistos = new WeakSet();
    const io = new IntersectionObserver((entradas) => {
      for (const { target: el, isIntersecting } of entradas) {
        if (!vistos.has(el)) {
          vistos.add(el);
          if (isIntersecting) io.unobserve(el);
          else el.classList.add('rv-espera');
          continue;
        }
        if (isIntersecting) {
          el.classList.replace('rv-espera', 'rv-entra');
          io.unobserve(el);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach((el) => io.observe(el));
  }

  /* 3 · Números: contam até o valor final. O valor certo já está no HTML (SEO e sem JS). */
  if (!semMovimento && temIO) {
    const formata = (v, casas) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    const conta = (el) => {
      const fim = Number(el.dataset.conta);
      const casas = (el.dataset.conta.split('.')[1] || '').length;
      const t0 = performance.now();
      const passo = (t) => {
        const p = Math.min(1, (t - t0) / 1300);
        el.textContent = formata(fim * (1 - (1 - p) ** 3), casas);
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { conta(e.target); io.unobserve(e.target); }
    }, { threshold: .8 });
    $$('[data-conta]').forEach((el) => io.observe(el));
  }

  /* 4 · Perguntas: abre uma de cada vez. */
  const perguntas = $$('.pergunta');
  perguntas.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) perguntas.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* 5 · Lista de espera: valida e envia sem sair da página. */
  for (const form of $$('[data-form]')) {
    const email = $('input[type="email"]', form);
    const estado = $('.lista__estado', form);
    const botao = $('button[type="submit"]', form);
    const avisa = (texto, erro = false) => {
      estado.textContent = texto;
      estado.classList.toggle('is-erro', erro);
    };

    email.addEventListener('input', () => {
      if (email.getAttribute('aria-invalid') === 'true' && email.checkValidity()) {
        email.setAttribute('aria-invalid', 'false');
        avisa('');
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!email.checkValidity()) {
        email.setAttribute('aria-invalid', 'true');
        avisa('Escreva um e-mail válido, por exemplo nome@email.com.', true);
        email.focus();
        return;
      }
      if ($('[name="botcheck"]', form).value) return; // isco para robôs

      botao.disabled = true;
      avisa('Enviando…');
      try {
        const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || d.success === false) throw new Error(d.message || '');
        form.reset();
        avisa(form.dataset.ok || 'Pronto!');
      } catch (erro) {
        avisa((erro && erro.message) || 'Não deu para enviar agora. Tente de novo em alguns minutos.', true);
      } finally {
        botao.disabled = false;
      }
    });
  }
})();
