function formatBR(n) {
  return (isNaN(n) ? 0 : n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calcular() {
  const valor = parseFloat(document.getElementById('valorServico').value || '0');
  const reembolso = parseFloat(document.getElementById('reembolso').value || '0');
  const issPerc = parseFloat(document.getElementById('aliquotaISS').value || '0') / 100;
  const dep = parseInt(document.getElementById('dependentes').value || '0');

  const DED_DEP = 189.59;
  const IR_SIMPLIF = 607.20;
  const TETO_INSS = 932.31;

  const proventos = valor - reembolso;

  const baseINSS = proventos;
  let inss = 0;
  if (baseINSS > 1) {
    inss = Math.min(baseINSS * 0.11, TETO_INSS);
  }

  const iss = proventos * issPerc;

  const baseLegal = Math.max(0, proventos - inss - (dep * DED_DEP));
  const baseSimplif = Math.max(0, proventos - IR_SIMPLIF);

  function irTabela2025(base) {
    if (base <= 2428.80) return 0;
    if (base <= 2826.65) return base * 0.075 - 182.16;
    if (base <= 3751.05) return base * 0.15 - 394.16;
    if (base <= 4664.68) return base * 0.225 - 675.49;
    return base * 0.275 - 908.73;
  }

  const ir2025Legal = irTabela2025(baseLegal);
  const ir2025Simplif = irTabela2025(baseSimplif);
  const usarLegal = ir2025Legal <= ir2025Simplif;
  const ir2025Bruto = usarLegal ? ir2025Legal : ir2025Simplif;
  const metodo2025Str = usarLegal ? 'Dedução Legal' : 'Simplificada';
  const baseUsada2025 = usarLegal ? baseLegal : baseSimplif;

  const base2026 = proventos;
  const constanteRedutora = 978.62;
  const indice2026 = 0.133145;
  const indiceRedutor2026 = constanteRedutora - (base2026 * indice2026);

  let irEscolhido = 0;
  let explicacaoIR = "";

  if (base2026 < 5000) {
    irEscolhido = 0;
    explicacaoIR = "Base 2026 < 5.000,00: Isento.";
  } else {
    if (indiceRedutor2026 <= 0) {
      irEscolhido = ir2025Bruto;
      explicacaoIR = "Redutor ≤ 0: Usa IR 2025.";
    } else {
      irEscolhido = ir2025Bruto - indiceRedutor2026;
      explicacaoIR = `IR 2025 (${formatBR(ir2025Bruto)}) - Redutor (${formatBR(indiceRedutor2026)})`;
    }
  }
  irEscolhido = Math.max(0, irEscolhido);

  const descontos = inss + iss + irEscolhido;
  const liquido = proventos - descontos;

  // Atualiza Tela de Resultado
  document.getElementById('resultado').hidden = false;
  document.getElementById('totProventos').textContent = formatBR(proventos);
  document.getElementById('baseINSS').textContent = formatBR(baseINSS);
  document.getElementById('inss').textContent = formatBR(inss);
  document.getElementById('iss').textContent = formatBR(iss);
  document.getElementById('ir').textContent = formatBR(irEscolhido);
  document.getElementById('totDescontos').textContent = formatBR(descontos);
  document.getElementById('liquido').textContent = formatBR(liquido);

  // Atualiza Memória de Cálculo
  document.getElementById('baseIR2025').textContent = formatBR(baseUsada2025);
  document.getElementById('metodo2025').textContent = metodo2025Str;
  document.getElementById('baseLegal').textContent = formatBR(baseLegal);
  document.getElementById('baseSimplif').textContent = formatBR(baseSimplif);
  document.getElementById('irSimplificado').textContent = formatBR(IR_SIMPLIF);
  document.getElementById('ir2025').textContent = formatBR(ir2025Bruto);
  document.getElementById('baseIR2026').textContent = formatBR(base2026);
  document.getElementById('calcRedutor2026').textContent = `${constanteRedutora} - (${formatBR(base2026)} × ${indice2026})`;
  document.getElementById('redutor2026').textContent = formatBR(indiceRedutor2026);
  document.getElementById('regraDecisao').textContent = explicacaoIR;

  // Preenche o Recibo Oculto (para Print/PDF)
  preencherRecibo({valor, reembolso, proventos, inss, iss, ir2025Bruto, metodo2025Str, indiceRedutor2026, irEscolhido, descontos, liquido, baseINSS});
}

function preencherRecibo(dados) {
  document.getElementById('rcContratante').textContent = document.getElementById('fContratante').value || '—';
  document.getElementById('rcCNPJ').textContent = document.getElementById('fCNPJ').value || '—';
  document.getElementById('rcEndContratante').textContent = document.getElementById('fEndContratante').value || '—';
  document.getElementById('rcAutonomo').textContent = document.getElementById('fAutonomo').value || '—';
  document.getElementById('rcCPF').textContent = document.getElementById('fCPF').value || '—';
  document.getElementById('rcEndAutonomo').textContent = document.getElementById('fEndAutonomo').value || '—';
  document.getElementById('rcServico').textContent = document.getElementById('fServico').value || '—';
  document.getElementById('rcLocal').textContent = document.getElementById('fLocal').value || '—';
  document.getElementById('rcLocal2').textContent = document.getElementById('fLocal').value || '—';
  document.getElementById('rcData').textContent = document.getElementById('fData').value || '—';

  document.getElementById('rcValorServico').textContent = formatBR(dados.valor);
  document.getElementById('rcReembolso').textContent = formatBR(dados.reembolso);
  document.getElementById('rcProventos').textContent = formatBR(dados.proventos);
  document.getElementById('rcBaseINSS').textContent = formatBR(dados.baseINSS);
  document.getElementById('rcINSS').textContent = formatBR(dados.inss);
  document.getElementById('rcBaseISS').textContent = formatBR(dados.proventos);
  document.getElementById('rcAliqISS').textContent = document.getElementById('aliquotaISS').value + '%';
  document.getElementById('rcISS').textContent = formatBR(dados.iss);
  
  document.getElementById('rcIR2025').textContent = formatBR(dados.ir2025Bruto);
  document.getElementById('rcMetodo2025').textContent = dados.metodo2025Str;
  document.getElementById('rcRedutor2026').textContent = formatBR(dados.indiceRedutor2026);
  document.getElementById('rcIR').textContent = formatBR(dados.irEscolhido);
  
  document.getElementById('rcBaseDesc').textContent = formatBR(dados.proventos);
  document.getElementById('rcTotDescontos').textContent = formatBR(dados.descontos);
  document.getElementById('rcLiquido').textContent = formatBR(dados.liquido);
}

function limpar() {
  document.getElementById('rpaForm').reset();
  document.getElementById('resultado').hidden = true;
  const inputs = document.querySelectorAll('.card input');
  inputs.forEach(i => i.value = i.defaultValue || "");
}