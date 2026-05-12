/* =========================================================================
   BANCOS DE DADOS LOCAIS
========================================================================= */
let cartoes = JSON.parse(localStorage.getItem('bd_cartoes')) || [];
let categorias = JSON.parse(localStorage.getItem('bd_categorias')) || [];
let metasRenda = JSON.parse(localStorage.getItem('bd_metasRenda')) || [];
let contasFixas = JSON.parse(localStorage.getItem('bd_contasFixas')) || [];
let transacoes = JSON.parse(localStorage.getItem('bd_transacoes')) || [];

const telaSetup = document.getElementById('telaSetup');
const telaDashboard = document.getElementById('telaDashboard');
let dataVisualizada = new Date();
let mesVisualizado = dataVisualizada.getMonth() + 1;
let anoVisualizado = dataVisualizada.getFullYear();
const nomesMeses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/* =========================================================================
   MÓDULO SETUP
========================================================================= */

function renderizarSetup() {
    const lC = document.getElementById('listaCartoes'); lC.innerHTML = '';
    cartoes.forEach((c, i) => lC.innerHTML += `<li><span>💳 ${c.nome}</span><button onclick="remover('cartoes', ${i})">X</button></li>`);

    const lCat = document.getElementById('listaCategorias'); lCat.innerHTML = '';
    categorias.forEach((c, i) => lCat.innerHTML += `<li><span>🏷️ ${c.nome} (${c.meta})</span><button onclick="remover('categorias', ${i})">X</button></li>`);

    const lR = document.getElementById('listaRendasMetas'); lR.innerHTML = '';
    metasRenda.forEach((r, i) => lR.innerHTML += `<li><span>💰 ${r.nome} (${r.valor})</span><button onclick="remover('metasRenda', ${i})">X</button></li>`);

    const lF = document.getElementById('listaContasFixas'); lF.innerHTML = '';
    contasFixas.forEach((f, i) => lF.innerHTML += `<li><span>📅 ${f.nome} (R$ ${f.valorPadrao.toFixed(2)})</span><button onclick="remover('contasFixas', ${i})">X</button></li>`);
    
    atualizarSelects();
}

function remover(banco, i) {
    if (banco === 'cartoes') cartoes.splice(i, 1);
    else if (banco === 'categorias') categorias.splice(i, 1);
    else if (banco === 'metasRenda') metasRenda.splice(i, 1);
    else if (banco === 'contasFixas') contasFixas.splice(i, 1);
    localStorage.setItem(`bd_${banco}`, JSON.stringify(eval(banco)));
    renderizarSetup();
}

document.getElementById('formCartao').addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = document.getElementById('nomeCartao').value;
    const valP = parseFloat(document.getElementById('faturaPendente').value) || 0;
    const dataP = document.getElementById('dataFaturaPendente').value;

    cartoes.push({ nome: nome, melhorDia: parseInt(document.getElementById('melhorDiaCartao').value), vencimento: parseInt(document.getElementById('vencimentoCartao').value) });
    localStorage.setItem('bd_cartoes', JSON.stringify(cartoes));
    
    if (valP > 0 && dataP) {
        const dF = new Date(dataP + 'T00:00:00');
        transacoes.push({ descricao: `Fatura Anterior (${nome})`, categoria: 'Sem Categoria', valorParcela: valP, dataCompra: dF.toISOString(), tipo: 'despesa', formaPagamento: `credito_${cartoes.length-1}`, status: 'pendente', mesReferencia: dF.getMonth()+1, anoReferencia: dF.getFullYear() });
        localStorage.setItem('bd_transacoes', JSON.stringify(transacoes));
    }
    e.target.reset(); renderizarSetup();
});

document.getElementById('formCategoria').addEventListener('submit', (e) => {
    e.preventDefault();
    categorias.push({ nome: document.getElementById('nomeCategoria').value, meta: parseFloat(document.getElementById('metaCategoria').value), tipo: document.getElementById('tipoCategoria').value });
    localStorage.setItem('bd_categorias', JSON.stringify(categorias));
    e.target.reset(); renderizarSetup();
});

document.getElementById('formRendaMeta').addEventListener('submit', (e) => {
    e.preventDefault();
    metasRenda.push({ nome: document.getElementById('nomeRendaMeta').value, valor: parseFloat(document.getElementById('valorRendaMeta').value) });
    localStorage.setItem('bd_metasRenda', JSON.stringify(metasRenda));
    e.target.reset(); renderizarSetup();
});

