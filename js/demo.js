/* Mais Cuidado · demo.js
   Demonstração interativa. Roda inteira no navegador: não envia nada, não liga para ninguém
   e usa só pessoas, receitas e preços fictícios.
   Sem bibliotecas e sem innerHTML (compatível com Trusted Types e com o CSP do site).

   1 · utilitários   2 · dados de exemplo   3 · receita   4 · o dia (relógio, ligação, família)
   5 · a conta do mês   6 · início */
(() => {
  'use strict';

  /* 1 · UTILITÁRIOS ------------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);

  function el(tag, props, ...filhos) {
    const n = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'texto') n.textContent = v;
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const f of filhos.flat()) {
      if (f == null || f === false) continue;
      n.append(f instanceof Node ? f : String(f));
    }
    return n;
  }

  function icone(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('class', 'ic');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS(ns, 'use');
    u.setAttribute('href', '#' + id);
    s.append(u);
    return s;
  }

  const hora = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const juntar = (lista) => (lista.length < 2 ? lista.join('') : `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`);
  const saudacao = (m) => (m < 12 * 60 ? 'Bom dia' : m < 18 * 60 ? 'Boa tarde' : 'Boa noite');

  /* 2 · DADOS DE EXEMPLO (fictícios) ----------------------------------------------------- */
  // Exemplos de remédios de pressão e diabetes do Farmácia Popular. A lista oficial é a do Ministério da Saúde.
  const GRATIS = ['losartana', 'captopril', 'enalapril', 'hidroclorotiazida', 'atenolol', 'propranolol', 'metformina', 'glibenclamida', 'sinvastatina', 'insulina'];
  const ehGratis = (nome) => GRATIS.some((g) => semAcento(nome).startsWith(g));
  const PRECOS = { rosuvastatina: 38.9 }; // preços inventados
  const precoPadrao = (nome) => (ehGratis(nome) ? 0 : PRECOS[semAcento(nome)] ?? 24.9);

  const RECEITA_EXEMPLO = [
    { nome: 'Losartana', dose: '50 mg', horarios: [480, 1200] },
    { nome: 'Metformina', dose: '850 mg', horarios: [480, 1200] },
    { nome: 'Rosuvastatina', dose: '10 mg', horarios: [1200], conferir: 'A dose estava borrada na receita. Confira se é 10 mg.' }
  ];

  let seq = 0;
  const novoRemedio = (d) => ({ id: ++seq, conferir: '', ...d, preco: precoPadrao(d.nome) });

  const estado = {
    remedios: [],
    irmaos: [{ id: 1, nome: 'Juliana' }, { id: 2, nome: 'Rafael' }],
    quemComprou: 1,
    modo: 'dividir',
    pagos: new Set()
  };
  let seqIrmao = 2;

  /* 3 · RECEITA ---------------------------------------------------------------------- */
  const listaRemedios = $('#remedios');
  const botaoLer = $('#ler-receita');
  const estadoLer = $('#ler-estado');
  const formRemedio = $('#form-remedio');
  const estadoForm = $('#form-estado');

  const textoHorarios = (hs) => juntar([...hs].sort((a, b) => a - b).map(hora));

  function mudouReceita() {
    renderReceita();
    novoDia('A receita mudou, então o dia recomeçou.');
    renderConta();
  }

  function renderReceita() {
    if (!estado.remedios.length) {
      listaRemedios.replaceChildren(el('li', { class: 'remedios__vazio', texto: 'Nenhum remédio ainda. Leia a receita de exemplo ou cadastre um remédio abaixo.' }));
      return;
    }
    listaRemedios.replaceChildren(...estado.remedios.map((r) => {
      const gratis = ehGratis(r.nome);
      const item = el('li', { class: 'remedio' + (r.conferir ? ' remedio--conferir' : '') },
        el('div', { class: 'remedio__topo' },
          el('strong', { texto: `${r.nome} ${r.dose}`.trim() }),
          el('span', { class: 'etiqueta' + (gratis ? ' etiqueta--gratis' : ''), texto: gratis ? 'Grátis no Farmácia Popular' : 'Pago' })
        ),
        el('p', { class: 'remedio__horas', texto: `Horários: ${textoHorarios(r.horarios)}` }),
        el('button', {
          class: 'remedio__tirar', type: 'button', 'aria-label': `Tirar ${r.nome} da lista`, texto: 'Tirar',
          onclick: () => { estado.remedios = estado.remedios.filter((x) => x.id !== r.id); mudouReceita(); }
        })
      );
      if (r.conferir) {
        const campo = el('input', { type: 'text', value: r.dose, maxlength: 20, 'aria-label': `Dose de ${r.nome}` });
        item.append(el('div', { class: 'remedio__conferir' },
          el('p', null, icone('i-alerta'), el('span', { texto: r.conferir + ' Até lá, ele não entra no dia.' })),
          el('div', { class: 'remedio__conferir-acao' },
            campo,
            el('button', {
              class: 'botao botao--verde botao--pequeno', type: 'button', texto: 'Conferi, está certo',
              onclick: () => { r.dose = campo.value.trim() || r.dose; r.conferir = ''; mudouReceita(); }
            })
          )
        ));
      }
      return item;
    }));
  }

  botaoLer.addEventListener('click', () => {
    botaoLer.disabled = true;
    estadoLer.textContent = 'Lendo a receita…';
    setTimeout(() => {
      estado.remedios = RECEITA_EXEMPLO.map((r) => novoRemedio({ ...r, horarios: [...r.horarios] }));
      botaoLer.disabled = false;
      estadoLer.textContent = 'Pronto: 3 remédios lidos. Um ficou marcado para você conferir.';
      mudouReceita();
    }, 1200);
  });

  formRemedio.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = formRemedio.elements.nome.value.trim().replace(/\s+/g, ' ');
    const dose = formRemedio.elements.dose.value.trim();
    const horarios = [...formRemedio.querySelectorAll('input[name="horario"]:checked')].map((c) => Number(c.value));
    if (!nome) { estadoForm.textContent = 'Escreva o nome do remédio.'; formRemedio.elements.nome.focus(); return; }
    if (!horarios.length) { estadoForm.textContent = 'Marque pelo menos um horário.'; return; }
    estado.remedios.push(novoRemedio({ nome: nome.charAt(0).toUpperCase() + nome.slice(1), dose, horarios }));
    formRemedio.reset();
    estadoForm.textContent = `${nome} entrou na lista.`;
    mudouReceita();
  });

  /* 4 · O DIA ------------------------------------------------------------------------ */
  const INICIO = 7 * 60 + 50;
  const FIM = 23 * 60;
  const ESPERA = 15; // minutos sem confirmação até a ligação
  const PENDENTES = ['lembrete', 'aguardando', 'semconfirmar', 'familia'];

  const telaCida = $('#tela-cida');
  const telaFamilia = $('#tela-familia');
  const painelLigacao = $('#ligacao');
  const relogio = $('#relogio');
  const notaDia = $('#dia-nota');
  const bTocar = $('#b-tocar');
  const b15 = $('#b-15');
  const bProximo = $('#b-proximo');
  const bRecomecar = $('#b-recomecar');

  let sim;
  let timer = null;

  const contatos = () => estado.irmaos.map((i) => i.nome);
  const filha = () => contatos()[0] || 'família';

  function novoDia(nota = '') {
    pausar();
    const grupos = new Map();
    for (const r of estado.remedios) {
      if (r.conferir) continue;
      for (const h of r.horarios) {
        if (!grupos.has(h)) grupos.set(h, []);
        grupos.get(h).push(`${r.nome} ${r.dose}`.trim());
      }
    }
    sim = {
      min: INICIO,
      versao: 0,
      doses: [...grupos.entries()].sort((a, b) => a[0] - b[0]).map(([h, nomes]) => ({
        hora: h, nomes, status: 'agendada', tentativas: 0, proxima: null, nota: `Às ${hora(h)}`
      })),
      chamada: null,
      conversa: [],
      feed: [],
      retornoEm: null,
      nota
    };
    renderDia();
  }

  const mudou = () => { sim.versao++; };
  const fala = (quem, texto) => { sim.conversa.push({ quem, texto }); mudou(); };
  const aviso = (tipo, texto) => { sim.feed.unshift({ min: sim.min, tipo, texto }); mudou(); };
  const setStatus = (d, status, nota) => { d.status = status; if (nota) d.nota = nota; mudou(); };

  function tomou(d, por) {
    setStatus(d, 'tomada', `Tomou às ${hora(sim.min)} (${por === 'app' ? 'tocou em Tomei' : 'confirmou na ligação'})`);
    aviso('ok', por === 'app'
      ? `Dona Cida tocou em “Tomei”: remédio das ${hora(d.hora)}.`
      : `Dona Cida confirmou na ligação que tomou o remédio das ${hora(d.hora)}.`);
  }

  // Avança um minuto. Devolve false quando o relógio tem que parar (ligação aberta ou fim do dia).
  function avancar() {
    if (sim.chamada || sim.min >= FIM) return false;
    sim.min++;
    if (sim.retornoEm == null) sim.nota = '';
    verificar();
    return !sim.chamada && sim.min < FIM;
  }

  function verificar() {
    const m = sim.min;
    if (sim.retornoEm != null && m >= sim.retornoEm) {
      sim.retornoEm = null;
      abrirRetorno();
      return;
    }
    for (const d of sim.doses) {
      if (d.status === 'agendada' && m >= d.hora) {
        d.proxima = d.hora + ESPERA;
        setStatus(d, 'lembrete', `Lembrete às ${hora(d.hora)} · esperando o “Tomei”`);
      }
      if (['lembrete', 'aguardando', 'semconfirmar'].includes(d.status) && m >= d.proxima) {
        abrirChamada(d);
        return;
      }
    }
  }

  function abrirChamada(d) {
    d.tentativas++;
    sim.chamada = { tipo: 'lembrete', dose: d, etapa: 'como', inicio: sim.min };
    sim.conversa = [];
    fala('sistema', `${hora(sim.min)} · Ligando para Dona Cida (${d.tentativas}.ª tentativa). Remédio das ${hora(d.hora)} sem confirmação.`);
    fala('assistente', d.tentativas === 1
      ? `${saudacao(sim.min)}, Dona Cida! Aqui é a assistente virtual do Mais Cuidado. Como a senhora está?`
      : 'Dona Cida, é a assistente virtual do Mais Cuidado de novo. Como a senhora está?');
    pausar();
  }

  function abrirRetorno() {
    sim.chamada = { tipo: 'retorno', etapa: 'retorno', inicio: sim.min };
    sim.conversa = [];
    fala('sistema', `${hora(sim.min)} · Ligando de volta para Dona Cida, 10 minutos depois da emergência.`);
    fala('assistente', 'Dona Cida, aqui é a assistente virtual do Mais Cuidado. Alguém da família já chegou aí?');
    pausar();
  }

  function encerrar() { sim.chamada = null; mudou(); }

  function perguntarRemedio() {
    const d = sim.chamada.dose;
    fala('assistente', `A senhora já tomou o remédio das ${hora(d.hora)}? ${juntar(d.nomes)}.`);
    sim.chamada.etapa = 'remedio';
  }

  // Sem confirmação: na 1.ª tentativa, liga de novo em 15 minutos; na 2.ª, chama a família.
  function semConfirmar(d, motivo, status) {
    encerrar();
    if (d.tentativas < 2) {
      d.proxima = sim.min + ESPERA;
      setStatus(d, status, `${motivo} às ${hora(sim.min)} · nova ligação às ${hora(d.proxima)}`);
    } else {
      chamarFamilia(d, motivo);
    }
  }

  function chamarFamilia(d, motivo) {
    const quem = filha();
    setStatus(d, 'familia', `Sem confirmação · família avisada às ${hora(sim.min)}`);
    if (!contatos().length) {
      fala('sistema', 'Nenhum contato da família cadastrado na parte 3. No app, o cadastro pede pelo menos um.');
    } else {
      fala('sistema', `${hora(sim.min)} · Ligando para ${quem} (contato 1).`);
      fala('assistente', `Oi, ${quem}. Aqui é do Mais Cuidado. Não consegui confirmar o remédio das ${hora(d.hora)} com a Dona Cida. Pode tentar falar com ela? Obrigada.`);
    }
    aviso('alerta', `Remédio das ${hora(d.hora)} sem confirmação (${motivo.toLowerCase()}). Ligamos para ${quem}. Todos os irmãos receberam este aviso.`);
  }

  function emergencia(frase) {
    const d = sim.chamada.dose;
    fala('cida', frase);
    fala('assistente', 'Dona Cida, vou chamar a sua família agora. Vou desligar para deixar a linha livre. Daqui a pouco eu ligo de volta.');
    fala('sistema', 'A assistente parou de falar do remédio e desligou.');
    encerrar();
    const lista = contatos();
    let atendeu = '';
    if (!lista.length) {
      fala('sistema', 'Nenhum contato da família cadastrado na parte 3. No app, o cadastro pede pelo menos um.');
    } else {
      lista.forEach((nome, i) => {
        if (atendeu) return;
        // Na demonstração, o primeiro contato não atende, para mostrar que ela segue para o próximo.
        const naoAtende = i === 0 && lista.length > 1;
        fala('sistema', `${hora(sim.min)} · Ligando para ${nome} (contato ${i + 1})… ${naoAtende ? 'não atendeu.' : 'atendeu.'}`);
        if (!naoAtende) atendeu = nome;
      });
      fala('assistente', `${atendeu}, aqui é a assistente virtual do Mais Cuidado. A Dona Cida disse agora: “${frase}” Pode ir até ela ou chamar ajuda? Em emergência, ligue para o SAMU, 192.`);
    }
    setStatus(d, 'emergencia', `Emergência às ${hora(sim.min)} · família chamada`);
    aviso('emergencia', `EMERGÊNCIA. Na ligação das ${hora(sim.min)}, Dona Cida disse: “${frase}”${atendeu ? ` ${atendeu} atendeu e está indo.` : ''}`);
    sim.retornoEm = sim.min + 10;
    sim.nota = `A assistente liga de volta para a Dona Cida às ${hora(sim.retornoEm)}. Avance o relógio.`;
  }

  function responder(chave) {
    const c = sim.chamada;
    const d = c.dose;
    switch (chave) {
      case 'bem':
        fala('cida', 'Estou bem, graças a Deus.');
        perguntarRemedio();
        break;
      case 'queixa':
        fala('cida', 'Estou um pouco tonta.');
        fala('assistente', 'Obrigada por me contar. Vou avisar a sua família, do jeito que a senhora falou.');
        aviso('queixa', `Na ligação das ${hora(c.inicio)}, Dona Cida disse: “Estou um pouco tonta.”`);
        perguntarRemedio();
        break;
      case 'peito':
        emergencia('Estou com dor no peito.');
        break;
      case 'queda':
        emergencia('Caí e não consigo levantar.');
        break;
      case 'naoatende':
        fala('sistema', 'Chamou até o fim e ninguém atendeu.');
        semConfirmar(d, 'Não atendeu', 'aguardando');
        break;
      case 'tomei':
        fala('cida', 'Já tomei, sim.');
        fala('assistente', 'Que ótimo! Vou marcar aqui. Até mais, Dona Cida.');
        encerrar();
        tomou(d, 'ligacao');
        break;
      case 'ainda':
        fala('cida', 'Ainda não tomei.');
        fala('assistente', d.tentativas < 2
          ? `Então, por favor, tome agora, com um copo de água. Eu ligo de novo às ${hora(sim.min + ESPERA)} para saber se deu certo.`
          : 'Tudo bem. Vou pedir para alguém da família falar com a senhora. Até já.');
        semConfirmar(d, 'Disse que ainda não tomou', 'aguardando');
        break;
      case 'tabom':
        fala('cida', 'Tá bom.');
        if (c.etapa === 'remedio') {
          fala('regra', '“Tá bom” não conta como tomado. A assistente pergunta de novo.');
          fala('assistente', `Desculpe, não entendi direito. A senhora já tomou o remédio das ${hora(d.hora)}?`);
          c.etapa = 'remedio2';
        } else {
          fala('assistente', d.tentativas < 2
            ? `Tudo bem. Vou deixar marcado como sem confirmação e ligo de novo às ${hora(sim.min + ESPERA)}.`
            : 'Tudo bem. Vou pedir para alguém da família falar com a senhora. Até já.');
          semConfirmar(d, 'Respondeu só “tá bom”', 'semconfirmar');
        }
        break;
      case 'chegou':
        fala('cida', `Sim, ${filha() === 'família' ? 'minha família' : 'a ' + filha()} já chegou.`);
        fala('assistente', 'Que bom. Fico mais tranquila. Se precisar, ligue para o SAMU, 192.');
        encerrar();
        aviso('ok', 'Ligação de volta: Dona Cida disse que a família já chegou.');
        break;
      case 'ninguem':
        fala('cida', 'Ainda não chegou ninguém.');
        fala('assistente', 'Vou avisar a sua família de novo agora. Se piorar, ligue para o SAMU, 192.');
        encerrar();
        aviso('emergencia', 'Ligação de volta: Dona Cida disse que ainda não chegou ninguém. Vá até ela ou ligue para o SAMU, 192.');
        break;
    }
    renderDia();
    const ultimo = painelLigacao.querySelector('.ligacao__opcoes button');
    if (ultimo) ultimo.focus({ preventScroll: true });
  }

  const OPCOES = {
    como: [['Estou bem', 'bem'], ['Estou um pouco tonta', 'queixa'], ['Estou com dor no peito', 'peito'], ['Caí e não consigo levantar', 'queda'], ['(Não atende o telefone)', 'naoatende']],
    remedio: [['Já tomei, sim', 'tomei'], ['Ainda não', 'ainda'], ['Tá bom', 'tabom']],
    retorno: [['Sim, a família chegou', 'chegou'], ['Ainda não chegou ninguém', 'ninguem']]
  };
  OPCOES.remedio2 = OPCOES.remedio;

  // Controles do relógio
  function tocar() {
    if (timer) { pausar(); return; }
    if (sim.chamada || sim.min >= FIM || !sim.doses.length) return;
    timer = setInterval(() => {
      const segue = avancar();
      renderDia();
      if (!segue) pausar();
    }, 120);
    renderControles();
  }

  function pausar() {
    if (timer) clearInterval(timer);
    timer = null;
    if (sim) renderControles();
  }

  b15.addEventListener('click', () => {
    pausar();
    for (let i = 0; i < 15; i++) if (!avancar()) break;
    renderDia();
  });

  bProximo.addEventListener('click', () => {
    pausar();
    const v = sim.versao;
    while (avancar() && sim.versao === v) { /* avança até algo mudar */ }
    renderDia();
  });

  bTocar.addEventListener('click', tocar);
  bRecomecar.addEventListener('click', () => novoDia('Dia recomeçado às 7:50.'));

  // Desenho do dia
  function renderControles() {
    const parado = !!sim.chamada || sim.min >= FIM || !sim.doses.length;
    bTocar.textContent = timer ? '⏸ Pausar' : sim.min > INICIO ? '▶ Continuar' : '▶ Começar o dia';
    bTocar.disabled = parado && !timer;
    b15.disabled = parado;
    bProximo.disabled = parado;
  }

  function renderCida() {
    const m = sim.min;
    const pend = sim.doses.find((d) => PENDENTES.includes(d.status));
    const filhos = [el('p', { class: 'celular__ola', texto: `${saudacao(m)}, Cida` })];

    if (!sim.doses.length) {
      filhos.push(el('p', { class: 'celular__titulo', texto: 'Sem remédios' }), el('p', { class: 'cida-calma', texto: 'Cadastre os remédios na parte 1.' }));
    } else if (sim.chamada) {
      filhos.push(el('p', { class: 'celular__titulo', texto: 'Em ligação' }),
        el('div', { class: 'cida-ligando' }, icone('i-fone'), el('span', { texto: 'Assistente do Mais Cuidado' })));
    } else if (pend) {
      filhos.push(
        el('p', { class: 'celular__titulo', texto: 'Hora do remédio' }),
        el('div', { class: 'lembrete' },
          el('span', { class: 'lembrete__hora', texto: hora(pend.hora) }),
          ...pend.nomes.map((n) => el('span', { class: 'lembrete__nome', texto: n })),
          el('small', { texto: '1 comprimido de cada, com água' })
        ),
        el('button', {
          class: 'tomei', type: 'button', texto: 'Tomei',
          onclick: () => { tomou(pend, 'app'); renderDia(); }
        })
      );
    } else {
      const prox = sim.doses.find((d) => d.status === 'agendada');
      filhos.push(el('p', { class: 'celular__titulo', texto: 'Tudo certo' }),
        el('p', { class: 'cida-calma', texto: prox ? `Próximo remédio às ${hora(prox.hora)}.` : 'Os remédios de hoje acabaram.' }));
    }
    filhos.push(el('button', {
      class: 'ligar', type: 'button', texto: 'Ligar para a família', disabled: !!sim.chamada || !sim.doses.length,
      onclick: () => { aviso('info', `Dona Cida tocou em “Ligar para a família” às ${hora(sim.min)}. No app, o celular liga para ${filha()}.`); renderDia(); }
    }));
    telaCida.replaceChildren(...filhos);
  }

  function renderLigacao() {
    const c = sim.chamada;
    const topo = el('p', { class: 'ligacao__estado' + (c ? ' is-ativa' : '') },
      icone('i-fone'), el('span', { texto: c ? `Em ligação · ${hora(c.inicio)}` : 'Sem ligação agora' }));
    const conversa = sim.conversa.length
      ? el('ol', { class: 'dialogo', 'aria-live': 'polite' }, ...sim.conversa.map((l) => el('li', {
        class: `fala fala--${l.quem}`
      }, l.quem === 'assistente' || l.quem === 'cida' ? el('small', { texto: l.quem === 'assistente' ? 'Assistente' : 'Dona Cida' }) : null, l.texto)))
      : el('p', { class: 'ligacao__dica', texto: `Quando o remédio fica ${ESPERA} minutos sem confirmação, a assistente liga e a conversa aparece aqui.` });
    const partes = [topo, conversa];
    if (c) {
      partes.push(el('div', { class: 'ligacao__opcoes', role: 'group', 'aria-label': 'O que a Dona Cida responde' },
        el('p', { texto: 'O que a Dona Cida responde?' }),
        ...OPCOES[c.etapa].map(([rotulo, chave]) => el('button', {
          class: 'botao botao--pequeno ' + (['peito', 'queda'].includes(chave) ? 'botao--alerta' : 'botao--contorno'),
          type: 'button', texto: rotulo, onclick: () => responder(chave)
        }))
      ));
    }
    painelLigacao.replaceChildren(...partes);
  }

  function renderFamilia() {
    const classe = { tomada: ' dose--ok', familia: ' dose--alerta', emergencia: ' dose--alerta', lembrete: ' dose--espera', aguardando: ' dose--espera', semconfirmar: ' dose--espera' };
    const filhos = [
      el('p', { class: 'celular__ola', texto: `Olá, ${filha()}` }),
      el('p', { class: 'celular__titulo', texto: 'Hoje, Dona Cida' })
    ];
    if (!sim.doses.length) {
      filhos.push(el('p', { class: 'cida-calma', texto: 'Nenhum remédio cadastrado ainda.' }));
    } else {
      filhos.push(el('ul', { class: 'doses' }, ...sim.doses.map((d) => el('li', { class: 'dose' + (classe[d.status] || '') },
        el('span', { class: 'dose__marca' }, d.status === 'tomada' ? icone('i-check') : d.status === 'familia' || d.status === 'emergencia' ? '!' : ''),
        `${hora(d.hora)} · ${juntar(d.nomes)}`,
        el('small', { texto: d.nota })
      ))));
    }
    filhos.push(el('p', { class: 'avisos__titulo', texto: 'Avisos' }));
    filhos.push(sim.feed.length
      ? el('ul', { class: 'avisos', 'aria-live': 'polite' }, ...sim.feed.slice(0, 8).map((a) => el('li', { class: `aviso aviso--${a.tipo}` },
        el('small', { texto: hora(a.min) }), a.texto)))
      : el('p', { class: 'avisos__vazio', texto: 'Nenhum aviso por enquanto.' }));
    telaFamilia.replaceChildren(...filhos);
  }

  function renderDia() {
    relogio.textContent = hora(sim.min);
    const aConferir = estado.remedios.filter((r) => r.conferir).length;
    if (!sim.doses.length) {
      notaDia.replaceChildren(aConferir ? 'Confira o remédio marcado na parte 1 para ele entrar no dia, ou ' : 'Ainda não há remédios. ', el('button', {
        class: 'link-botao', type: 'button', texto: aConferir ? 'volte para a receita' : 'Usar a receita de exemplo',
        onclick: () => { if (!aConferir) botaoLer.click(); document.getElementById('receita').scrollIntoView({ behavior: 'smooth' }); }
      }));
    } else if (sim.chamada) {
      notaDia.textContent = 'O relógio parou durante a ligação. Escolha a resposta da Dona Cida.';
    } else if (sim.min >= FIM) {
      notaDia.textContent = 'Fim do dia na demonstração. Recomece para ver de novo.';
    } else if (aConferir && sim.min === INICIO) {
      notaDia.textContent = `${aConferir === 1 ? '1 remédio espera' : aConferir + ' remédios esperam'} você conferir na parte 1 e ainda não ${aConferir === 1 ? 'entrou' : 'entraram'} no dia.`;
    } else {
      notaDia.textContent = sim.nota;
    }
    renderCida();
    renderLigacao();
    renderFamilia();
    renderControles();
  }

  /* 5 · A CONTA DO MÊS ----------------------------------------------------------------- */
  const linhasConta = $('#conta-linhas');
  const totalConta = $('#conta-total');
  const listaIrmaos = $('#irmaos');
  const formIrmao = $('#form-irmao');
  const campoIrmao = $('#irmao-nome');
  const seletorQuem = $('#quem');
  const rotuloQuem = $('#quem-rotulo');
  const resultado = $('#resultado');
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  const caixas = (r) => r.horarios.length; // 30 comprimidos por caixa, 1 comprimido por horário
  const custoMes = (r) => (ehGratis(r.nome) ? 0 : r.preco * caixas(r));
  const total = () => estado.remedios.reduce((s, r) => s + custoMes(r), 0);
  const chavePix = (nome) => `${semAcento(nome).replace(/[^a-z0-9]+/g, '.')}@exemplo.com`;

  function renderConta() {
    if (!estado.remedios.length) {
      linhasConta.replaceChildren(el('tr', null, el('td', { colspan: 4, class: 'tabela-conta__vazio', texto: 'Cadastre os remédios na parte 1.' })));
    } else {
      linhasConta.replaceChildren(...estado.remedios.map((r) => {
        const gratis = ehGratis(r.nome);
        const celulaMes = el('td', { texto: gratis ? 'R$ 0,00' : reais(custoMes(r)) });
        const preco = gratis
          ? el('span', { class: 'etiqueta etiqueta--gratis', texto: 'Grátis' })
          : el('label', { class: 'preco' }, el('span', { class: 'visual-oculto', texto: `Preço da caixa de ${r.nome}` }), 'R$ ',
            el('input', {
              type: 'number', min: 0, max: 9999, step: '0.01', inputmode: 'decimal', value: r.preco.toFixed(2),
              oninput: (e) => {
                const v = parseFloat(e.target.value);
                r.preco = Number.isFinite(v) && v >= 0 ? Math.min(v, 9999) : 0;
                celulaMes.textContent = reais(custoMes(r));
                renderTotais();
              }
            }));
        return el('tr', null,
          el('th', { scope: 'row', texto: `${r.nome} ${r.dose}`.trim() }),
          el('td', { texto: String(caixas(r)) }),
          el('td', null, preco),
          celulaMes);
      }));
    }
    renderIrmaos();
    renderTotais();
  }

  function renderIrmaos() {
    listaIrmaos.replaceChildren(...estado.irmaos.map((i) => el('li', null,
      el('span', { class: 'irmao__inicial', 'aria-hidden': 'true', texto: i.nome.charAt(0).toUpperCase() }),
      el('span', { class: 'irmao__nome', texto: i.nome }),
      estado.irmaos.length > 1 ? el('button', {
        class: 'remedio__tirar', type: 'button', texto: 'Tirar', 'aria-label': `Tirar ${i.nome}`,
        onclick: () => {
          estado.irmaos = estado.irmaos.filter((x) => x.id !== i.id);
          estado.pagos.delete(i.id);
          if (estado.quemComprou === i.id) estado.quemComprou = estado.irmaos[0].id;
          renderIrmaos(); renderTotais(); renderDia();
        }
      }) : null
    )));
    seletorQuem.replaceChildren(...estado.irmaos.map((i) => el('option', { value: i.id, texto: i.nome, selected: i.id === estado.quemComprou })));
  }

  function renderTotais() {
    const t = total();
    totalConta.textContent = reais(t);
    rotuloQuem.hidden = estado.modo !== 'dividir';
    const partes = [];

    if (t === 0) {
      partes.push(el('p', { class: 'resultado__destaque', texto: 'Este mês está tudo de graça. Ninguém precisa pagar nada.' }));
    } else if (estado.modo === 'dividir') {
      const comprador = estado.irmaos.find((i) => i.id === estado.quemComprou) || estado.irmaos[0];
      const n = estado.irmaos.length;
      const parte = Math.round((t / n) * 100) / 100;
      partes.push(el('p', { class: 'resultado__destaque', texto: `${comprador.nome} comprou ${reais(t)}. Dividido por ${n}: ${reais(parte)} para cada um.` }));
      const devedores = estado.irmaos.filter((i) => i.id !== comprador.id);
      if (!devedores.length) partes.push(el('p', { texto: 'Cadastre outro irmão para dividir a conta.' }));
      const chave = chavePix(comprador.nome);
      partes.push(el('ul', { class: 'devem' }, ...devedores.map((i) => {
        const pago = estado.pagos.has(i.id);
        const msg = el('span', { class: 'devem__msg', role: 'status' });
        return el('li', { class: pago ? 'is-pago' : '' },
          el('span', { class: 'irmao__inicial', 'aria-hidden': 'true', texto: i.nome.charAt(0).toUpperCase() }),
          el('span', { class: 'devem__texto' }, el('strong', { texto: i.nome }), pago ? ` pagou ${reais(parte)} ✓` : ` deve ${reais(parte)} para ${comprador.nome}`),
          pago ? null : el('button', {
            class: 'botao botao--contorno botao--pequeno', type: 'button', texto: 'Copiar Pix',
            onclick: async () => {
              try { await navigator.clipboard.writeText(chave); msg.textContent = `Chave copiada: ${chave}`; } catch { msg.textContent = `Chave Pix (fictícia): ${chave}`; }
            }
          }),
          el('button', {
            class: 'botao botao--pequeno ' + (pago ? 'botao--contorno' : 'botao--verde'), type: 'button', texto: pago ? 'Desfazer' : 'Já paguei',
            onclick: () => { if (pago) estado.pagos.delete(i.id); else estado.pagos.add(i.id); renderTotais(); }
          }),
          msg);
      })));
    } else {
      const agora = new Date();
      partes.push(el('p', { class: 'resultado__destaque', texto: `Cada mês um compra tudo: ${reais(t)} por mês.` }));
      partes.push(el('ol', { class: 'rodizio' }, ...Array.from({ length: Math.max(4, estado.irmaos.length) }, (_, k) => {
        const mes = MESES[(agora.getMonth() + k) % 12];
        const quem = estado.irmaos[k % estado.irmaos.length].nome;
        return el('li', { class: k === 0 ? 'is-agora' : '' }, el('span', { texto: mes.charAt(0).toUpperCase() + mes.slice(1) }), el('strong', { texto: k === 0 ? `vez de ${quem}` : quem }));
      })));
    }
    resultado.replaceChildren(...partes);
  }

  seletorQuem.addEventListener('change', () => { estado.quemComprou = Number(seletorQuem.value); estado.pagos.clear(); renderTotais(); });
  for (const r of document.querySelectorAll('input[name="modo"]')) {
    r.addEventListener('change', () => { if (r.checked) { estado.modo = r.value; renderTotais(); } });
  }
  formIrmao.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = campoIrmao.value.trim().replace(/\s+/g, ' ');
    if (!nome) { campoIrmao.focus(); return; }
    if (estado.irmaos.length >= 6) return;
    estado.irmaos.push({ id: ++seqIrmao, nome: nome.charAt(0).toUpperCase() + nome.slice(1) });
    campoIrmao.value = '';
    renderIrmaos(); renderTotais(); renderDia();
  });

  /* 6 · INÍCIO ------------------------------------------------------------------------ */
  renderReceita();
  novoDia();
  renderConta();
})();
