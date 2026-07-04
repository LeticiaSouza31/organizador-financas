// Estrutura global de dados salva no localStorage
let dadosUsuarios = JSON.parse(localStorage.getItem('dadosUsuarios')) || {
    "Padrão": {
        "Janeiro": [], "Fevereiro": [], "Março": [], "Abril": [], 
        "Maio": [], "Junho": [], "Julho": [], "Agosto": [], 
        "Setembro": [], "Outubro": [], "Novembro": [], "Dezembro": []
    }
};

let usuarioAtual = localStorage.getItem('usuarioAtual') || "Padrão";

// Inicializa a aplicação
window.onload = function() {
    carregarSeletorUsuarios();
    // Define o mês atual automaticamente com base na data do sistema
    const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const mesAtual = meses[new Date().getMonth()];
    document.getElementById('select-mes').value = mesAtual;
    
    atualizarInterface();
};

function salvarDados() {
    localStorage.setItem('dadosUsuarios', JSON.stringify(dadosUsuarios));
    localStorage.setItem('usuarioAtual', usuarioAtual);
}

function carregarSeletorUsuarios() {
    const select = document.getElementById('select-usuario');
    select.innerHTML = '';
    Object.keys(dadosUsuarios).forEach(user => {
        const option = document.createElement('option');
        option.value = user;
        option.textContent = user;
        if(user === usuarioAtual) option.selected = true;
        select.appendChild(option);
    });
}

function criarUsuario() {
    const nomeInput = document.getElementById('novo-usuario');
    const nome = nomeInput.value.trim();
    if (!nome) return alert('Digite um nome válido.');
    if (dadosUsuarios[nome]) return alert('Este usuário já existe.');

    dadosUsuarios[nome] = {
        "Janeiro": [], "Fevereiro": [], "Março": [], "Abril": [], 
        "Maio": [], "Junho": [], "Julho": [], "Agosto": [], 
        "Setembro": [], "Outubro": [], "Novembro": [], "Dezembro": []
    };
    
    usuarioAtual = nome;
    nomeInput.value = '';
    salvarDados();
    carregarSeletorUsuarios();
    atualizarInterface();
}

function mudarUsuario() {
    usuarioAtual = document.getElementById('select-usuario').value;
    salvarDados();
    atualizarInterface();
}

function obterMesAtual() {
    return document.getElementById('select-mes').value;
}

function adicionarConta() {
    const nome = document.getElementById('nome-conta').value.trim();
    const valor = parseFloat(document.getElementById('valor-conta').value);
    const vencimento = document.getElementById('vencimento-conta').value;
    const mes = obterMesAtual();

    if (!nome || isNaN(valor) || !vencimento) {
        return alert('Preencha todos os campos corretamente.');
    }

    // Formatando data para exibição PT-BR (DD/MM)
    const dataFormatada = vencimento.split('-').reverse().slice(0,2).join('/');

    const novaConta = {
        id: Date.now(),
        nome,
        valor,
        vencimento: dataFormatada,
        paga: false
    };

    dadosUsuarios[usuarioAtual][mes].push(novaConta);
    salvarDados();
    atualizarInterface();

    // Limpa campos do formulário
    document.getElementById('nome-conta').value = '';
    document.getElementById('valor-conta').value = '';
    document.getElementById('vencimento-conta').value = '';
}

function alternarStatusConta(id) {
    const mes = obterMesAtual();
    const conta = dadosUsuarios[usuarioAtual][mes].find(c => c.id === id);
    if (conta) {
        conta.paga = !conta.paga;
        salvarDados();
        atualizarInterface();
    }
}

function deletarConta(id) {
    const mes = obterMesAtual();
    dadosUsuarios[usuarioAtual][mes] = dadosUsuarios[usuarioAtual][mes].filter(c => c.id !== id);
    salvarDados();
    atualizarInterface();
}

function atualizarInterface() {
    const mes = obterMesAtual();
    document.getElementById('nome-usuario-titulo').textContent = usuarioAtual;

    const contas = dadosUsuarios[usuarioAtual][mes] || [];
    const tbody = document.getElementById('tabela-contas');
    tbody.innerHTML = '';

    let total = 0;
    let pagas = 0;
    let pendentes = 0;

    contas.forEach(conta => {
        total += conta.valor;
        if (conta.paga) pagas += conta.valor;
        else pendentes += conta.valor;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <span class="status-tag ${conta.paga ? 'pago' : 'pendente'}">
                    ${conta.paga ? 'PAGO' : 'PENDENTE'}
                </span>
            </td>
            <td>${conta.nome}</td>
            <td>${conta.vencimento}</td>
            <td>R$ ${conta.valor.toFixed(2)}</td>
            <td>
                <button class="btn-pago" onclick="alternarStatusConta(${conta.id})">✔</button>
                <button class="btn-deletar" onclick="deletarConta(${conta.id})">🗑</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Atualiza os cards de valores superiores
    document.getElementById('total-mes').textContent = `R$ ${total.toFixed(2)}`;
    document.getElementById('total-pagas').textContent = `R$ ${pagas.toFixed(2)}`;
    document.getElementById('total-pendentes').textContent = `R$ ${pendentes.toFixed(2)}`;
}
