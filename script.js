// Dados simulados do banco
let usuarios = {};
let saldos = {};
let historicoContas = {};
let extrato = {};
let cartoes = {}; // Informações de cartões
let usuarioAtual = null;

// Elementos da interface
const telas = {
    boasVindas: document.getElementById('tela-boas-vindas'),
    sobreBanco: document.getElementById('tela-sobre-banco'),
    criarConta: document.getElementById('tela-criar-conta'),
    login: document.getElementById('tela-login'),
    menuBanco: document.getElementById('tela-menu-banco')
};

const modal = document.getElementById('modal-operacao');
const modalTitulo = document.getElementById('modal-titulo');
const modalConteudo = document.getElementById('modal-conteudo');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const userInfoHeader = document.getElementById('user-info-header');
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const userCpf = document.getElementById('user-cpf');
const userInfoSubtitle = document.getElementById('user-info-subtitle');
const balanceAmount = document.getElementById('balance-amount');
const cartaoMenuItem = document.getElementById('cartao-menu-item');
const cartaoBadge = document.getElementById('cartao-badge');

// Formatadores
const formatarCPF = (cpf) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
};

// Gerar número de cartão aleatório
const gerarNumeroCartao = () => {
    let numero = '';
    for (let i = 0; i < 4; i++) {
        numero += Math.floor(1000 + Math.random() * 9000) + ' ';
    }
    return numero.trim();
};

// Gerar data de validade (2 anos a partir de agora)
const gerarValidadeCartao = () => {
    const agora = new Date();
    const mes = (agora.getMonth() + 1).toString().padStart(2, '0');
    const ano = (agora.getFullYear() + 2).toString().slice(-2);
    return `${mes}/${ano}`;
};

// Funções para navegação entre telas
function mostrarTela(tela) {
    Object.values(telas).forEach(t => t.classList.add('hidden'));
    tela.classList.remove('hidden');
    tela.classList.add('fade-in');
}

// Inicialização
function inicializar() {
    // Adiciona alguns dados de exemplo para demonstração
    usuarios['12345678900'] = 'senha123';
    saldos['12345678900'] = 1500.00;
    historicoContas['12345678900'] = 'João da Silva';

    // Cartão de exemplo (digital + físico)
    cartoes['12345678900'] = {
        numero: '4539 1488 0342 4567',
        titular: 'JOAO SILVA',
        validade: '12/28',
        tipo: 'Visa',
        ativo: true,
        limite: 2000.00,
        utilizado: 150.00,
        fisico: true,
        entrega: 'entregue',
        fisicoNumero: '4539 1488 0342 4567',
        fisicoValidade: '12/28'
    };

    // Histórico de pagamentos e transações de exemplo
    extrato['12345678900'] = [
        { tipo: 'deposito', descricao: 'Depósito inicial', valor: 1000.00, data: '01/10/2023', categoria: 'Entrada' },
        { tipo: 'pagamento', descricao: 'Amazon.com.br', valor: -149.90, data: '03/10/2023', categoria: 'Compras Online' },
        { tipo: 'transferencia', descricao: 'Transferência recebida de Maria Santos', valor: 500.00, data: '05/10/2023', categoria: 'Transferência' },
        { tipo: 'pagamento', descricao: 'Spotify Premium', valor: -19.90, data: '07/10/2023', categoria: 'Assinatura' },
        { tipo: 'pagamento', descricao: 'Uber *Viagem', valor: -32.50, data: '08/10/2023', categoria: 'Transporte' },
        { tipo: 'recarga', descricao: 'Recarga celular - Vivo', valor: -50.00, data: '09/10/2023', categoria: 'Recarga' },
        { tipo: 'saque', descricao: 'Saque em caixa eletrônico', valor: -200.00, data: '10/10/2023', categoria: 'Saque' }
    ];

    // Event listeners para a tela de boas-vindas
    document.getElementById('btn-conhecer-mais').addEventListener('click', () => {
        mostrarTela(telas.sobreBanco);
    });

    document.getElementById('btn-criar-conta-inicial').addEventListener('click', () => {
        mostrarTela(telas.criarConta);
    });

    document.getElementById('btn-abrir-conta').addEventListener('click', () => {
        mostrarTela(telas.criarConta);
    });

    document.getElementById('btn-acessar-conta-inicial').addEventListener('click', () => {
        mostrarTela(telas.login);
    });

    // Event listeners para tela sobre o banco
    document.getElementById('btn-voltar-sobre').addEventListener('click', () => {
        mostrarTela(telas.boasVindas);
    });

    document.getElementById('btn-abrir-conta-sobre').addEventListener('click', () => {
        mostrarTela(telas.criarConta);
    });

    // Event listeners para tela criar conta
    document.getElementById('btn-registrar').addEventListener('click', registrarConta);
    document.getElementById('btn-voltar-criar').addEventListener('click', () => {
        mostrarTela(telas.boasVindas);
    });

    // Event listeners para tela login
    document.getElementById('btn-entrar').addEventListener('click', entrarConta);
    document.getElementById('btn-voltar-login').addEventListener('click', () => {
        mostrarTela(telas.boasVindas);
    });

    // Event listeners para o menu do banco
    document.querySelectorAll('.menu-card').forEach(card => {
        card.addEventListener('click', function () {
            const acao = this.getAttribute('data-action');
            executarAcaoMenu(acao);
        });
    });

    // Event listener para fechar modal
    btnFecharModal.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Fechar modal ao clicar fora
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });

    // Mostrar tela de boas-vindas inicialmente
    mostrarTela(telas.boasVindas);
}

// Função para registrar uma nova conta
function registrarConta() {
    const nome = document.getElementById('nome').value.trim();
    const cpf = document.getElementById('cpf-criar').value.trim();
    const senha = document.getElementById('senha-criar').value;
    const tipoCartao = document.querySelector('input[name="tipo-cartao"]:checked').value;

    if (!nome || !cpf || !senha) {
        mostrarAlerta('Preencha todos os campos.', 'warning');
        return;
    }

    if (cpf.length !== 11 || !/^\d+$/.test(cpf)) {
        mostrarAlerta('CPF inválido. Digite 11 números.', 'warning');
        return;
    }

    if (usuarios[cpf]) {
        mostrarAlerta('CPF já cadastrado.', 'error');
        return;
    }

    if (senha.length < 6) {
        mostrarAlerta('A senha deve ter pelo menos 6 caracteres.', 'warning');
        return;
    }

    // Registrar novo usuário
    usuarios[cpf] = senha;
    saldos[cpf] = 0.0;
    historicoContas[cpf] = nome;
    extrato[cpf] = [];

    // Criar cartão de acordo com a escolha
    if (tipoCartao === 'digital' || tipoCartao === 'ambos') {
        cartoes[cpf] = {
            numero: gerarNumeroCartao(),
            titular: nome.toUpperCase(),
            validade: gerarValidadeCartao(),
            tipo: 'Visa',
            ativo: true,
            limite: 2000.00,
            utilizado: 0.00,
            fisico: tipoCartao === 'ambos',
            entrega: tipoCartao === 'fisico' || tipoCartao === 'ambos' ? 'pendente' : 'nao_aplicavel'
        };
        
        if (tipoCartao === 'ambos') {
            // Adiciona informação sobre o cartão físico também
            cartoes[cpf].fisicoNumero = gerarNumeroCartao();
            cartoes[cpf].fisicoValidade = gerarValidadeCartao();
        }
    } else if (tipoCartao === 'fisico') {
        cartoes[cpf] = {
            numero: gerarNumeroCartao(),
            titular: nome.toUpperCase(),
            validade: gerarValidadeCartao(),
            tipo: 'Visa',
            ativo: true,
            limite: 2000.00,
            utilizado: 0.00,
            fisico: true,
            entrega: 'pendente',
            fisicoNumero: gerarNumeroCartao(),
            fisicoValidade: gerarValidadeCartao()
        };
    }

    // Gerar iniciais para o avatar
    const iniciais = nome.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

    let mensagemSucesso = `Conta criada com sucesso!<br><strong>Nome:</strong> ${nome}<br><strong>CPF:</strong> ${formatarCPF(cpf)}`;
    
    if (tipoCartao === 'digital') {
        mensagemSucesso += '<br><strong>Cartão digital disponível imediatamente!</strong>';
    } else if (tipoCartao === 'fisico') {
        mensagemSucesso += '<br><strong>Cartão físico será entregue em até 7 dias úteis.</strong>';
    } else if (tipoCartao === 'ambos') {
        mensagemSucesso += '<br><strong>Cartão digital disponível agora e físico em até 7 dias úteis.</strong>';
    }

    mostrarAlerta(mensagemSucesso, 'success');

    // Limpar campos
    document.getElementById('nome').value = '';
    document.getElementById('cpf-criar').value = '';
    document.getElementById('senha-criar').value = '';

    // Login automático após criar conta
    setTimeout(() => {
        usuarioAtual = {
            cpf: cpf,
            nome: nome
        };

        // Atualizar informações do usuário
        atualizarInterfaceUsuario();

        // Mostrar tela do menu do banco
        mostrarTela(telas.menuBanco);
    }, 1500);
}

