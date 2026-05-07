(() => {
  'use strict';

  const form = document.getElementById('laudo-form');
  const preview = document.getElementById('preview');
  const condutaTextarea = form.querySelector('textarea[name="conduta"]');
  const condutaHint = document.getElementById('condutaHint');
  const tpl = document.getElementById('tpl-findings');
  const copyStatus = document.getElementById('copy-status');

  for (const block of form.querySelectorAll('.findings')) {
    block.appendChild(tpl.content.cloneNode(true));
    for (const input of block.querySelectorAll('input,select,textarea')) {
      if (input.name) input.name = `${input.name}_${block.dataset.side}`;
    }
    for (const toggle of block.querySelectorAll('[data-toggle]')) {
      toggle.dataset.toggle = `${toggle.dataset.toggle}_${block.dataset.side}`;
    }
    for (const body of block.querySelectorAll('[data-block]')) {
      body.dataset.block = `${body.dataset.block}_${block.dataset.side}`;
      body.hidden = true;
    }
  }

  form.addEventListener('change', (e) => {
    if (e.target.matches('[data-toggle]')) {
      const key = e.target.dataset.toggle;
      const body = form.querySelector(`[data-block="${key}"]`);
      if (body) body.hidden = !e.target.checked;
    }
    render();
  });
  form.addEventListener('input', render);

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (!confirm('Limpar todos os campos do laudo?')) return;
    form.reset();
    for (const body of form.querySelectorAll('[data-block]')) body.hidden = true;
    render();
  });

  document.getElementById('btn-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.textContent);
      flash('Laudo copiado!');
    } catch {
      const range = document.createRange();
      range.selectNode(preview);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      document.execCommand('copy');
      window.getSelection().removeAllRanges();
      flash('Laudo copiado!');
    }
  });

  document.getElementById('btn-print').addEventListener('click', () => window.print());

  function flash(msg) {
    copyStatus.textContent = msg;
    setTimeout(() => (copyStatus.textContent = ''), 2200);
  }

  // ---------- Tabelas de descrição ----------
  const COMPOSICAO = {
    A: 'Categoria A — As mamas são predominantemente adiposas.',
    B: 'Categoria B — Há áreas dispersas de densidades fibroglandulares.',
    C: 'Categoria C — Mamas heterogeneamente densas, o que pode obscurecer pequenas massas.',
    D: 'Categoria D — Mamas extremamente densas, com sensibilidade reduzida da mamografia.',
  };

  const QUADRANTES = {
    QSL: 'quadrante superior lateral',
    QIL: 'quadrante inferior lateral',
    QSM: 'quadrante superior medial',
    QIM: 'quadrante inferior medial',
    UQSup: 'união dos quadrantes superiores',
    UQInf: 'união dos quadrantes inferiores',
    UQLat: 'união dos quadrantes laterais',
    UQMed: 'união dos quadrantes mediais',
    retroareolar: 'região retroareolar',
    prolongamento: 'prolongamento axilar',
  };

  const PROFUND = { anterior: 'terço anterior', medio: 'terço médio', posterior: 'terço posterior' };

  const CALC_BENIGNA = {
    cutaneas: 'cutâneas',
    vasculares: 'vasculares',
    grosseiras: 'grosseiras (popcorn-like)',
    bastonete: 'grandes em bastonete',
    redondas: 'redondas',
    cascaOvo: 'em casca de ovo',
    leiteCalcio: 'com leite de cálcio',
    suturas: 'em fios de sutura',
    distroficas: 'distróficas',
  };

  const CALC_SUSPEITA = {
    amorfas: 'amorfas',
    grosseiraHeterogenea: 'grosseiras heterogêneas',
    finaPleomorfica: 'finas pleomórficas',
    finaLinear: 'finas lineares ou finas lineares ramificadas',
  };

  const CALC_DISTRIB = {
    difusa: 'distribuição difusa',
    regional: 'distribuição regional',
    agrupada: 'agrupadas (cluster)',
    linear: 'distribuição linear',
    segmentar: 'distribuição segmentar',
  };

  const ASSIM_TIPO = {
    assimetria: 'assimetria',
    global: 'assimetria global',
    focal: 'assimetria focal',
    desenvolvimento: 'assimetria em desenvolvimento',
  };

  const ASSOC = {
    retracaoCutanea: 'retração cutânea',
    espessamentoCutaneo: 'espessamento cutâneo',
    retracaoMamilar: 'retração mamilar',
    espessamentoTrabecular: 'espessamento trabecular',
    linfonodoAxilar: 'linfonodos axilares de aspecto suspeito',
  };

  const BIRADS = {
    '0': {
      nome: 'Categoria 0 — Avaliação incompleta',
      conduta: 'Sugere-se complementação com incidências mamográficas adicionais e/ou ultrassonografia mamária e comparação com exames anteriores.',
    },
    '1': {
      nome: 'Categoria 1 — Negativa',
      conduta: 'Recomenda-se controle mamográfico de rotina conforme faixa etária e fatores de risco.',
    },
    '2': {
      nome: 'Categoria 2 — Achados benignos',
      conduta: 'Recomenda-se controle mamográfico de rotina conforme faixa etária e fatores de risco.',
    },
    '3': {
      nome: 'Categoria 3 — Provavelmente benigno',
      conduta: 'Recomenda-se controle mamográfico em curto intervalo (6 meses) por dois anos para confirmação de estabilidade.',
    },
    '4A': {
      nome: 'Categoria 4A — Suspeita baixa de malignidade',
      conduta: 'Recomenda-se avaliação histopatológica por biópsia percutânea.',
    },
    '4B': {
      nome: 'Categoria 4B — Suspeita moderada de malignidade',
      conduta: 'Recomenda-se avaliação histopatológica por biópsia percutânea.',
    },
    '4C': {
      nome: 'Categoria 4C — Suspeita alta de malignidade',
      conduta: 'Recomenda-se avaliação histopatológica por biópsia percutânea.',
    },
    '5': {
      nome: 'Categoria 5 — Altamente sugestivo de malignidade',
      conduta: 'Recomenda-se avaliação histopatológica e encaminhamento ao serviço de mastologia/oncologia.',
    },
    '6': {
      nome: 'Categoria 6 — Malignidade comprovada por biópsia',
      conduta: 'Recomenda-se conduta conforme planejamento oncológico.',
    },
  };

  // ---------- Helpers ----------
  const get = (name) => {
    const el = form.elements[name];
    if (!el) return '';
    if (el instanceof RadioNodeList) {
      const checked = [...el].find((i) => i.checked);
      return checked ? checked.value : '';
    }
    return el.value || '';
  };

  const getAll = (name) => {
    const els = form.querySelectorAll(`[name="${name}"]`);
    return [...els].filter((e) => e.checked).map((e) => e.value);
  };

  const isOn = (key) => {
    const el = form.querySelector(`[data-toggle="${key}"]`);
    return !!(el && el.checked);
  };

  const fmtDate = (s) => {
    if (!s) return '';
    const [y, m, d] = s.split('-');
    return `${d}/${m}/${y}`;
  };

  const join = (arr, sep = ', ') => arr.filter(Boolean).join(sep);

  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

  function localizacao({ quadrante, hora, profundidade, distancia }) {
    const partes = [];
    if (quadrante) partes.push(QUADRANTES[quadrante] || quadrante);
    if (hora) partes.push(`às ${hora}`);
    if (profundidade) partes.push(PROFUND[profundidade]);
    if (distancia) partes.push(`a ${distancia} cm do mamilo`);
    return join(partes);
  }

  function descreverMassa(side) {
    if (!isOn(`massa_${side}`)) return '';
    const forma = get(`massa_forma_${side}`);
    const margens = get(`massa_margens_${side}`);
    const densidade = get(`massa_densidade_${side}`);
    const tamanho = get(`massa_tamanho_${side}`);
    const loc = localizacao({
      quadrante: get(`massa_quadrante_${side}`),
      hora: get(`massa_hora_${side}`),
      profundidade: get(`massa_profundidade_${side}`),
      distancia: get(`massa_distancia_${side}`),
    });
    const desc = [];
    if (forma) desc.push(`forma ${forma}`);
    if (margens) desc.push(`margens ${margens}`);
    if (densidade) {
      const txt = {
        alta: 'alta densidade',
        igual: 'densidade semelhante ao parênquima',
        baixa: 'baixa densidade',
        gordurosa: 'contendo gordura',
      }[densidade];
      desc.push(txt);
    }
    let frase = `Massa de ${join(desc) || 'características descritas'}`;
    if (tamanho) frase += `, medindo ${tamanho} mm`;
    if (loc) frase += `, localizada em ${loc}`;
    return frase + '.';
  }

  function descreverCalc(side) {
    if (!isOn(`calc_${side}`)) return '';
    const benignas = getAll(`calc_benigna_${side}`).map((k) => CALC_BENIGNA[k]);
    const suspeitas = getAll(`calc_suspeita_${side}`).map((k) => CALC_SUSPEITA[k]);
    const distrib = get(`calc_distribuicao_${side}`);
    const loc = localizacao({
      quadrante: get(`calc_quadrante_${side}`),
      hora: get(`calc_hora_${side}`),
      distancia: get(`calc_distancia_${side}`),
    });
    const morfo = [];
    if (benignas.length) morfo.push(`tipicamente benignas (${join(benignas)})`);
    if (suspeitas.length) morfo.push(`de morfologia suspeita: ${join(suspeitas)}`);
    let frase = 'Calcificações';
    if (morfo.length) frase += ` ${join(morfo, '; ')}`;
    if (distrib) frase += `, com ${CALC_DISTRIB[distrib]}`;
    if (loc) frase += `, em ${loc}`;
    return frase + '.';
  }

  function descreverDistor(side) {
    if (!isOn(`distor_${side}`)) return '';
    const loc = localizacao({
      quadrante: get(`distor_quadrante_${side}`),
      hora: get(`distor_hora_${side}`),
      profundidade: get(`distor_profundidade_${side}`),
      distancia: get(`distor_distancia_${side}`),
    });
    return `Distorção arquitetural${loc ? ` em ${loc}` : ''}.`;
  }

  function descreverAssim(side) {
    if (!isOn(`assim_${side}`)) return '';
    const tipo = get(`assim_tipo_${side}`);
    const loc = localizacao({
      quadrante: get(`assim_quadrante_${side}`),
      hora: get(`assim_hora_${side}`),
      profundidade: get(`assim_profundidade_${side}`),
    });
    const nome = ASSIM_TIPO[tipo] || 'assimetria';
    return `${cap(nome)}${loc ? ` em ${loc}` : ''}.`;
  }

  function achadosDaMama(side) {
    const itens = [
      descreverMassa(side),
      descreverCalc(side),
      descreverDistor(side),
      descreverAssim(side),
    ].filter(Boolean);
    const obs = get(`obs_${side}`).trim();
    if (obs) itens.push(obs);
    return itens.length ? itens.map((i) => `• ${i}`).join('\n') : 'Sem alterações detectáveis pela mamografia.';
  }

  function tecnica() {
    const mod = {
      '2d': 'Mamografia digital bilateral',
      '3d': 'Tomossíntese mamária digital bilateral',
      '2d3d': 'Mamografia digital bilateral associada à tomossíntese',
      sintetizada: 'Mamografia 2D sintetizada associada à tomossíntese',
    }[get('modalidade')] || 'Mamografia digital bilateral';

    const incidencias = getAll('incidencia');
    const extras = getAll('incidenciaExtra').map(
      (k) =>
        ({
          compressao: 'compressão localizada',
          magnificada: 'magnificada',
          cleopatra: 'Cleópatra',
          axilar: 'axilar',
          rolada: 'rolada',
          tangencial: 'tangencial',
        }[k])
    );

    let frase = `${mod} em incidências ${join(incidencias)}`;
    if (extras.length) frase += `, com incidências complementares: ${join(extras)}`;
    frase += '.';

    const qualidade = get('qualidade');
    if (qualidade && qualidade !== 'adequado') {
      frase += ` Qualidade do exame: ${qualidade}.`;
    }
    return frase;
  }

  function comparacao() {
    if (get('comparacao') !== 'sim') return 'Sem exames anteriores disponíveis para comparação.';
    const data = fmtDate(get('dataAnterior'));
    const obs = get('comparacaoObs').trim();
    let txt = `Comparação realizada com mamografia${data ? ` de ${data}` : ' anterior'}.`;
    if (obs) txt += ` ${obs}`;
    return txt;
  }

  function associados(side) {
    const sel = getAll(`assoc_${side}`).map((k) => ASSOC[k]);
    return sel.length ? join(sel) : '';
  }

  // ---------- Renderização ----------
  function render() {
    const linhas = [];

    linhas.push('LAUDO DE MAMOGRAFIA');
    linhas.push('===================');
    linhas.push('');

    const paciente = get('paciente');
    const idade = get('idade');
    const dataExame = fmtDate(get('dataExame'));
    const solicitante = get('solicitante');
    if (paciente) linhas.push(`Paciente: ${paciente}`);
    if (idade) linhas.push(`Idade: ${idade} anos`);
    if (dataExame) linhas.push(`Data do exame: ${dataExame}`);
    if (solicitante) linhas.push(`Solicitante: ${solicitante}`);
    if (paciente || idade || dataExame || solicitante) linhas.push('');

    const indicTipo = {
      rastreamento: 'Mamografia de rastreamento.',
      diagnostico: 'Mamografia diagnóstica.',
      acompanhamento: 'Mamografia de acompanhamento.',
      'pre-operatorio': 'Mamografia pré-operatória.',
    }[get('indicacao')];
    const indicTexto = get('indicacaoTexto').trim();
    linhas.push('INDICAÇÃO CLÍNICA');
    linhas.push(indicTipo || '');
    if (indicTexto) linhas.push(indicTexto);
    linhas.push('');

    linhas.push('TÉCNICA');
    linhas.push(tecnica());
    linhas.push('');

    linhas.push('COMPARAÇÃO');
    linhas.push(comparacao());
    linhas.push('');

    linhas.push('COMPOSIÇÃO MAMÁRIA');
    linhas.push(COMPOSICAO[get('composicao')] || COMPOSICAO.B);
    linhas.push('');

    linhas.push('ACHADOS');
    linhas.push('');
    linhas.push('Mama direita:');
    linhas.push(achadosDaMama('D'));
    const assocD = associados('D');
    if (assocD) linhas.push(`Achados associados: ${assocD}.`);
    linhas.push('');
    linhas.push('Mama esquerda:');
    linhas.push(achadosDaMama('E'));
    const assocE = associados('E');
    if (assocE) linhas.push(`Achados associados: ${assocE}.`);
    linhas.push('');

    const cat = get('birads') || '1';
    const info = BIRADS[cat];
    linhas.push('IMPRESSÃO');
    linhas.push(info.nome + '.');
    linhas.push('');

    linhas.push('CONDUTA');
    linhas.push(condutaTextarea.value.trim() || info.conduta);

    preview.textContent = linhas.join('\n');
  }

  // Atualiza conduta padrão ao mudar BI-RADS, sem sobrescrever edições do usuário.
  let lastAuto = '';
  form.addEventListener('change', (e) => {
    if (e.target.name !== 'birads') return;
    const cat = get('birads');
    const auto = (BIRADS[cat] || BIRADS['1']).conduta;
    if (!condutaTextarea.value.trim() || condutaTextarea.value.trim() === lastAuto) {
      condutaTextarea.value = auto;
      lastAuto = auto;
    }
    condutaHint.textContent = `Sugestão de conduta para ${BIRADS[cat].nome}: ${auto}`;
    render();
  });

  // Inicializa conduta padrão para BI-RADS 1
  condutaTextarea.value = BIRADS['1'].conduta;
  lastAuto = BIRADS['1'].conduta;
  render();
})();