document.getElementById('formContaFixa').addEventListener('submit', (e) => {
    e.preventDefault();
    contasFixas.push({ nome: document.getElementById('nomeContaFixa').value, valorPadrao: parseFloat(document.getElementById('valorContaFixa').value), vencimento: parseInt(document.getElementById('diaVencimentoFixa').value), categoria: 'Contas Fixas' });
    localStorage.setItem('bd_contasFixas', JSON.stringify(contasFixas));
    e.target.reset(); renderizarSetup();
});

function atualizarSelects() {
    const selC = document.getElementById('categoriaSelecionada');
    let ops = `<option value="Sem Categoria">Sem Categoria</option><option value="Contas Fixas">Contas Fixas</option><option value="Renda">Renda</option>`;
    categorias.forEach(c => ops += `<option value="${c.nome}">${c.nome}</option>`);
    if(selC) selC.innerHTML = ops;

    const selP = document.getElementById('formaPagamento'); 
    if(selP) {
        selP.innerHTML = `<option value="pix">PIX</option><option value="debito">Débito</option>`;
        cartoes.forEach((c, i) => selP.innerHTML += `<option value="credito_${i}">Crédito - ${c.nome}</option>`);
    }
}

/* =========================================================================
   DASHBOARD
========================================================================= */

document.getElementById('btnAvancar').addEventListener('click', () => { telaSetup.classList.add('oculta'); telaDashboard.classList.remove('oculta'); atualizarDashboard(); });
document.getElementById('btnVoltarConfig').addEventListener('click', () => { telaDashboard.classList.add('oculta'); telaSetup.classList.remove('oculta'); });

document.getElementById('btnMesAnterior').addEventListener('click', () => { mesVisualizado--; if(mesVisualizado<1){mesVisualizado=12; anoVisualizado--;} atualizarDashboard(); });
document.getElementById('btnMesProximo').addEventListener('click', () => { mesVisualizado++; if(mesVisualizado>12){mesVisualizado=1; anoVisualizado++;} atualizarDashboard(); });

document.getElementById('categoriaSelecionada').addEventListener('change', (e) => {
    if(e.target.value === 'Renda') document.getElementById('tipo').value = 'renda';
    if(e.target.value === 'Contas Fixas') document.getElementById('tipo').value = 'despesa';
});

document.getElementById('formTransacao').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = document.getElementById('descricao').value, v = parseFloat(document.getElementById('valor').value), dt = new Date(document.getElementById('dataCompra').value + 'T00:00:00');
    const t = document.getElementById('tipo').value, c = document.getElementById('categoriaSelecionada').value, p = document.getElementById('formaPagamento').value, parc = parseInt(document.getElementById('parcelas').value) || 1, s = document.getElementById('status').value;

    if (p.startsWith('credito_')) {
        const cart = cartoes[parseInt(p.split('_')[1])];
        let mI = (dt.getDate() >= cart.melhorDia) ? dt.getMonth() + 1 : dt.getMonth();
        for (let i = 0; i < parc; i++) {
            let mP = mI + i, aP = dt.getFullYear(); if(mP>11){aP+=Math.floor(mP/12); mP%=12;}
            transacoes.push({ descricao: parc>1?`${d} (${i+1}/${parc})`:d, categoria: c, valorParcela: v/parc, dataCompra: dt.toISOString(), tipo: t, formaPagamento: p, status: s, mesReferencia: mP+1, anoReferencia: aP });
        }
    } else {
        transacoes.push({ descricao: d, categoria: c, valorParcela: v, dataCompra: dt.toISOString(), tipo: t, formaPagamento: p, status: s, mesReferencia: dt.getMonth()+1, anoReferencia: dt.getFullYear() });
    }
    localStorage.setItem('bd_transacoes', JSON.stringify(transacoes)); e.target.reset(); atualizarDashboard();
});