// Função para entrar na conta
function entrarConta() {
    const cpf = document.getElementById('cpf-login').value.trim();
    const senha = document.getElementById('senha-login').value;

    if (usuarios[cpf] && usuarios[cpf] === senha) {
        usuarioAtual = {
            cpf: cpf,
            nome: historicoContas[cpf]
        };

        // Inicializar extrato se não existir
        if (!extrato[cpf]) {
            extrato[cpf] = [];
        }

        // Atualizar informações do usuário
        atualizarInterfaceUsuario();

        // Mostrar tela do menu do banco
        mostrarTela(telas.menuBanco);

        // Limpar campos de login
        document.getElementById('cpf-login').value = '';
        document.getElementById('senha-login').value = '';
    } else {
        mostrarAlerta('CPF ou senha inválidos.', 'error');
    }
}

// Atualizar interface do usuário
function atualizarInterfaceUsuario() {
    const iniciais = usuarioAtual.nome.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    userAvatar.textContent = iniciais;
    userName.textContent = usuarioAtual.nome;
    userCpf.textContent = `CPF: ${formatarCPF(usuarioAtual.cpf)}`;
    userInfoSubtitle.textContent = `Bem-vindo, ${usuarioAtual.nome.split(' ')[0]}`;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Mostrar informações do usuário no cabeçalho
    userInfoHeader.classList.remove('hidden');

    // Atualizar badge do cartão
    if (cartoes[usuarioAtual.cpf]) {
        const cartao = cartoes[usuarioAtual.cpf];
        if (cartao.fisico && cartao.entrega === 'pendente') {
            cartaoBadge.textContent = 'Físico Pendente';
            cartaoBadge.style.background = 'var(--warning-orange)';
        } else if (cartao.fisico && cartao.entrega === 'entregue') {
            cartaoBadge.textContent = 'Físico Ativo';
            cartaoBadge.style.background = 'var(--success-green)';
        } else {
            cartaoBadge.textContent = 'Digital Ativo';
            cartaoBadge.style.background = 'var(--primary-blue)';
        }
        cartaoBadge.style.color = 'white';
    } else {
        cartaoBadge.textContent = 'Solicitar';
        cartaoBadge.style.background = 'var(--warning-orange)';
        cartaoBadge.style.color = 'var(--dark-text)';
    }
}

// Função para executar ações do menu
function executarAcaoMenu(acao) {
    switch (acao) {
        case 'ver-saldo':
            verSaldo();
            break;
        case 'depositar':
            mostrarModalDeposito();
            break;
        case 'pagamentos':
            mostrarModalPagamentos();
            break;
        case 'ver-extrato':
            verExtrato();
            break;
        case 'ver-historico':
            verHistoricoPagamentos();
            break;
        case 'cartao-digital':
            mostrarModalCartao();
            break;
        case 'investimentos':
            mostrarModalInvestimentos();
            break;
        case 'sair':
            sair();
            break;
    }
}

// Função para mostrar modal de pagamentos
function mostrarModalPagamentos() {
    modalTitulo.textContent = 'Pagamentos';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-hand-holding-usd"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Realizar Pagamentos</h3>
                    <p>Escolha o tipo de pagamento que deseja realizar</p>
                </div>
                
                <div class="payments-grid">
                    <div class="payment-option" data-payment="saque">
                        <div class="payment-icon">
                            <i class="fas fa-money-bill-wave"></i>
                        </div>
                        <div class="payment-title">Saque</div>
                    </div>
                    
                    <div class="payment-option" data-payment="cartao">
                        <div class="payment-icon">
                            <i class="fas fa-credit-card"></i>
                        </div>
                        <div class="payment-title">Cartão Digital</div>
                    </div>
                    
                    <div class="payment-option" data-payment="transferencia">
                        <div class="payment-icon">
                            <i class="fas fa-exchange-alt"></i>
                        </div>
                        <div class="payment-title">Transferência</div>
                    </div>
                    
                    <div class="payment-option" data-payment="pagar-conta">
                        <div class="payment-icon">
                            <i class="fas fa-file-invoice-dollar"></i>
                        </div>
                        <div class="payment-title">Pagar Conta</div>
                    </div>
                    
                    <div class="payment-option" data-payment="recarga">
                        <div class="payment-icon">
                            <i class="fas fa-mobile-alt"></i>
                        </div>
                        <div class="payment-title">Recarga Celular</div>
                    </div>
                    
                    <div class="payment-option" data-payment="pix">
                        <div class="payment-icon">
                            <i class="fas fa-bolt"></i>
                        </div>
                        <div class="payment-title">PIX</div>
                    </div>
                    
                    <div class="payment-option" data-payment="boleto">
                        <div class="payment-icon">
                            <i class="fas fa-barcode"></i>
                        </div>
                        <div class="payment-title">Pagar Boleto</div>
                    </div>
                </div>
                
                <div class="security-note">
                    <i class="fas fa-shield-alt"></i> Todas as transações são protegidas com criptografia de ponta.
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-secondary" id="btn-voltar-pagamentos">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    // Adicionar event listeners para as opções de pagamento
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function () {
            const tipoPagamento = this.getAttribute('data-payment');
            selecionarPagamento(tipoPagamento);
        });
    });

    document.getElementById('btn-voltar-pagamentos').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para selecionar tipo de pagamento
function selecionarPagamento(tipo) {
    switch (tipo) {
        case 'saque':
            mostrarModalSaque();
            break;
        case 'cartao':
            mostrarModalCartaoPagamento();
            break;
        case 'transferencia':
            mostrarModalTransferencia();
            break;
        case 'pagar-conta':
            mostrarModalPagarConta();
            break;
        case 'recarga':
            mostrarModalRecarga();
            break;
        case 'pix':
            mostrarModalPix();
            break;
        case 'boleto':
            mostrarModalBoleto();
            break;
    }
}

