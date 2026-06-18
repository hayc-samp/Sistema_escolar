const STORAGE_KEY = "controlePresenca";

function carregarDados() {
    const dados = localStorage.getItem(STORAGE_KEY);

    return dados
        ? JSON.parse(dados)
        : {
              salas: [],
              alunos: [],
              presencas: []
          };
}

function salvarDados(dados) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(dados)
    );
}

function mostrarMensagem(texto, tipo) {
    document.getElementById("mensagem").innerHTML = `
        <div class="alert alert-${tipo}">
            ${texto}
        </div>
    `;

    setTimeout(() => {
        document.getElementById("mensagem").innerHTML = "";
    }, 3000);
}

function cadastrarSala() {
    const nomeSala =
        document.getElementById("nomeSala").value.trim();

    if (!nomeSala) {
        mostrarMensagem(
            "Informe o nome da sala.",
            "danger"
        );
        return;
    }

    const dados = carregarDados();

    const salaDuplicada = dados.salas.some(
        sala =>
            sala.nome.toLowerCase() ===
            nomeSala.toLowerCase()
    );

    if (salaDuplicada) {
        mostrarMensagem(
            "Já existe uma sala com esse nome.",
            "danger"
        );
        return;
    }

    dados.salas.push({
        id: Date.now(),
        nome: nomeSala
    });

    salvarDados(dados);

    document.getElementById("nomeSala").value = "";

    atualizarTela();

    mostrarMensagem(
        "Sala cadastrada com sucesso.",
        "success"
    );
}

function cadastrarAluno() {
    const nomeAluno =
        document.getElementById("nomeAluno").value.trim();

    const salaId =
        document.getElementById("salaAluno").value;

    if (!nomeAluno || !salaId) {
        mostrarMensagem(
            "Preencha todos os campos.",
            "danger"
        );
        return;
    }

    const dados = carregarDados();

    dados.alunos.push({
        id: Date.now(),
        nome: nomeAluno,
        salaId: Number(salaId)
    });

    salvarDados(dados);

    document.getElementById("nomeAluno").value = "";

    atualizarTela();

    mostrarMensagem(
        "Aluno cadastrado com sucesso.",
        "success"
    );
}

function registrarPresenca() {
    const alunoId = Number(
        document.getElementById(
            "alunoPresenca"
        ).value
    );

    const data =
        document.getElementById(
            "dataPresenca"
        ).value;

    const presente =
        document.getElementById(
            "statusPresenca"
        ).value === "true";

    if (!alunoId || !data) {
        mostrarMensagem(
            "Selecione aluno e data.",
            "danger"
        );
        return;
    }

    const dados = carregarDados();

    let registro = dados.presencas.find(
        presenca =>
            presenca.alunoId === alunoId &&
            presenca.data === data
    );

    const novaAlteracao = {
        presente,
        timestamp:
            new Date().toLocaleString()
    };

    if (registro) {
        registro.historico.push(
            novaAlteracao
        );
    } else {
        dados.presencas.push({
            alunoId,
            data,
            historico: [novaAlteracao]
        });
    }

    salvarDados(dados);

    atualizarTela();

    mostrarMensagem(
        "Presença registrada.",
        "success"
    );
}

function atualizarTela() {
    const dados = carregarDados();

    renderizarSalas(dados);
    renderizarAlunos(dados);
    renderizarHistorico(dados);
}

function renderizarSalas(dados) {
    const tabela =
        document.getElementById("listaSalas");

    tabela.innerHTML = "";

    dados.salas.forEach(sala => {
        tabela.innerHTML += `
            <tr>
                <td>${sala.id}</td>
                <td>${sala.nome}</td>
            </tr>
        `;
    });

    const selectSala =
        document.getElementById(
            "salaAluno"
        );

    selectSala.innerHTML =
        '<option value="">Selecione uma sala</option>';

    dados.salas.forEach(sala => {
        selectSala.innerHTML += `
            <option value="${sala.id}">
                ${sala.nome}
            </option>
        `;
    });
}

function renderizarAlunos(dados) {
    const tabela =
        document.getElementById(
            "listaAlunos"
        );

    tabela.innerHTML = "";

    dados.alunos.forEach(aluno => {
        const sala = dados.salas.find(
            item =>
                item.id === aluno.salaId
        );

        tabela.innerHTML += `
            <tr>
                <td>${aluno.nome}</td>
                <td>${sala?.nome || "-"}</td>
            </tr>
        `;
    });

    const selectAluno =
        document.getElementById(
            "alunoPresenca"
        );

    selectAluno.innerHTML =
        '<option value="">Selecione um aluno</option>';

    dados.alunos.forEach(aluno => {
        selectAluno.innerHTML += `
            <option value="${aluno.id}">
                ${aluno.nome}
            </option>
        `;
    });
}

function renderizarHistorico(dados) {
    const tabela =
        document.getElementById(
            "listaHistorico"
        );

    tabela.innerHTML = "";

    dados.presencas.forEach(
        presenca => {
            const aluno =
                dados.alunos.find(
                    item =>
                        item.id ===
                        presenca.alunoId
                );

            let historicoTexto = "";

            presenca.historico.forEach(
                item => {
                    historicoTexto += `
                    <div class="${
                        item.presente
                            ? "presente"
                            : "falta"
                    }">
                        ${
                            item.presente
                                ? "Presente"
                                : "Falta"
                        }
                        - ${item.timestamp}
                    </div>
                `;
                }
            );

            tabela.innerHTML += `
                <tr>
                    <td>${aluno?.nome}</td>
                    <td>${presenca.data}</td>
                    <td>${historicoTexto}</td>
                </tr>
            `;
        }
    );
}

function gerarRelatorio() {
    const dados = carregarDados();

    let html =
        "<h5>Relatório de Frequência</h5>";

    dados.alunos.forEach(aluno => {
        const registros =
            dados.presencas.filter(
                item =>
                    item.alunoId ===
                    aluno.id
            );

        const totalDias =
            registros.length;

        const presencas =
            registros.filter(
                registro =>
                    registro.historico[
                        registro.historico
                            .length - 1
                    ].presente
            ).length;

        const faltas =
            totalDias - presencas;

        const percentual =
            totalDias === 0
                ? 0
                : (
                      (presencas /
                          totalDias) *
                      100
                  ).toFixed(1);

        html += `
            <div class="border p-2 mb-2">
                <strong>${aluno.nome}</strong><br>
                Frequência: ${percentual}%<br>
                Faltas: ${faltas}
            </div>
        `;
    });

    document.getElementById(
        "relatorio"
    ).innerHTML = html;
}

atualizarTela();