function atualizarDashboard() {
    document.getElementById('mesAnoExibicao').textContent = `${nomesMeses[mesVisualizado-1]} ${anoVisualizado}`;
    
    contasFixas.forEach(f => {
        if(!transacoes.some(t => t.nomeContaFixa === f.nome && t.mesReferencia === mesVisualizado && t.anoReferencia === anoVisualizado)) {
            let dB = new Date(anoVisualizado, mesVisualizado-1, f.vencimento);
            transacoes.push({ descricao: f.nome, categoria: 'Contas Fixas', valorParcela: f.valorPadrao, dataCompra: dB.toISOString(), tipo: 'despesa', formaPagamento: 'pix', status: 'pendente', mesReferencia: mesVisualizado, anoReferencia: anoVisualizado, nomeContaFixa: f.nome });
        }
    });
    localStorage.setItem('bd_transacoes', JSON.stringify(transacoes));

    let totRendaTotal = 0, totGastoReal = 0, totInvestido = 0, totGastoPago = 0;
    let gCat = {}; categorias.forEach(c => gCat[c.nome] = 0);
    let gastoSemCategoria = 0, gastoContasFixas = 0;

    const tbody = document.querySelector('#tabelaTransacoes tbody'); tbody.innerHTML = '';
    
    transacoes.forEach((t, i) => {
        if (t.mesReferencia === mesVisualizado && t.anoReferencia === anoVisualizado) {
            const valor = t.valorParcela;
            if (t.tipo === 'renda' || t.categoria === 'Renda') {
                totRendaTotal += valor;
            } else {
                if (t.tipo === 'despesa') totGastoReal += valor;
                if (t.tipo === 'investimento') totInvestido += valor;
                if (t.status === 'pago') totGastoPago += valor;
                if (t.categoria === 'Contas Fixas') gastoContasFixas += valor;
                else if (t.categoria === 'Sem Categoria') gastoSemCategoria += valor;
                else if (gCat[t.categoria] !== undefined) gCat[t.categoria] += valor;
            }

            const btnCheck = t.status === 'pendente' ? `<button onclick="marcarPago(${i})" class="btn-acao btn-acao-pago">Pagar</button>` : '';
            
            // Tabela renderizada com spans de status e botões limpos
            tbody.innerHTML += `<tr>
                <td style="font-weight: 500;">${t.descricao}</td>
                <td><span class="badge-categoria">${t.categoria}</span></td>
                <td style="color: #64748b;">${new Date(t.dataCompra).toLocaleDateString('pt-BR')}</td>
                <td>${t.formaPagamento.split('_')[0].toUpperCase()}</td>
                <td><span class="badge-status status-${t.status}">${t.status}</span></td>
                <td>R$ ${valor.toFixed(2)}</td>
                <td style="white-space: nowrap;">
                    ${btnCheck}
                    <button onclick="editarValor(${i})" class="btn-acao btn-acao-editar">Editar</button>
                    <button onclick="excluirT(${i})" class="btn-acao btn-acao-excluir">Excluir</button>
                </td>
            </tr>`;
        }
    });

    let custoPrevisto = 0;
    categorias.forEach(c => {
        const real = gCat[c.nome] || 0;
        custoPrevisto += Math.max(c.meta, real);
    });
    custoPrevisto += (gastoSemCategoria + gastoContasFixas);

    document.getElementById('totalRenda').textContent = `R$ ${totRendaTotal.toFixed(2)}`;
    document.getElementById('totalGasto').textContent = `R$ ${totGastoReal.toFixed(2)}`;
    document.getElementById('totalInvestido').textContent = `R$ ${totInvestido.toFixed(2)}`;
    document.getElementById('totalSaldo').textContent = `R$ ${(totRendaTotal - totGastoPago).toFixed(2)}`;
    document.getElementById('totalPrevisto').textContent = `R$ ${(totRendaTotal - custoPrevisto).toFixed(2)}`;

    const divP = document.getElementById('progressoCategorias'); divP.innerHTML = '';
    categorias.forEach(c => {
        const gas = gCat[c.nome] || 0; let por = (gas/c.meta)*100; if(por>100)por=100;
        const cls = c.tipo === 'investimento' ? 'meta-investimento' : (gas>c.meta?'meta-estourada':'');
        divP.innerHTML += `<div class="progresso-card ${cls}"><h4>${c.nome}</h4><div class="progresso-barra-fundo"><div class="progresso-barra-preenchimento" style="width:${por}%"></div></div><div class="progresso-textos"><span>R$ ${gas.toFixed(2)}</span><span>Meta: R$ ${c.meta.toFixed(2)}</span></div></div>`;
    });
}

function excluirT(i) { if(confirm("Excluir?")){ transacoes.splice(i, 1); localStorage.setItem('bd_transacoes', JSON.stringify(transacoes)); atualizarDashboard(); } }
function marcarPago(i) { transacoes[i].status = 'pago'; localStorage.setItem('bd_transacoes', JSON.stringify(transacoes)); atualizarDashboard(); }
function editarValor(i) {
    const t = transacoes[i];
    const nV = prompt("Novo Valor:", t.valorParcela);
    if(nV !== null) {
        t.valorParcela = parseFloat(nV);
        if(confirm("Deseja alternar o status PAGO/PENDENTE?")) t.status = t.status === 'pago' ? 'pendente' : 'pago';
        localStorage.setItem('bd_transacoes', JSON.stringify(transacoes)); atualizarDashboard();
    }
}

renderizarSetup();