// Função para mostrar modal de saque
function mostrarModalSaque() {
    modalTitulo.textContent = 'Saque';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Saque em Conta</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-saque">Valor do saque (R$)</label>
                    <input type="number" id="valor-saque" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="local-saque">Local de Saque</label>
                    <select id="local-saque" class="form-control">
                        <option value="caixa-eletronico">Caixa Eletrônico</option>
                        <option value="agencia">Agência Bancária</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-saque">Senha de Confirmação</label>
                    <input type="password" id="senha-saque" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-warning btn-full" id="btn-confirmar-saque">
                        <i class="fas fa-check-circle"></i> Confirmar Saque
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-saque">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    document.getElementById('btn-confirmar-saque').addEventListener('click', confirmarSaque);
    document.getElementById('btn-cancelar-saque').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar saque
function confirmarSaque() {
    const valorInput = document.getElementById('valor-saque');
    const local = document.getElementById('local-saque').value;
    const senhaInput = document.getElementById('senha-saque');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Atualizar saldo
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'saque',
        descricao: `Saque - ${local === 'caixa-eletronico' ? 'Caixa Eletrônico' : 'Agência Bancária'}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Saque'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo de Saque';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Saque
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Operação:</span>
                        <span class="receipt-value">Saque</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Local:</span>
                        <span class="receipt-value">${local === 'caixa-eletronico' ? 'Caixa Eletrônico' : 'Agência Bancária'}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor sacado:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Obrigado por utilizar o Banco BDN!
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('saque', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Saque',
            local: local === 'caixa-eletronico' ? 'Caixa Eletrônico' : 'Agência Bancária',
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal de transferência
function mostrarModalTransferencia() {
    modalTitulo.textContent = 'Transferência';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-exchange-alt"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Transferência entre Contas</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="cpf-destino">CPF do destinatário</label>
                    <input type="text" id="cpf-destino" class="form-control" placeholder="Digite o CPF do destinatário">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="nome-destino">Nome do destinatário</label>
                    <input type="text" id="nome-destino" class="form-control" placeholder="Digite o nome completo do destinatário">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-transferencia">Valor da transferência (R$)</label>
                    <input type="number" id="valor-transferencia" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-transferencia">Senha de Confirmação</label>
                    <input type="password" id="senha-transferencia" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-transferencia">
                        <i class="fas fa-paper-plane"></i> Confirmar Transferência
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-transferencia">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    document.getElementById('btn-confirmar-transferencia').addEventListener('click', confirmarTransferencia);
    document.getElementById('btn-cancelar-transferencia').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar transferência
function confirmarTransferencia() {
    const cpfDestino = document.getElementById('cpf-destino').value.trim();
    const nomeDestino = document.getElementById('nome-destino').value.trim();
    const valorInput = document.getElementById('valor-transferencia');
    const senhaInput = document.getElementById('senha-transferencia');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (!cpfDestino || !nomeDestino) {
        mostrarAlerta('Preencha todos os campos.', 'warning');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Executar transferência
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'transferencia',
        descricao: `Transferência para ${nomeDestino}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Transferência'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo de Transferência';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Transferência
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente origem:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF origem:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente destino:</span>
                        <span class="receipt-value">${nomeDestino}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF destino:</span>
                        <span class="receipt-value">${cpfDestino}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Operação:</span>
                        <span class="receipt-value">Transferência</div>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor transferido:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Obrigado por utilizar o Banco BDN!
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('transferencia', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Transferência',
            destinatario: nomeDestino,
            cpfDestinatario: cpfDestino,
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal de recarga de celular
function mostrarModalRecarga() {
    modalTitulo.textContent = 'Recarga de Celular';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-mobile-alt"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Recarga de Celular</h3>
                </div>
                
                <div class="phone-recharge">
                    <div class="form-group">
                        <label class="form-label">Número do Celular</label>
                        <div class="phone-input-group">
                            <select class="form-control" style="flex: 0 0 80px;">
                                <option>+55</option>
                            </select>
                            <input type="tel" id="numero-celular" class="form-control phone-input" placeholder="(11) 99999-9999">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Operadora</label>
                        <select id="operadora" class="form-control">
                            <option value="vivo">Vivo</option>
                            <option value="claro">Claro</option>
                            <option value="tim">TIM</option>
                            <option value="oi">Oi</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Valor da Recarga</label>
                        <div class="recharge-options">
                            <div class="recharge-option" data-valor="10">
                                <div class="recharge-amount">R$ 10,00</div>
                            </div>
                            <div class="recharge-option" data-valor="20">
                                <div class="recharge-amount">R$ 20,00</div>
                                <div class="recharge-bonus">+ R$ 1,00</div>
                            </div>
                            <div class="recharge-option selected" data-valor="30">
                                <div class="recharge-amount">R$ 30,00</div>
                                <div class="recharge-bonus">+ R$ 2,00</div>
                            </div>
                            <div class="recharge-option" data-valor="50">
                                <div class="recharge-amount">R$ 50,00</div>
                                <div class="recharge-bonus">+ R$ 5,00</div>
                            </div>
                            <div class="recharge-option" data-valor="100">
                                <div class="recharge-amount">R$ 100,00</div>
                                <div class="recharge-bonus">+ R$ 10,00</div>
                            </div>
                            <div class="recharge-option" data-valor="outro">
                                <div class="recharge-amount">Outro Valor</div>
                            </div>
                        </div>
                        
                        <div id="outro-valor-container" class="hidden" style="margin-top: 1rem;">
                            <input type="number" id="outro-valor" class="form-control" placeholder="Digite o valor desejado" step="0.01" min="5">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="senha-recarga">Senha de Confirmação</label>
                        <input type="password" id="senha-recarga" class="form-control" placeholder="Digite sua senha">
                    </div>
                    
                    <div class="button-group">
                        <button class="btn btn-success btn-full" id="btn-confirmar-recarga">
                            <i class="fas fa-bolt"></i> Confirmar Recarga
                        </button>
                        <button class="btn btn-secondary btn-full" id="btn-cancelar-recarga">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                    </div>
                </div>
            `;

    modal.classList.remove('hidden');

    // Selecionar opção de recarga
    let valorSelecionado = 30;

    document.querySelectorAll('.recharge-option').forEach(option => {
        option.addEventListener('click', function () {
            document.querySelectorAll('.recharge-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');

            const valor = this.getAttribute('data-valor');

            if (valor === 'outro') {
                document.getElementById('outro-valor-container').classList.remove('hidden');
                valorSelecionado = null;
            } else {
                document.getElementById('outro-valor-container').classList.add('hidden');
                valorSelecionado = parseFloat(valor);
            }
        });
    });

    document.getElementById('btn-confirmar-recarga').addEventListener('click', () => {
        confirmarRecarga(valorSelecionado);
    });

    document.getElementById('btn-cancelar-recarga').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar recarga
function confirmarRecarga(valorSelecionado) {
    const numeroCelular = document.getElementById('numero-celular').value.trim();
    const operadora = document.getElementById('operadora').value;
    const senhaInput = document.getElementById('senha-recarga');
    const senha = senhaInput.value;

    // Verificar se é outro valor
    let valor;
    if (valorSelecionado === null) {
        valor = parseFloat(document.getElementById('outro-valor').value);
    } else {
        valor = valorSelecionado;
    }

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (!numeroCelular || numeroCelular.length < 11) {
        mostrarAlerta('Número de celular inválido.', 'warning');
        return;
    }

    if (isNaN(valor) || valor < 5) {
        mostrarAlerta('Valor mínimo para recarga é R$ 5,00.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Calcular bônus
    let bonus = 0;
    if (valor === 20) bonus = 1;
    if (valor === 30) bonus = 2;
    if (valor === 50) bonus = 5;
    if (valor === 100) bonus = 10;

    // Atualizar saldo
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'recarga',
        descricao: `Recarga ${operadora.charAt(0).toUpperCase() + operadora.slice(1)} - ${numeroCelular}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Recarga'
    });

    // Gerar recibo
    const nomeOperadora = operadora.charAt(0).toUpperCase() + operadora.slice(1);

    modalTitulo.textContent = 'Recibo de Recarga';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Recarga
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Operação:</span>
                        <span class="receipt-value">Recarga de Celular</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Número:</span>
                        <span class="receipt-value">${numeroCelular}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Operadora:</span>
                        <span class="receipt-value">${nomeOperadora}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor da recarga:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    ${bonus > 0 ? `
                    <div class="receipt-line">
                        <span class="receipt-label">Bônus:</span>
                        <span class="receipt-value" style="color: var(--success-green);">+ ${formatarMoeda(bonus)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Total creditado:</span>
                        <span class="receipt-value" style="color: var(--success-green);">${formatarMoeda(valor + bonus)}</span>
                    </div>
                    ` : ''}
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Recarga realizada com sucesso! O crédito será disponibilizado em até 5 minutos.
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('recarga', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Recarga de Celular',
            numero: numeroCelular,
            operadora: nomeOperadora,
            valor: valor,
            bonus: bonus,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal do cartão
function mostrarModalCartao() {
    const cartao = cartoes[usuarioAtual.cpf];

    if (!cartao) {
        modalTitulo.textContent = 'Cartões BDN';
        modalConteudo.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <div class="menu-icon" style="margin: 0 auto 2rem; background: #6c757d;">
                    <i class="fas fa-credit-card"></i>
                </div>
                <h3 style="color: var(--secondary-blue); margin-bottom: 1rem;">Você não possui um cartão</h3>
                <p style="color: #666; margin-bottom: 2rem;">
                    Solicite um cartão digital para compras online ou físico para uso no dia a dia.
                </p>
                <button class="btn btn-primary" id="btn-solicitar-cartao">
                    <i class="fas fa-plus-circle"></i> Solicitar Cartão
                </button>
                <button class="btn btn-secondary" style="margin-top: 1rem;" id="btn-voltar-cartao">
                    <i class="fas fa-arrow-left"></i> Voltar
                </button>
            </div>
        `;

        modal.classList.remove('hidden');

        document.getElementById('btn-solicitar-cartao').addEventListener('click', () => {
            solicitarCartao();
        });

        document.getElementById('btn-voltar-cartao').addEventListener('click', () => {
            modal.classList.add('hidden');
        });

        return;
    }

    let cartoesHTML = '';
    
    // Cartão Digital
    if (cartao) {
        cartoesHTML += `
            <div style="margin-bottom: 2rem;">
                <h3 style="color: var(--secondary-blue); margin-bottom: 1rem;">
                    <i class="fas fa-mobile-alt"></i> Cartão Digital
                </h3>
                <div class="digital-card">
                    <div>
                        <div class="card-chip">
                            <i class="fas fa-microchip"></i>
                        </div>
                        <div class="card-number">${cartao.numero}</div>
                    </div>
                    
                    <div class="card-info">
                        <div class="card-holder">
                            <div class="card-label">TITULAR</div>
                            <div class="card-value">${cartao.titular}</div>
                        </div>
                        
                        <div class="card-expiry">
                            <div class="card-label">VALIDADE</div>
                            <div class="card-value">${cartao.validade}</div>
                        </div>
                        
                        <div class="card-logo">
                            <i class="fab fa-cc-${cartao.tipo.toLowerCase()}"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Cartão Físico
    if (cartao.fisico) {
        const statusEntrega = cartao.entrega === 'entregue' ? 
            '<span style="color: var(--success-green);">Entregue</span>' : 
            '<span style="color: var(--warning-orange);">Em produção</span>';
        
        cartoesHTML += `
            <div style="margin-bottom: 2rem;">
                <h3 style="color: var(--secondary-blue); margin-bottom: 1rem;">
                    <i class="fas fa-credit-card"></i> Cartão Físico
                </h3>
                <div style="background: #f9fbfd; border-radius: 10px; padding: 1.5rem;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                        <div style="font-size: 2rem; color: var(--secondary-blue);">
                            <i class="fas fa-credit-card"></i>
                        </div>
                        <div>
                            <div style="font-weight: 600;">Visa ${cartao.fisico ? 'Platinum' : 'Digital'}</div>
                            <div style="color: #666; font-size: 0.9rem;">Número: ${cartao.fisicoNumero || cartao.numero}</div>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">Status entrega</div>
                            <div style="font-weight: 600;">${statusEntrega}</div>
                        </div>
                        
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">Validade</div>
                            <div style="font-weight: 600;">${cartao.fisicoValidade || cartao.validade}</div>
                        </div>
                        
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">Limite</div>
                            <div style="font-weight: 600;">${formatarMoeda(cartao.limite)}</div>
                        </div>
                        
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">Utilizado</div>
                            <div style="font-weight: 600;">${formatarMoeda(cartao.utilizado)}</div>
                        </div>
                    </div>
                    
                    ${cartao.entrega === 'pendente' ? `
                    <div style="background: #fff3cd; border-left: 4px solid var(--warning-orange); padding: 1rem; margin-top: 1rem; border-radius: 5px;">
                        <i class="fas fa-truck"></i> Seu cartão físico está sendo produzido e será entregue em até 7 dias úteis.
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    modalTitulo.textContent = 'Meus Cartões';
    modalConteudo.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <div class="menu-icon" style="margin: 0 auto 1rem; background: var(--secondary-blue);">
                <i class="fas fa-credit-card"></i>
            </div>
            <h3 style="color: var(--secondary-blue);">Gerenciar Cartões</h3>
        </div>
        
        ${cartoesHTML}
        
        <div style="background: #f9fbfd; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <h4 style="color: var(--secondary-blue); margin-bottom: 1rem;">Informações Gerais</h4>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;">
                <div>
                    <div style="font-size: 0.9rem; color: #666;">Status</div>
                    <div style="font-weight: 600; color: ${cartao.ativo ? 'var(--success-green)' : 'var(--danger-red)'}">
                        ${cartao.ativo ? 'Ativo' : 'Bloqueado'}
                    </div>
                </div>
                
                <div>
                    <div style="font-size: 0.9rem; color: #666;">Limite Total</div>
                    <div style="font-weight: 600;">${formatarMoeda(cartao.limite)}</div>
                </div>
                
                <div>
                    <div style="font-size: 0.9rem; color: #666;">Utilizado</div>
                    <div style="font-weight: 600;">${formatarMoeda(cartao.utilizado)}</div>
                </div>
                
                <div>
                    <div style="font-size: 0.9rem; color: #666;">Disponível</div>
                    <div style="font-weight: 600; color: var(--success-green);">
                        ${formatarMoeda(cartao.limite - cartao.utilizado)}
                    </div>
                </div>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-size: 0.9rem; color: #666;">Uso do Limite</div>
                </div>
                
                <div style="width: 150px; height: 8px; background: #e9ecef; border-radius: 4px; overflow: hidden;">
                    <div style="width: ${(cartao.utilizado / cartao.limite) * 100}%; height: 100%; background: ${(cartao.utilizado / cartao.limite) > 0.8 ? 'var(--danger-red)' : (cartao.utilizado / cartao.limite) > 0.5 ? 'var(--warning-orange)' : 'var(--success-green)'};"></div>
                </div>
            </div>
        </div>
        
        <div class="security-note">
            <i class="fas fa-shield-alt"></i> Use apenas em sites confiáveis. Não compartilhe os dados do seu cartão.
        </div>
        
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; justify-content: center; margin-top: 1.5rem;">
            <button class="btn btn-secondary" id="btn-copiar-cartao">
                <i class="fas fa-copy"></i> Copiar Número
            </button>
            <button class="btn btn-warning" id="btn-bloquear-cartao">
                <i class="fas fa-ban"></i> ${cartao.ativo ? 'Bloquear' : 'Desbloquear'}
            </button>
            <button class="btn btn-primary" id="btn-solicitar-fisico">
                <i class="fas fa-credit-card"></i> ${cartao.fisico ? 'Rastrear Entrega' : 'Solicitar Físico'}
            </button>
        </div>
        
        <div style="text-align: center; margin-top: 2rem;">
            <button class="btn btn-secondary" id="btn-voltar-cartao-ativo">
                <i class="fas fa-arrow-left"></i> Voltar
            </button>
        </div>
    `;

    modal.classList.remove('hidden');

    // Adicionar event listeners
    document.getElementById('btn-copiar-cartao').addEventListener('click', () => {
        navigator.clipboard.writeText(cartao.numero)
            .then(() => {
                mostrarAlerta('Número do cartão copiado para a área de transferência!', 'success');
            })
            .catch(err => {
                mostrarAlerta('Não foi possível copiar o número.', 'error');
            });
    });

    document.getElementById('btn-bloquear-cartao').addEventListener('click', () => {
        const senha = prompt('Digite sua senha para confirmar:');
        if (senha === usuarios[usuarioAtual.cpf]) {
            cartao.ativo = !cartao.ativo;
            mostrarAlerta(`Cartão ${cartao.ativo ? 'desbloqueado' : 'bloqueado'} com sucesso.`, 'success');
            modal.classList.add('hidden');
        } else {
            mostrarAlerta('Senha incorreta.', 'error');
        }
    });

    document.getElementById('btn-solicitar-fisico').addEventListener('click', () => {
        if (!cartao.fisico) {
            const senha = prompt('Digite sua senha para solicitar cartão físico:');
            if (senha === usuarios[usuarioAtual.cpf]) {
                cartao.fisico = true;
                cartao.fisicoNumero = gerarNumeroCartao();
                cartao.fisicoValidade = gerarValidadeCartao();
                cartao.entrega = 'pendente';
                mostrarAlerta('Cartão físico solicitado! Será entregue em até 7 dias úteis.', 'success');
                modal.classList.add('hidden');
            } else {
                mostrarAlerta('Senha incorreta.', 'error');
            }
        } else {
            // Se já tem cartão físico, mostra informações de rastreio
            mostrarAlerta('Seu cartão físico está em produção. Acompanhe a entrega pelo app ou entre em contato com nossa central.', 'info');
        }
    });

    document.getElementById('btn-voltar-cartao-ativo').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para solicitar cartão digital
function solicitarCartao() {
    modalTitulo.textContent = 'Solicitar Cartão';
    modalConteudo.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <div class="menu-icon" style="margin: 0 auto 1rem; background: var(--secondary-blue);">
                <i class="fas fa-credit-card"></i>
            </div>
            <h3 style="color: var(--secondary-blue);">Escolha o tipo de cartão</h3>
            <p>Selecione a opção que melhor atende suas necessidades</p>
        </div>
        
        <div style="display: flex; flex-direction: column; gap: 1rem; margin: 2rem 0;">
            <label
                style="display: flex; align-items: center; gap: 1rem; padding: 1.5rem; background: #f9fbfd; border-radius: 10px; border: 1px solid #e1e8f0; cursor: pointer;">
                <input type="radio" name="novo-tipo-cartao" value="fisico" style="width: 20px; height: 20px;">
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--secondary-blue);">Cartão Físico</div>
                    <div style="font-size: 0.9rem; color: #666;">
                        Receba em casa em até 7 dias úteis. Ideal para uso no dia a dia.
                    </div>
                </div>
            </label>

            <label
                style="display: flex; align-items: center; gap: 1rem; padding: 1.5rem; background: #f9fbfd; border-radius: 10px; border: 1px solid #e1e8f0; cursor: pointer;">
                <input type="radio" name="novo-tipo-cartao" value="digital" style="width: 20px; height: 20px;">
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--secondary-blue);">Cartão Digital</div>
                    <div style="font-size: 0.9rem; color: #666;">
                        Disponível imediatamente após a aprovação. Perfeito para compras online.
                    </div>
                </div>
            </label>
        </div>
        
        <div class="button-group">
            <button class="btn btn-success btn-full" id="btn-confirmar-solicitacao">
                <i class="fas fa-check-circle"></i> Confirmar Solicitação
            </button>
            <button class="btn btn-secondary btn-full" id="btn-cancelar-solicitacao">
                <i class="fas fa-times"></i> Cancelar
            </button>
        </div>
    `;

    modal.classList.remove('hidden');

    document.getElementById('btn-confirmar-solicitacao').addEventListener('click', () => {
        const tipoCartao = document.querySelector('input[name="novo-tipo-cartao"]:checked');
        
        if (!tipoCartao) {
            mostrarAlerta('Selecione um tipo de cartão.', 'warning');
            return;
        }

        const tipo = tipoCartao.value;
        const senha = prompt('Digite sua senha para confirmar:');
        
        if (senha !== usuarios[usuarioAtual.cpf]) {
            mostrarAlerta('Senha incorreta.', 'error');
            return;
        }

        if (tipo === 'digital') {
            cartoes[usuarioAtual.cpf] = {
                numero: gerarNumeroCartao(),
                titular: usuarioAtual.nome.toUpperCase(),
                validade: gerarValidadeCartao(),
                tipo: 'Visa',
                ativo: true,
                limite: 2000.00,
                utilizado: 0.00,
                fisico: false,
                entrega: 'nao_aplicavel'
            };
            
            mostrarAlerta('Cartão digital criado com sucesso! Já está disponível para uso.', 'success');
        } else if (tipo === 'fisico') {
            cartoes[usuarioAtual.cpf] = {
                numero: gerarNumeroCartao(),
                titular: usuarioAtual.nome.toUpperCase(),
                validade: gerarValidadeCartao(),
                tipo: 'Visa',
                ativo: true,
                limite: 2000.00,
                utilizado: 0.00,
                fisico: true,
                entrega: 'pendente',
                fisicoNumero: gerarNumeroCartao(),
                fisicoValidade: gerarValidadeCartao()
            };
            
            mostrarAlerta('Cartão físico solicitado com sucesso! Será entregue em até 7 dias úteis.', 'success');
        }

        // Atualizar badge
        atualizarInterfaceUsuario();
        
        // Registrar no extrato
        extrato[usuarioAtual.cpf].push({
            tipo: 'cartao',
            descricao: `Cartão ${tipo} emitido`,
            valor: 0,
            data: new Date().toLocaleDateString('pt-BR'),
            categoria: 'Serviços'
        });

        modal.classList.add('hidden');
    });

    document.getElementById('btn-cancelar-solicitacao').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar alerta
function mostrarAlerta(mensagem, tipo) {
    // Criar elemento de alerta
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo}`;
    alerta.innerHTML = `
                <i class="fas fa-${tipo === 'success' ? 'check-circle' : tipo === 'warning' ? 'exclamation-triangle' : 'exclamation-circle'}"></i>
                <div>${mensagem}</div>
            `;

    // Inserir no topo da tela atual
    const telaAtual = Object.values(telas).find(t => !t.classList.contains('hidden'));
    const screenBody = telaAtual.querySelector('.screen-body');

    // Remover alertas anteriores
    const alertasAntigos = screenBody.querySelectorAll('.alert');
    alertasAntigos.forEach(a => a.remove());

    // Inserir novo alerta
    screenBody.insertBefore(alerta, screenBody.firstChild);

    // Remover após 5 segundos
    setTimeout(() => {
        if (alerta.parentNode) {
            alerta.remove();
        }
    }, 5000);
}

// Função para sair
function sair() {
    usuarioAtual = null;
    userInfoHeader.classList.add('hidden');
    mostrarTela(telas.boasVindas);
}

// Função para mostrar modal de depósito
function mostrarModalDeposito() {
    modalTitulo.textContent = 'Depósito';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Depósito em Conta</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-deposito">Valor do depósito (R$)</label>
                    <input type="number" id="valor-deposito" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="origem-deposito">Origem do Depósito</label>
                    <select id="origem-deposito" class="form-control">
                        <option value="transferencia">Transferência bancária</option>
                        <option value="dinheiro">Dinheiro</option>
                        <option value="cheque">Cheque</option>
                        <option value="outro">Outro</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-deposito">Senha de Confirmação</label>
                    <input type="password" id="senha-deposito" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-deposito">
                        <i class="fas fa-check-circle"></i> Confirmar Depósito
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-deposito">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-confirmar-deposito').addEventListener('click', confirmarDeposito);
    document.getElementById('btn-cancelar-deposito').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para confirmar depósito
function confirmarDeposito() {
    const valorInput = document.getElementById('valor-deposito');
    const origem = document.getElementById('origem-deposito').value;
    const senhaInput = document.getElementById('senha-deposito');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    // Atualizar saldo
    saldos[usuarioAtual.cpf] += valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'deposito',
        descricao: `Depósito - ${origem === 'transferencia' ? 'Transferência' : origem === 'dinheiro' ? 'Dinheiro' : origem === 'cheque' ? 'Cheque' : 'Outro'}`,
        valor: valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Entrada'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo de Depósito';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Depósito
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Operação:</span>
                        <span class="receipt-value">Depósito</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Origem:</span>
                        <span class="receipt-value">${origem === 'transferencia' ? 'Transferência' : origem === 'dinheiro' ? 'Dinheiro' : origem === 'cheque' ? 'Cheque' : 'Outro'}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor depositado:</span>
                        <span class="receipt-value" style="color: var(--success-green);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo atual:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Obrigado por utilizar o Banco BDN!
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('deposito', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Depósito',
            origem: origem === 'transferencia' ? 'Transferência' : origem === 'dinheiro' ? 'Dinheiro' : origem === 'cheque' ? 'Cheque' : 'Outro',
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para ver saldo
function verSaldo() {
    const saldo = saldos[usuarioAtual.cpf] || 0.0;

    modalTitulo.textContent = 'Saldo da Conta';
    modalConteudo.innerHTML = `
                <div class="balance-card">
                    <div class="balance-label">Saldo Disponível</div>
                    <div class="balance-amount">${formatarMoeda(saldo)}</div>
                    <div class="balance-details">
                        <div>
                            <div style="font-size: 0.9rem;">Cliente</div>
                            <div style="font-weight: 600;">${usuarioAtual.nome}</div>
                        </div>
                        <div>
                            <div style="font-size: 0.9rem;">CPF</div>
                            <div style="font-weight: 600;">${formatarCPF(usuarioAtual.cpf)}</div>
                        </div>
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-secondary" id="btn-fechar-saldo">
                        <i class="fas fa-times"></i> Fechar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-fechar-saldo').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para ver extrato
function verExtrato() {
    const movimentacoes = extrato[usuarioAtual.cpf] || [];

    let extratoHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-file-invoice-dollar"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Extrato Bancário</h3>
                    <p>Cliente: ${usuarioAtual.nome} | CPF: ${formatarCPF(usuarioAtual.cpf)}</p>
                </div>
                
                <div class="statement-container">
            `;

    if (movimentacoes.length > 0) {
        movimentacoes.forEach((item, index) => {
            const corIcone = item.valor > 0 ? 'var(--success-green)' : 'var(--danger-red)';
            const tipoIcone = item.tipo === 'deposito' ? 'fa-arrow-down' :
                item.tipo === 'saque' ? 'fa-arrow-up' :
                    item.tipo === 'pagamento' ? 'fa-shopping-cart' :
                        item.tipo === 'recarga' ? 'fa-mobile-alt' :
                            item.tipo === 'transferencia' ? 'fa-exchange-alt' :
                                'fa-receipt';

            extratoHTML += `
                        <div class="statement-item">
                            <div class="statement-type">
                                <div class="statement-icon" style="background: ${corIcone};">
                                    <i class="fas ${tipoIcone}"></i>
                                </div>
                                <div>
                                    <div class="statement-description">${item.descricao}</div>
                                    <div class="statement-date">${item.data} • ${item.categoria || 'Outros'}</div>
                                </div>
                            </div>
                            <div class="statement-amount ${item.valor > 0 ? 'positive' : 'negative'}">
                                ${item.valor > 0 ? '+' : ''}${formatarMoeda(item.valor)}
                            </div>
                        </div>
                    `;
        });
    } else {
        extratoHTML += `
                    <div style="text-align: center; padding: 3rem; color: #6c757d;">
                        <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                        <h4>Nenhuma movimentação registrada</h4>
                        <p>Realize depósitos, saques ou pagamentos para ver seu extrato aqui.</p>
                    </div>
                `;
    }

    extratoHTML += `
                </div>
                
                <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid #f0f4f8;">
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo final:</span>
                        <span class="receipt-value" style="font-size: 1.3rem;">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-secondary" id="btn-fechar-extrato">
                        <i class="fas fa-times"></i> Fechar
                    </button>
                </div>
            `;

    modalTitulo.textContent = 'Extrato Bancário';
    modalConteudo.innerHTML = extratoHTML;
    modal.classList.remove('hidden');

    document.getElementById('btn-fechar-extrato').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para ver histórico de pagamentos
function verHistoricoPagamentos() {
    const movimentacoes = extrato[usuarioAtual.cpf] || [];

    // Filtrar apenas pagamentos (negativos)
    const pagamentos = movimentacoes.filter(item => item.valor < 0);

    let pagamentosHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-history"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Histórico de Pagamentos</h3>
                    <p>Cliente: ${usuarioAtual.nome}</p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <div style="display: flex; justify-content: space-between; background: #f9fbfd; padding: 1rem; border-radius: 10px;">
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">Total de Pagamentos</div>
                            <div style="font-weight: 600; font-size: 1.2rem;">${pagamentos.length}</div>
                        </div>
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">Valor Total</div>
                            <div style="font-weight: 600; font-size: 1.2rem; color: var(--danger-red);">
                                ${formatarMoeda(pagamentos.reduce((total, item) => total + item.valor, 0))}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="statement-container">
            `;

    if (pagamentos.length > 0) {
        pagamentos.forEach((item, index) => {
            pagamentosHTML += `
                        <div class="statement-item">
                            <div class="statement-type">
                                <div class="statement-icon" style="background: var(--danger-red);">
                                    <i class="fas fa-${item.categoria === 'Recarga' ? 'mobile-alt' : item.categoria === 'Saque' ? 'money-bill-wave' : 'shopping-cart'}"></i>
                                </div>
                                <div>
                                    <div class="statement-description">${item.descricao}</div>
                                    <div class="statement-date">${item.data} • ${item.categoria || 'Outros'}</div>
                                </div>
                            </div>
                            <div class="statement-amount negative">
                                ${formatarMoeda(item.valor)}
                            </div>
                        </div>
                    `;
        });
    } else {
        pagamentosHTML += `
                    <div style="text-align: center; padding: 3rem; color: #6c757d;">
                        <i class="fas fa-receipt" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                        <h4>Nenhum pagamento registrado</h4>
                        <p>Realize compras ou pagamentos para ver seu histórico aqui.</p>
                    </div>
                `;
    }

    pagamentosHTML += `
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-secondary" id="btn-fechar-historico">
                        <i class="fas fa-times"></i> Fechar
                    </button>
                </div>
            `;

    modalTitulo.textContent = 'Histórico de Pagamentos';
    modalConteudo.innerHTML = pagamentosHTML;
    modal.classList.remove('hidden');

    document.getElementById('btn-fechar-historico').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal de investimentos
function mostrarModalInvestimentos() {
    modalTitulo.textContent = 'Investimentos';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem; background: var(--secondary-blue);">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Investimentos BDN</h3>
                    <p>Fazemos seu dinheiro trabalhar para você</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin: 2rem 0;">
                    <div style="background: #f9fbfd; border-radius: 15px; padding: 1.5rem; border: 1px solid #e1e8f0;">
                        <div style="font-size: 2rem; color: var(--accent-gold); margin-bottom: 1rem;">
                            <i class="fas fa-piggy-bank"></i>
                        </div>
                        <h4 style="color: var(--secondary-blue); margin-bottom: 0.5rem;">Poupança BDN</h4>
                        <p style="color: #666; margin-bottom: 1rem;">Rendimento: 100% CDI</p>
                        <div style="font-weight: 600; color: var(--success-green);">Aplicação mínima: R$ 10,00</div>
                        <button class="btn btn-primary btn-full" style="margin-top: 1rem;" onclick="investir('poupanca')">Investir</button>
                    </div>
                    
                    <div style="background: #f9fbfd; border-radius: 15px; padding: 1.5rem; border: 1px solid #e1e8f0;">
                        <div style="font-size: 2rem; color: var(--accent-gold); margin-bottom: 1rem;">
                            <i class="fas fa-landmark"></i>
                        </div>
                        <h4 style="color: var(--secondary-blue); margin-bottom: 0.5rem;">CDB BDN</h4>
                        <p style="color: #666; margin-bottom: 1rem;">Rendimento: 110% CDI</p>
                        <div style="font-weight: 600; color: var(--success-green);">Aplicação mínima: R$ 100,00</div>
                        <button class="btn btn-primary btn-full" style="margin-top: 1rem;" onclick="investir('cdb')">Investir</button>
                    </div>
                    
                    <div style="background: #f9fbfd; border-radius: 15px; padding: 1.5rem; border: 1px solid #e1e8f0;">
                        <div style="font-size: 2rem; color: var(--accent-gold); margin-bottom: 1rem;">
                            <i class="fas fa-globe-americas"></i>
                        </div>
                        <h4 style="color: var(--secondary-blue); margin-bottom: 0.5rem;">Tesouro Direto</h4>
                        <p style="color: #666; margin-bottom: 1rem;">Rendimento: IPCA + 5,5%</p>
                        <div style="font-weight: 600; color: var(--success-green);">Aplicação mínima: R$ 30,00</div>
                        <button class="btn btn-primary btn-full" style="margin-top: 1rem;" onclick="investir('tesouro')">Investir</button>
                    </div>
                </div>
                
                <div class="security-note">
                    <i class="fas fa-info-circle"></i> Invista de acordo com seu perfil. Rentabilidade passada não garante rentabilidade futura.
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-secondary" id="btn-voltar-investimentos">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-voltar-investimentos').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para investir
function investir(tipo) {
    modalTitulo.textContent = `Investir em ${tipo === 'poupanca' ? 'Poupança' : tipo === 'cdb' ? 'CDB' : 'Tesouro Direto'}`;
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem; background: var(--success-green);">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Confirmar Investimento</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-investimento">Valor do investimento (R$)</label>
                    <input type="number" id="valor-investimento" class="form-control" placeholder="0,00" step="0.01" min="${tipo === 'poupanca' ? 10 : tipo === 'cdb' ? 100 : 30}">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-investimento">Senha de Confirmação</label>
                    <input type="password" id="senha-investimento" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-investimento">
                        <i class="fas fa-check-circle"></i> Confirmar Investimento
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-investimento">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    document.getElementById('btn-confirmar-investimento').addEventListener('click', () => {
        confirmarInvestimento(tipo);
    });

    document.getElementById('btn-cancelar-investimento').addEventListener('click', () => {
        mostrarModalInvestimentos();
    });
}

// Função para confirmar investimento
function confirmarInvestimento(tipo) {
    const valorInput = document.getElementById('valor-investimento');
    const senhaInput = document.getElementById('senha-investimento');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;
    const minimo = tipo === 'poupanca' ? 10 : tipo === 'cdb' ? 100 : 30;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (isNaN(valor) || valor < minimo) {
        mostrarAlerta(`Valor mínimo para este investimento é R$ ${minimo.toFixed(2)}.`, 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Atualizar saldo
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'investimento',
        descricao: `Investimento em ${tipo === 'poupanca' ? 'Poupança' : tipo === 'cdb' ? 'CDB' : 'Tesouro Direto'}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Investimento'
    });

    // Gerar recibo
    const nomeInvestimento = tipo === 'poupanca' ? 'Poupança' : tipo === 'cdb' ? 'CDB' : 'Tesouro Direto';

    modalTitulo.textContent = 'Recibo de Investimento';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Investimento
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Tipo de investimento:</span>
                        <span class="receipt-value">${nomeInvestimento}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor investido:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Data da aplicação:</span>
                        <span class="receipt-value">${new Date().toLocaleDateString('pt-BR')}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo disponível:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Investimento realizado com sucesso! Seu dinheiro já está rendendo.
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('investimento', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Investimento',
            tipo: nomeInvestimento,
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal de pagar conta
function mostrarModalPagarConta() {
    modalTitulo.textContent = 'Pagar Conta';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-file-invoice-dollar"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Pagar Conta</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="tipo-conta">Tipo de Conta</label>
                    <select id="tipo-conta" class="form-control">
                        <option value="agua">Água</option>
                        <option value="energia">Energia</option>
                        <option value="gas">Gás</option>
                        <option value="telefone">Telefone</option>
                        <option value="internet">Internet</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="codigo-barras">Código de Barras</label>
                    <input type="text" id="codigo-barras" class="form-control" placeholder="Digite o código de barras">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-conta">Valor da Conta (R$)</label>
                    <input type="number" id="valor-conta" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-conta">Senha de Confirmação</label>
                    <input type="password" id="senha-conta" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-conta">
                        <i class="fas fa-check-circle"></i> Confirmar Pagamento
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-conta">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-confirmar-conta').addEventListener('click', confirmarPagamentoConta);
    document.getElementById('btn-cancelar-conta').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar pagamento de conta
function confirmarPagamentoConta() {
    const tipoConta = document.getElementById('tipo-conta').value;
    const codigoBarras = document.getElementById('codigo-barras').value.trim();
    const valorInput = document.getElementById('valor-conta');
    const senhaInput = document.getElementById('senha-conta');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (!codigoBarras) {
        mostrarAlerta('Digite o código de barras.', 'warning');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Atualizar saldo
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    const nomeConta = tipoConta === 'agua' ? 'Água' :
        tipoConta === 'energia' ? 'Energia' :
            tipoConta === 'gas' ? 'Gás' :
                tipoConta === 'telefone' ? 'Telefone' : 'Internet';

    extrato[usuarioAtual.cpf].push({
        tipo: 'pagamento',
        descricao: `Pagamento conta de ${nomeConta}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Contas'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo de Pagamento';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Pagamento
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Tipo de conta:</span>
                        <span class="receipt-value">${nomeConta}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Código de barras:</span>
                        <span class="receipt-value">${codigoBarras}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor pago:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Conta paga com sucesso!
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('pagamento-conta', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Pagamento de Conta',
            tipo: nomeConta,
            codigoBarras: codigoBarras,
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal de pagamento com cartão digital
function mostrarModalCartaoPagamento() {
    const cartao = cartoes[usuarioAtual.cpf];
    
    if (!cartao) {
        mostrarAlerta('Você não possui um cartão digital. Solicite um primeiro.', 'warning');
        return;
    }
    
    modalTitulo.textContent = 'Pagamento com Cartão Digital';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Pagamento com Cartão Digital</h3>
                    <p>Use seus dados do cartão para compras online</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="empresa-pagamento">Empresa/Estabelecimento</label>
                    <input type="text" id="empresa-pagamento" class="form-control" placeholder="Ex: Amazon, Mercado Livre, etc.">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-cartao-pagamento">Valor (R$)</label>
                    <input type="number" id="valor-cartao-pagamento" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                        <br>Limite do cartão disponível: ${formatarMoeda(cartao.limite - cartao.utilizado)}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="descricao-pagamento">Descrição do Pagamento</label>
                    <input type="text" id="descricao-pagamento" class="form-control" placeholder="Ex: Compra de eletrônicos, assinatura, etc.">
                </div>
                
                <div class="form-group">
                    <label class="form-label">Dados do Cartão</label>
                    <div style="background: #f9fbfd; border-radius: 10px; padding: 1rem; margin-top: 0.5rem;">
                        <div style="font-size: 0.9rem; color: #666;">Cartão: ${cartao.numero}</div>
                        <div style="font-size: 0.9rem; color: #666;">Titular: ${cartao.titular}</div>
                        <div style="font-size: 0.9rem; color: #666;">Validade: ${cartao.validade}</div>
                        <div style="font-size: 0.9rem; color: #666;">Limite: ${formatarMoeda(cartao.limite)} (Utilizado: ${formatarMoeda(cartao.utilizado)})</div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-cartao-pagamento">Senha do Cartão</label>
                    <input type="password" id="senha-cartao-pagamento" class="form-control" placeholder="Digite a senha do cartão">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        <i class="fas fa-info-circle"></i> Use a mesma senha da conta
                    </div>
                </div>
                
                <div class="security-note">
                    <i class="fas fa-shield-alt"></i> Transação segura com criptografia SSL. Seus dados estão protegidos.
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-cartao-pagamento">
                        <i class="fas fa-check-circle"></i> Confirmar Pagamento
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-cartao-pagamento">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-confirmar-cartao-pagamento').addEventListener('click', confirmarPagamentoCartao);
    document.getElementById('btn-cancelar-cartao-pagamento').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar pagamento com cartão
function confirmarPagamentoCartao() {
    const empresa = document.getElementById('empresa-pagamento').value.trim();
    const valorInput = document.getElementById('valor-cartao-pagamento');
    const descricao = document.getElementById('descricao-pagamento').value.trim();
    const senhaInput = document.getElementById('senha-cartao-pagamento');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;
    const cartao = cartoes[usuarioAtual.cpf];

    // Verificar se o usuário tem cartão
    if (!cartao) {
        mostrarAlerta('Você não possui um cartão digital. Solicite um primeiro.', 'error');
        return;
    }

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (!empresa || !descricao) {
        mostrarAlerta('Preencha todos os campos.', 'warning');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Verificar limite do cartão
    if (cartao.utilizado + valor > cartao.limite) {
        mostrarAlerta(`Limite do cartão excedido. Disponível: ${formatarMoeda(cartao.limite - cartao.utilizado)}`, 'warning');
        return;
    }

    // Atualizar saldo e limite utilizado
    saldos[usuarioAtual.cpf] -= valor;
    cartao.utilizado += valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'pagamento-cartao',
        descricao: `Cartão Digital - ${empresa}: ${descricao}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Cartão Digital'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo de Pagamento com Cartão Digital';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Pagamento com Cartão Digital
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Empresa:</span>
                        <span class="receipt-value">${empresa}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Descrição:</span>
                        <span class="receipt-value">${descricao}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cartão utilizado:</span>
                        <span class="receipt-value">${cartao.numero}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor pago:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Limite utilizado:</span>
                        <span class="receipt-value">${formatarMoeda(cartao.utilizado)} / ${formatarMoeda(cartao.limite)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Data do pagamento:</span>
                        <span class="receipt-value">${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Transação aprovada com sucesso! ID: ${Math.random().toString(36).substr(2, 9).toUpperCase()}
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('cartao-digital', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            empresa: empresa,
            descricao: descricao,
            cartao: cartao.numero,
            valor: valor,
            limiteUtilizado: cartao.utilizado,
            limiteTotal: cartao.limite,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal PIX
function mostrarModalPix() {
    modalTitulo.textContent = 'PIX';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-bolt"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">PIX - Transferência Instantânea</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Tipo de Chave PIX</label>
                    <select id="tipo-chave-pix" class="form-control">
                        <option value="cpf">CPF</option>
                        <option value="email">E-mail</option>
                        <option value="telefone">Telefone</option>
                        <option value="aleatoria">Chave Aleatória</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="chave-pix">Chave PIX</label>
                    <input type="text" id="chave-pix" class="form-control" placeholder="Digite a chave PIX">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-pix">Valor (R$)</label>
                    <input type="number" id="valor-pix" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-pix">Senha de Confirmação</label>
                    <input type="password" id="senha-pix" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-pix">
                        <i class="fas fa-bolt"></i> Confirmar PIX
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-pix">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-confirmar-pix').addEventListener('click', confirmarPix);
    document.getElementById('btn-cancelar-pix').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar PIX
function confirmarPix() {
    const tipoChave = document.getElementById('tipo-chave-pix').value;
    const chave = document.getElementById('chave-pix').value.trim();
    const valorInput = document.getElementById('valor-pix');
    const senhaInput = document.getElementById('senha-pix');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (!chave) {
        mostrarAlerta('Digite a chave PIX.', 'warning');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Atualizar saldo
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'pix',
        descricao: `PIX para ${tipoChave}: ${chave}`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Transferência'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo PIX';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo PIX
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Operação:</span>
                        <span class="receipt-value">PIX</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Tipo de chave:</span>
                        <span class="receipt-value">${tipoChave}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Chave PIX:</span>
                        <span class="receipt-value">${chave}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor transferido:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        PIX realizado com sucesso! Transferência instantânea.
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('pix', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'PIX',
            tipoChave: tipoChave,
            chave: chave,
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para mostrar modal de boleto
function mostrarModalBoleto() {
    modalTitulo.textContent = 'Pagar Boleto';
    modalConteudo.innerHTML = `
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div class="menu-icon" style="margin: 0 auto 1rem;">
                        <i class="fas fa-barcode"></i>
                    </div>
                    <h3 style="color: var(--secondary-blue);">Pagar Boleto</h3>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="codigo-boleto">Código do Boleto</label>
                    <input type="text" id="codigo-boleto" class="form-control" placeholder="Digite o código do boleto">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="valor-boleto">Valor do Boleto (R$)</label>
                    <input type="number" id="valor-boleto" class="form-control" placeholder="0,00" step="0.01" min="0.01">
                    <div style="font-size: 0.85rem; color: #6c757d; margin-top: 0.5rem;">
                        Saldo disponível: ${formatarMoeda(saldos[usuarioAtual.cpf])}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="vencimento-boleto">Data de Vencimento</label>
                    <input type="date" id="vencimento-boleto" class="form-control">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="senha-boleto">Senha de Confirmação</label>
                    <input type="password" id="senha-boleto" class="form-control" placeholder="Digite sua senha">
                </div>
                
                <div class="button-group">
                    <button class="btn btn-success btn-full" id="btn-confirmar-boleto">
                        <i class="fas fa-check-circle"></i> Confirmar Pagamento
                    </button>
                    <button class="btn btn-secondary btn-full" id="btn-cancelar-boleto">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            `;

    modal.classList.remove('hidden');

    document.getElementById('btn-confirmar-boleto').addEventListener('click', confirmarBoleto);
    document.getElementById('btn-cancelar-boleto').addEventListener('click', () => {
        mostrarModalPagamentos();
    });
}

// Função para confirmar pagamento de boleto
function confirmarBoleto() {
    const codigo = document.getElementById('codigo-boleto').value.trim();
    const valorInput = document.getElementById('valor-boleto');
    const vencimento = document.getElementById('vencimento-boleto').value;
    const senhaInput = document.getElementById('senha-boleto');
    const valor = parseFloat(valorInput.value);
    const senha = senhaInput.value;

    if (senha !== usuarios[usuarioAtual.cpf]) {
        mostrarAlerta('Senha incorreta.', 'error');
        return;
    }

    if (!codigo) {
        mostrarAlerta('Digite o código do boleto.', 'warning');
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarAlerta('Valor inválido. Insira um valor positivo.', 'warning');
        return;
    }

    if (valor > saldos[usuarioAtual.cpf]) {
        mostrarAlerta('Saldo insuficiente. Verifique seu saldo disponível.', 'warning');
        return;
    }

    // Atualizar saldo
    saldos[usuarioAtual.cpf] -= valor;
    balanceAmount.textContent = formatarMoeda(saldos[usuarioAtual.cpf]);

    // Registrar no extrato
    extrato[usuarioAtual.cpf].push({
        tipo: 'boleto',
        descricao: `Pagamento de boleto`,
        valor: -valor,
        data: new Date().toLocaleDateString('pt-BR'),
        categoria: 'Boleto'
    });

    // Gerar recibo
    modalTitulo.textContent = 'Recibo de Boleto';
    modalConteudo.innerHTML = `
                <div class="receipt-container">
                    <div class="bank-header">
                        Banco BDN<br>
                        Recibo de Boleto
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Cliente:</span>
                        <span class="receipt-value">${usuarioAtual.nome}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">CPF:</span>
                        <span class="receipt-value">${formatarCPF(usuarioAtual.cpf)}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Código do boleto:</span>
                        <span class="receipt-value">${codigo}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Data de vencimento:</span>
                        <span class="receipt-value">${vencimento || 'Não informada'}</span>
                    </div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Valor pago:</span>
                        <span class="receipt-value" style="color: var(--danger-red);">${formatarMoeda(valor)}</span>
                    </div>
                    
                    <div class="receipt-divider"></div>
                    
                    <div class="receipt-line">
                        <span class="receipt-label">Saldo restante:</span>
                        <span class="receipt-value">${formatarMoeda(saldos[usuarioAtual.cpf])}</span>
                    </div>
                    
                    <div class="receipt-footer">
                        Boleto pago com sucesso!
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="btn btn-primary" id="btn-imprimir-recibo">
                        <i class="fas fa-print"></i> Imprimir Recibo
                    </button>
                    <button class="btn btn-secondary" id="btn-voltar-menu">
                        <i class="fas fa-home"></i> Voltar ao Menu
                    </button>
                </div>
            `;

    document.getElementById('btn-imprimir-recibo').addEventListener('click', () => {
        imprimirRecibo('boleto', {
            cliente: usuarioAtual.nome,
            cpf: usuarioAtual.cpf,
            operacao: 'Pagamento de Boleto',
            codigo: codigo,
            vencimento: vencimento || 'Não informada',
            valor: valor,
            saldo: saldos[usuarioAtual.cpf],
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR')
        });
        modal.classList.add('hidden');
    });

    document.getElementById('btn-voltar-menu').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Função para imprimir recibo
function imprimirRecibo(tipo, dados) {
    const conteudo = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Recibo BDN - ${tipo === 'cartao-digital' ? 'Pagamento Cartão Digital' : 'Transação Bancária'}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                .recibo-header { text-align: center; border-bottom: 2px solid #001F3F; padding-bottom: 10px; margin-bottom: 20px; }
                .recibo-header h1 { color: #001F3F; margin: 0; }
                .recibo-header h2 { color: #003366; margin: 5px 0; }
                .recibo-line { display: flex; justify-content: space-between; margin: 8px 0; }
                .recibo-label { font-weight: bold; color: #003366; }
                .recibo-value { text-align: right; }
                .recibo-divider { border-top: 1px dashed #ccc; margin: 20px 0; }
                .recibo-footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                @media print {
                    .no-print { display: none; }
                    body { font-size: 12pt; }
                }
            </style>
        </head>
        <body>
            <div class="recibo-header">
                <h1>Banco BDN</h1>
                <h2>Recibo de ${tipo === 'cartao-digital' ? 'Pagamento com Cartão Digital' : 
                    tipo === 'saque' ? 'Saque' : 
                    tipo === 'transferencia' ? 'Transferência' : 
                    tipo === 'deposito' ? 'Depósito' : 
                    tipo === 'recarga' ? 'Recarga de Celular' : 
                    tipo === 'pix' ? 'PIX' : 
                    tipo === 'boleto' ? 'Pagamento de Boleto' : 
                    tipo === 'investimento' ? 'Investimento' : 
                    tipo === 'pagamento-conta' ? 'Pagamento de Conta' : 'Transação'}</h2>
            </div>
            
            ${tipo === 'cartao-digital' ? `
                <div class="recibo-line">
                    <span class="recibo-label">Cliente:</span>
                    <span class="recibo-value">${dados.cliente}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">CPF:</span>
                    <span class="recibo-value">${formatarCPF(dados.cpf)}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Empresa:</span>
                    <span class="recibo-value">${dados.empresa}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Descrição:</span>
                    <span class="recibo-value">${dados.descricao}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Cartão:</span>
                    <span class="recibo-value">${dados.cartao}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Valor:</span>
                    <span class="recibo-value" style="color: red; font-weight: bold;">${formatarMoeda(dados.valor)}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Limite utilizado:</span>
                    <span class="recibo-value">${formatarMoeda(dados.limiteUtilizado)} / ${formatarMoeda(dados.limiteTotal)}</span>
                </div>
            ` : tipo === 'transferencia' ? `
                <div class="recibo-line">
                    <span class="recibo-label">Cliente origem:</span>
                    <span class="recibo-value">${dados.cliente}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">CPF origem:</span>
                    <span class="recibo-value">${formatarCPF(dados.cpf)}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Cliente destino:</span>
                    <span class="recibo-value">${dados.destinatario}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">CPF destino:</span>
                    <span class="recibo-value">${dados.cpfDestinatario}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Valor transferido:</span>
                    <span class="recibo-value" style="color: red; font-weight: bold;">${formatarMoeda(dados.valor)}</span>
                </div>
            ` : tipo === 'recarga' ? `
                <div class="recibo-line">
                    <span class="recibo-label">Cliente:</span>
                    <span class="recibo-value">${dados.cliente}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">CPF:</span>
                    <span class="recibo-value">${formatarCPF(dados.cpf)}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Número:</span>
                    <span class="recibo-value">${dados.numero}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Operadora:</span>
                    <span class="recibo-value">${dados.operadora}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Valor:</span>
                    <span class="recibo-value" style="color: red; font-weight: bold;">${formatarMoeda(dados.valor)}</span>
                </div>
                ${dados.bonus > 0 ? `
                <div class="recibo-line">
                    <span class="recibo-label">Bônus:</span>
                    <span class="recibo-value" style="color: green;">+ ${formatarMoeda(dados.bonus)}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Total creditado:</span>
                    <span class="recibo-value" style="color: green; font-weight: bold;">${formatarMoeda(dados.valor + dados.bonus)}</span>
                </div>
                ` : ''}
            ` : `
                <div class="recibo-line">
                    <span class="recibo-label">Cliente:</span>
                    <span class="recibo-value">${dados.cliente}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">CPF:</span>
                    <span class="recibo-value">${formatarCPF(dados.cpf)}</span>
                </div>
                <div class="recibo-line">
                    <span class="recibo-label">Operação:</span>
                    <span class="recibo-value">${dados.operacao}</span>
                </div>
                ${dados.local ? `
                <div class="recibo-line">
                    <span class="recibo-label">Local:</span>
                    <span class="recibo-value">${dados.local}</span>
                </div>
                ` : ''}
                ${dados.origem ? `
                <div class="recibo-line">
                    <span class="recibo-label">Origem:</span>
                    <span class="recibo-value">${dados.origem}</span>
                </div>
                ` : ''}
                ${dados.tipo ? `
                <div class="recibo-line">
                    <span class="recibo-label">Tipo:</span>
                    <span class="recibo-value">${dados.tipo}</span>
                </div>
                ` : ''}
                ${dados.codigoBarras ? `
                <div class="recibo-line">
                    <span class="recibo-label">Código de barras:</span>
                    <span class="recibo-value">${dados.codigoBarras}</span>
                </div>
                ` : ''}
                ${dados.tipoChave ? `
                <div class="recibo-line">
                    <span class="recibo-label">Tipo de chave:</span>
                    <span class="recibo-value">${dados.tipoChave}</span>
                </div>
                ` : ''}
                ${dados.chave ? `
                <div class="recibo-line">
                    <span class="recibo-label">Chave PIX:</span>
                    <span class="recibo-value">${dados.chave}</span>
                </div>
                ` : ''}
                ${dados.codigo ? `
                <div class="recibo-line">
                    <span class="recibo-label">Código do boleto:</span>
                    <span class="recibo-value">${dados.codigo}</span>
                </div>
                ` : ''}
                ${dados.vencimento ? `
                <div class="recibo-line">
                    <span class="recibo-label">Vencimento:</span>
                    <span class="recibo-value">${dados.vencimento}</span>
                </div>
                ` : ''}
                <div class="recibo-line">
                    <span class="recibo-label">Valor:</span>
                    <span class="recibo-value" style="color: ${dados.valor > 0 ? 'green' : 'red'}; font-weight: bold;">${formatarMoeda(dados.valor)}</span>
                </div>
            `}
            
            <div class="recibo-divider"></div>
            
            <div class="recibo-line">
                <span class="recibo-label">Saldo ${dados.valor > 0 ? 'atual' : 'restante'}:</span>
                <span class="recibo-value" style="font-weight: bold;">${formatarMoeda(dados.saldo)}</span>
            </div>
            
            <div class="recibo-line">
                <span class="recibo-label">Data:</span>
                <span class="recibo-value">${dados.data} ${dados.hora || ''}</span>
            </div>
            
            <div class="recibo-footer">
                <p>Obrigado por utilizar o Banco BDN!</p>
                <p>Este é um comprovante eletrônico válido sem necessidade de assinatura</p>
                <p>ID da transação: ${Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
            </div>
            
            <div class="no-print" style="text-align: center; margin-top: 30px;">
                <button onclick="window.print()" style="padding: 10px 20px; background: #001F3F; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Imprimir Recibo
                </button>
                <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">
                    Fechar
                </button>
            </div>
            
            <script>
                window.onload = function() {
                    window.print();
                }
            </script>
        </body>
        </html>
    `;

    const janelaRecibo = window.open('', '_blank');
    janelaRecibo.document.write(conteudo);
    janelaRecibo.document.close();
}

// Inicializar a aplicação quando a página carregar
document.addEventListener('DOMContentLoaded', inicializar);