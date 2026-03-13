// Cadastro em etapas: ao preencher cada pergunta a próxima aparece; perguntas anteriores permanecem visíveis.
// Ordem: 1.Nome viabilizador → 2.Data → 3.Número obra → 4.Localidade → 5.Tipo obra → 6.Dados projeto → (7.Necessidade alteração se não) → Acesso → Tipo equipes → Desligamento → ... → Latitude → Upload imagens → Enviar
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('viabilidade-form');

    function showStep(id) {
        const el = document.getElementById(id);
        if (el) el.style.display = 'block';
    }
    function hideStep(id) {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    }

    const firstBlockSteps = [
        'step-nome-viabilizador',
        'step-data-viabilidade',
        'step-numero-obra',
        'step-localidade',
        'step-tipo-obra',
        'step-dados-projeto-rede',
        'step-necessidade-alteracao',
        'step-acesso-local',
        'step-upload-acesso',
        'step-necessidade-acesso',
        'step-tipo-equipes-sugeridas',
    ];

    const secondBlockSteps = [
        'step-desligamento', 'step-trecho-desligamento', 'step-equipamento-referencia',
        'step-linha-viva', 'step-referencia-linha-viva', 'step-quantidade-lm', 'step-quantidade-lv',
        'step-localizacao', 'step-longitude', 'step-latitude', 'step-geolocation-btn', 'step-upload-geral', 'step-submit',
    ];

    const nomeViabilizador = document.getElementById('nome-viabilizador');
    const viabilizadorError = document.getElementById('viabilizador-error');
    const viabilizadoresPermitidos = ['Afonso Henrique', 'João Humberto', 'Emersom Samuel', 'José Mendes'];
    const dadosProjetoRede = document.getElementById('dados-projeto-rede');
    const acessoLocal = document.getElementById('acesso-local');
    const desligamentoNecessario = document.getElementById('desligamento-necessario');
    const atividadeLinhaViva = document.getElementById('atividade-linha-viva');
    const stepDesligamento = document.getElementById('step-desligamento');

    function hideAllFirstBlock() {
        firstBlockSteps.forEach(hideStep);
    }
    function hideAllSecondBlock() {
        secondBlockSteps.forEach(hideStep);
    }

    // 1º Nome viabilizador → 2º Data
    nomeViabilizador?.addEventListener('change', () => {
        if (viabilizadorError) viabilizadorError.style.display = 'none';
        if (nomeViabilizador.value && viabilizadoresPermitidos.includes(nomeViabilizador.value)) {
            showStep('step-data-viabilidade');
        }
    });

    // 2º Data → 3º Número obra
    document.getElementById('data-viabilidade')?.addEventListener('change', () => showStep('step-numero-obra'));

    // 3º Número obra → 4º Localidade
    document.getElementById('numero-obra')?.addEventListener('input', () => showStep('step-localidade'));
    document.getElementById('numero-obra')?.addEventListener('change', () => showStep('step-localidade'));

    // 4º Localidade → 5º Tipo obra
    document.getElementById('localidade')?.addEventListener('input', () => showStep('step-tipo-obra'));
    document.getElementById('localidade')?.addEventListener('change', () => showStep('step-tipo-obra'));

    // 5º Tipo obra → 6º Dados do projeto
    document.getElementById('tipo-obra')?.addEventListener('change', () => showStep('step-dados-projeto-rede'));

    // 6º Dados do projeto: Não → Necessidade de alteração (texto); Sim → Acesso local
    dadosProjetoRede?.addEventListener('change', () => {
        if (!dadosProjetoRede.value) return;
        if (dadosProjetoRede.value === 'nao') {
            showStep('step-necessidade-alteracao');
        } else {
            showStep('step-acesso-local');
        }
    });

    // Necessidade de alteração (texto) → Acesso local
    document.getElementById('necessidade-alteracao')?.addEventListener('input', () => showStep('step-acesso-local'));
    document.getElementById('necessidade-alteracao')?.addEventListener('change', () => showStep('step-acesso-local'));

    // Acesso local: Sim → upload acesso + tipo equipes (juntos); Não → necessidade acesso → tipo equipes
    acessoLocal?.addEventListener('change', () => {
        if (!acessoLocal.value) return;
        if (acessoLocal.value === 'sim') {
            showStep('step-upload-acesso');
            showStep('step-tipo-equipes-sugeridas');
        } else {
            showStep('step-necessidade-acesso');
        }
    });

    // Após selecionar necessidade (acesso Não) → Tipo de Equipes Sugeridas
    document.getElementById('necessidade-acesso')?.addEventListener('change', () => showStep('step-tipo-equipes-sugeridas'));

    // Tipo de Equipes Sugeridas (múltipla escolha) → Quantidade LM e LV logo em seguida
    function updateTipoEquipesNext() {
        const checked = form.querySelectorAll('.tipo-equipes-check:checked');
        if (checked.length > 0) {
            showStep('step-quantidade-lm');
            showStep('step-quantidade-lv');
        }
    }
    form.querySelectorAll('.tipo-equipes-check').forEach((cb) => {
        cb.addEventListener('change', updateTipoEquipesNext);
    });

    // Segundo bloco: revelar próximos steps conforme preenchimento (nunca esconder)
    function revealNextSecondBlock() {
        const qtdLm = document.getElementById('quantidade-lm')?.value;
        const qtdLv = document.getElementById('quantidade-lv')?.value;
        if (qtdLm !== '' && qtdLm !== undefined && qtdLv !== '' && qtdLv !== undefined) {
            showStep('step-desligamento');
        }
        if (!stepDesligamento || !desligamentoNecessario?.value) {
            if (document.getElementById('latitude')?.value?.trim()) {
                showStep('step-upload-geral');
                showStep('step-submit');
            }
            return;
        }

        if (desligamentoNecessario.value === 'sim') {
            showStep('step-trecho-desligamento');
            showStep('step-equipamento-referencia');
            const trecho = document.getElementById('trecho-desligamento')?.value?.trim();
            const equip = document.getElementById('equipamento-referencia')?.value?.trim();
            if (trecho && equip) {
                showStep('step-localizacao');
                showStep('step-geolocation-btn');
                if (!window._deviceLocationUsed) {
                    showStep('step-longitude');
                    showStep('step-latitude');
                }
            }
        } else {
            showStep('step-linha-viva');
            if (atividadeLinhaViva?.value === 'sim') {
                showStep('step-referencia-linha-viva');
                if (document.getElementById('referencia-linha-viva')?.value?.trim()) {
                    showStep('step-localizacao');
                    showStep('step-geolocation-btn');
                    if (!window._deviceLocationUsed) {
                        showStep('step-longitude');
                        showStep('step-latitude');
                    }
                }
            } else if (atividadeLinhaViva?.value === 'nao') {
                showStep('step-localizacao');
                showStep('step-geolocation-btn');
                if (!window._deviceLocationUsed) {
                    showStep('step-longitude');
                    showStep('step-latitude');
                }
            }
        }
        if (document.getElementById('latitude')?.value?.trim()) {
            showStep('step-upload-geral');
            showStep('step-submit');
        }
    }

    desligamentoNecessario?.addEventListener('change', () => setTimeout(revealNextSecondBlock, 50));
    atividadeLinhaViva?.addEventListener('change', () => setTimeout(revealNextSecondBlock, 50));
    ['trecho-desligamento', 'equipamento-referencia', 'referencia-linha-viva', 'quantidade-lm', 'quantidade-lv', 'localizacao', 'longitude', 'latitude'].forEach((id) => {
        document.getElementById(id)?.addEventListener('change', () => setTimeout(revealNextSecondBlock, 50));
        document.getElementById(id)?.addEventListener('input', () => setTimeout(revealNextSecondBlock, 50));
    });

    // Usar localização do dispositivo (Geolocation API)
    const btnUsarLocalizacao = document.getElementById('btn-usar-localizacao');
    const geolocationStatus = document.getElementById('geolocation-status');
    const inputLongitude = document.getElementById('longitude');
    const inputLatitude = document.getElementById('latitude');
    const inputLocalizacao = document.getElementById('localizacao');

    if (btnUsarLocalizacao && inputLongitude && inputLatitude) {
        btnUsarLocalizacao.addEventListener('click', () => {
            if (!navigator.geolocation) {
                if (geolocationStatus) geolocationStatus.textContent = 'Seu navegador não suporta geolocalização.';
                return;
            }
            if (geolocationStatus) geolocationStatus.textContent = 'Obtendo localização...';
            btnUsarLocalizacao.disabled = true;

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lon = position.coords.longitude;
                    const lat = position.coords.latitude;
                    inputLongitude.value = String(Math.round(lon * 1e6) / 1e6);
                    inputLatitude.value = String(Math.round(lat * 1e6) / 1e6);
                    window._deviceLocationUsed = true;
                    hideStep('step-longitude');
                    hideStep('step-latitude');
                    if (geolocationStatus) geolocationStatus.textContent = 'Latitude e longitude preenchidas com a localização do dispositivo.';
                    if (inputLocalizacao && !inputLocalizacao.value.trim()) {
                        inputLocalizacao.placeholder = 'Opcional: descreva o endereço (rua, bairro, cidade)';
                    }
                    setTimeout(revealNextSecondBlock, 50);
                    btnUsarLocalizacao.disabled = false;
                },
                (err) => {
                    if (geolocationStatus) {
                        if (err.code === 1) geolocationStatus.textContent = 'Permissão de localização negada. Você pode preencher manualmente.';
                        else if (err.code === 2) geolocationStatus.textContent = 'Localização indisponível no momento.';
                        else geolocationStatus.textContent = 'Não foi possível obter a localização. Tente novamente ou preencha manualmente.';
                    }
                    btnUsarLocalizacao.disabled = false;
                },
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
            );
        });
    }

    // Exibir lista de arquivos: só ícone pequeno + nome (sem exibir a imagem)
    function renderFileList(container, files) {
        container.innerHTML = '';
        for (let i = 0; i < files.length; i++) {
            const item = document.createElement('div');
            item.className = 'file-list-item';
            item.innerHTML = '<span class="file-icon" aria-hidden="true">🖼</span><span class="file-name"></span>';
            const nameEl = item.querySelector('.file-name');
            const fileName = files[i].name || '';
            nameEl.textContent = fileName;
            nameEl.setAttribute('title', fileName);
            container.appendChild(item);
        }
    }

    const uploadAcessoInput = document.getElementById('upload-imagens-acesso');
    const previewAcessoContainer = document.getElementById('preview-container-acesso');
    if (uploadAcessoInput && previewAcessoContainer) {
        uploadAcessoInput.addEventListener('change', () => {
            const files = uploadAcessoInput.files;
            if (files.length > 5) {
                alert('Escolha no máximo 5 imagens.');
                uploadAcessoInput.value = '';
                previewAcessoContainer.innerHTML = '';
                return;
            }
            renderFileList(previewAcessoContainer, Array.from(files));
        });
    }

    const uploadGeralInput = document.getElementById('upload-imagens-geral');
    const previewGeralContainer = document.getElementById('preview-container-geral');
    if (uploadGeralInput && previewGeralContainer) {
        uploadGeralInput.addEventListener('change', () => {
            const files = uploadGeralInput.files;
            if (files.length > 5) {
                alert('Escolha no máximo 5 imagens.');
                uploadGeralInput.value = '';
                previewGeralContainer.innerHTML = '';
                return;
            }
            renderFileList(previewGeralContainer, Array.from(files));
        });
    }

    // Envio do formulário
    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!nomeViabilizador?.value || !viabilizadoresPermitidos.includes(nomeViabilizador.value)) {
            if (viabilizadorError) viabilizadorError.style.display = 'block';
            return;
        }

        const formData = new FormData(form);
        formData.set('nome-viabilizador', nomeViabilizador.value);
        formData.set('data-realizacao', document.getElementById('data-viabilidade')?.value || '');
        formData.set('numero-obra', document.getElementById('numero-obra')?.value || '');
        formData.set('localidade', document.getElementById('localidade')?.value || '');
        formData.set('tipo-obra', document.getElementById('tipo-obra')?.value || '');
        formData.set('dados-projeto-rede', dadosProjetoRede?.value || '');
        formData.set('necessidade-alteracao', document.getElementById('necessidade-alteracao')?.value || '');
        formData.set('acesso-local', acessoLocal?.value || '');
        formData.set('necessidade-acesso', document.getElementById('necessidade-acesso')?.value || '');
        const tipoEquipesChecked = form.querySelectorAll('.tipo-equipes-check:checked');
        const tipoEquipesVal = Array.from(tipoEquipesChecked).map((cb) => cb.value).join(', ');
        formData.set('tipo-equipes-sugeridas', tipoEquipesVal);

        if (acessoLocal.value === 'sim' && uploadAcessoInput?.files?.length > 0) {
            for (let i = 0; i < uploadAcessoInput.files.length; i++) {
                formData.append('upload-imagens-acesso', uploadAcessoInput.files[i]);
            }
        }
        if (uploadGeralInput?.files?.length > 0) {
            for (let i = 0; i < uploadGeralInput.files.length; i++) {
                formData.append('upload-imagens-geral', uploadGeralInput.files[i]);
            }
        }

        formData.set('desligamento-necessario', desligamentoNecessario?.value || '');
        formData.set('trecho-desligamento', document.getElementById('trecho-desligamento')?.value || '');
        formData.set('equipamento-referencia', document.getElementById('equipamento-referencia')?.value || '');
        formData.set('atividade-linha-viva', atividadeLinhaViva?.value || '');
        formData.set('referencia-linha-viva', document.getElementById('referencia-linha-viva')?.value || '');
        formData.set('quantidade-lm', document.getElementById('quantidade-lm')?.value || '0');
        formData.set('quantidade-lv', document.getElementById('quantidade-lv')?.value || '0');
        formData.set('localizacao', document.getElementById('localizacao')?.value || '');
        formData.set('longitude', document.getElementById('longitude')?.value || '');
        formData.set('latitude', document.getElementById('latitude')?.value || '');

        try {
            const response = await fetch('/submit', { method: 'POST', body: formData });
            const data = await response.json().catch(() => ({}));
            if (response.ok) {
                alert('Viabilidade registrada com sucesso!');
                form.reset();
                hideAllFirstBlock();
                hideAllSecondBlock();
                showStep('step-nome-viabilizador');
            } else {
                const msg = data.detail ? data.error + '\n\nDetalhe: ' + data.detail : (data.error || 'Erro ao registrar viabilidade. Tente novamente.');
                alert(msg);
            }
        } catch (err) {
            console.error(err);
            alert('Erro na requisição. Tente novamente.');
        }
    });

    // Navegação Cadastro / Relatórios
    document.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');
            if (!sectionId) return;
            document.querySelectorAll('.section').forEach((s) => s.classList.remove('active'));
            document.querySelectorAll('.nav-link').forEach((l) => l.classList.remove('active'));
            const sec = document.getElementById(sectionId);
            if (sec) sec.classList.add('active');
            link.classList.add('active');
        });
    });
});
