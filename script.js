const STORAGE_KEY = "maximus_v21";

const padrao = {
    nome: "Jogador",
    inicial: "J",
    som: true,
    animacoes: true,
    brilho: true,
    tema: "escuro",
    cor: "#9147ff",
    blocos: [],
    jogosPersonalizados: [],
    atividades: [],
    foto: "",
    fundo: "padrao",
    musica: "",
    musicaNome: "",
    musicaPlataforma: ""
};

let configuracoes = carregarConfiguracoes();
let audioContext = null;

const fundos = {
    padrao: "",
    roxo: "linear-gradient(135deg, #25123f, #090912)",
    azul: "linear-gradient(135deg, #102d50, #080d19)",
    rosa: "linear-gradient(135deg, #4a1742, #100b19)",
    verde: "linear-gradient(135deg, #123b2b, #080f0c)",
    noite: "linear-gradient(135deg, #252525, #080808)"
};

const jogosOriginais = [
    {
        id: "roblox",
        nome: "Roblox",
        descricao: "Explore experiências e mundos criados pela comunidade.",
        endereco: "https://www.roblox.com/home",
        classe: "roblox",
        icone: "gamepad-2"
    },
    {
        id: "minecraft",
        nome: "Minecraft",
        descricao: "Construa, explore e descubra novos mundos.",
        endereco: "https://www.minecraft.net/",
        classe: "minecraft",
        icone: "pickaxe"
    },
    {
        id: "warzone",
        nome: "Warzone",
        descricao: "Seu espaço dedicado ao jogo.",
        endereco: "https://www.callofduty.com/warzone",
        classe: "warzone",
        icone: "crosshair"
    }
];

/* ARMAZENAMENTO */

function carregarConfiguracoes() {
    try {
        const salvas = JSON.parse(localStorage.getItem(STORAGE_KEY));

        return {
            ...padrao,
            ...(salvas || {}),
            blocos: Array.isArray(salvas?.blocos) ? salvas.blocos : [],
            jogosPersonalizados: Array.isArray(salvas?.jogosPersonalizados)
                ? salvas.jogosPersonalizados
                : [],
            atividades: Array.isArray(salvas?.atividades)
                ? salvas.atividades
                : []
        };
    } catch {
        return { ...padrao };
    }
}

function salvarConfiguracoes() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(configuracoes));
    } catch {
        notificar("Não foi possível salvar. O armazenamento pode estar cheio.", "aviso");
    }
}

function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function validarEndereco(valor) {
    try {
        const url = new URL(valor);
        return ["http:", "https:"].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

/* HISTÓRICO DE ATIVIDADES */

function registrarAtividade(texto, icone = "activity") {
    configuracoes.atividades.unshift({
        id: Date.now().toString(),
        texto,
        icone,
        data: new Date().toISOString()
    });

    configuracoes.atividades = configuracoes.atividades.slice(0, 8);
    salvarConfiguracoes();
}

function formatarTempo(data) {
    const dataAtividade = new Date(data);

    if (Number.isNaN(dataAtividade.getTime())) {
        return "Atividade registrada";
    }

    return dataAtividade.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function renderizarAtividades() {
    if (!configuracoes.atividades.length) {
        return `
            <div class="empty-activity">
                <i data-lucide="clock-3"></i>
                <p>Suas atividades aparecerão aqui conforme você utilizar o MAXIMUS.</p>
            </div>
        `;
    }

    return configuracoes.atividades.map(atividade => `
        <div class="activity-item">
            <div class="activity-icon">
                <i data-lucide="${escaparHTML(atividade.icone || "activity")}"></i>
            </div>

            <div class="activity-text">
                <strong>${escaparHTML(atividade.texto)}</strong>
                <small>${formatarTempo(atividade.data)}</small>
            </div>
        </div>
    `).join("");
}

/* SONS */

function tocarSom(tipo = "clique") {
    if (!configuracoes.som) return;

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        if (!audioContext) audioContext = new AudioContextClass();
        if (audioContext.state === "suspended") audioContext.resume();

        const frequencias = {
            clique: 520,
            pagina: 650,
            sucesso: 780,
            aviso: 390
        };

        const oscilador = audioContext.createOscillator();
        const volume = audioContext.createGain();

        oscilador.type = "sine";
        oscilador.frequency.value = frequencias[tipo] || 520;

        volume.gain.setValueAtTime(0.055, audioContext.currentTime);
        volume.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.13
        );

        oscilador.connect(volume);
        volume.connect(audioContext.destination);

        oscilador.start();
        oscilador.stop(audioContext.currentTime + 0.13);
    } catch (erro) {
        console.warn("Som indisponível:", erro);
    }
}

/* NOTIFICAÇÕES */

function notificar(texto, tipo = "sucesso") {
    const container = document.getElementById("toast-container");

    if (!container) {
        console.log(texto);
        return;
    }

    const aviso = document.createElement("div");
    aviso.className = "toast";
    aviso.textContent = texto;

    container.appendChild(aviso);
    tocarSom(tipo);

    setTimeout(() => aviso.remove(), 3000);
}

function mostrarNotificacoes() {
    notificar("Bem-vindo ao MAXIMUS 2.1!");
}

/* RELÓGIO */

function atualizarRelogio() {
    const elemento = document.getElementById("clock");

    if (elemento) {
        elemento.textContent = new Date().toLocaleTimeString("pt-BR");
    }
}

/* FUNDO */

function aplicarFundo() {
    const fundo = configuracoes.fundo;

    if (fundos[fundo] !== undefined) {
        document.body.style.setProperty(
            "--wallpaper",
            fundos[fundo] || "none"
        );
    } else if (
        typeof fundo === "string" &&
        (
            fundo.startsWith("data:image/") ||
            fundo.startsWith("https://") ||
            fundo.startsWith("http://")
        )
    ) {
        document.body.style.setProperty("--wallpaper", `url("${fundo}")`);
    } else {
        document.body.style.setProperty("--wallpaper", "none");
    }
}

function atualizarAvatar() {
    const avatar = document.getElementById("sidebar-avatar");
    if (!avatar) return;

    if (configuracoes.foto) {
        avatar.innerHTML = `
            <img src="${configuracoes.foto}" alt="Foto de perfil">
        `;
    } else {
        avatar.textContent = configuracoes.inicial;
    }
}

function atualizarPerfil() {
    const nome = document.getElementById("sidebar-name");

    if (nome) {
        nome.textContent = configuracoes.nome;
    }

    atualizarAvatar();
}

function aplicarConfiguracoes() {
    document.documentElement.style.setProperty(
        "--accent",
        configuracoes.cor
    );

    document.documentElement.style.setProperty(
        "--accent-light",
        configuracoes.cor
    );

    document.body.classList.toggle(
        "sem-animacoes",
        !configuracoes.animacoes
    );

    document.body.classList.toggle(
        "sem-brilho",
        !configuracoes.brilho
    );

    document.body.classList.toggle(
        "tema-claro",
        configuracoes.tema === "claro"
    );

    aplicarFundo();
    atualizarPerfil();

    const botaoSom = document.getElementById("sound-button");

    if (botaoSom) {
        botaoSom.innerHTML = configuracoes.som
            ? '<i data-lucide="volume-2"></i>'
            : '<i data-lucide="volume-x"></i>';
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

/* IMAGENS */

function prepararImagem(arquivo) {
    return new Promise((resolve, reject) => {
        if (!arquivo || !arquivo.type.startsWith("image/")) {
            reject(new Error("Escolha um arquivo de imagem."));
            return;
        }

        if (arquivo.size > 2 * 1024 * 1024) {
            reject(new Error("A imagem deve ter no máximo 2 MB."));
            return;
        }

        const leitor = new FileReader();

        leitor.onload = () => {
            const imagem = new Image();

            imagem.onload = () => {
                const limite = 1000;

                const proporcao = Math.min(
                    1,
                    limite / Math.max(imagem.width, imagem.height)
                );

                const canvas = document.createElement("canvas");

                canvas.width = Math.round(imagem.width * proporcao);
                canvas.height = Math.round(imagem.height * proporcao);

                const contexto = canvas.getContext("2d");

                contexto.drawImage(
                    imagem,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                resolve(canvas.toDataURL("image/jpeg", 0.78));
            };

            imagem.onerror = () => {
                reject(new Error("Não foi possível abrir essa imagem."));
            };

            imagem.src = leitor.result;
        };

        leitor.onerror = () => {
            reject(new Error("Erro ao ler a imagem."));
        };

        leitor.readAsDataURL(arquivo);
    });
}

/* FOTO DE PERFIL */

function escolherFotoPerfil(evento) {
    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    prepararImagem(arquivo)
        .then(imagem => {
            configuracoes.foto = imagem;

            salvarConfiguracoes();
            aplicarConfiguracoes();

            registrarAtividade("Foto de perfil atualizada", "user-round");

            mudarPagina("perfil");
            notificar("Foto de perfil atualizada!");
        })
        .catch(erro => {
            notificar(erro.message, "aviso");
        });

    evento.target.value = "";
}

function removerFotoPerfil() {
    configuracoes.foto = "";

    salvarConfiguracoes();
    aplicarConfiguracoes();

    registrarAtividade("Foto de perfil removida", "user-round");

    mudarPagina("perfil");
    notificar("Foto removida!");
}

/* BLOCOS */

function renderizarBlocos() {
    if (!configuracoes.blocos.length) {
        return `
            <p class="help-text">
                Você ainda não criou blocos personalizados.
            </p>
        `;
    }

    return configuracoes.blocos.map(bloco => `
        <div class="custom-block">
            <h3>${escaparHTML(bloco.titulo)}</h3>
            <p>${escaparHTML(bloco.texto)}</p>

            <button class="delete-button"
                onclick="excluirBloco('${escaparHTML(bloco.id)}')">
                Excluir bloco
            </button>
        </div>
    `).join("");
}

function adicionarBloco(evento) {
    evento.preventDefault();

    const titulo = document.getElementById("bloco-titulo").value.trim();
    const texto = document.getElementById("bloco-texto").value.trim();

    if (!titulo || !texto) {
        notificar("Preencha os dois campos.", "aviso");
        return;
    }

    configuracoes.blocos.push({
        id: Date.now().toString(),
        titulo,
        texto
    });

    salvarConfiguracoes();

    registrarAtividade(`Bloco "${titulo}" criado`, "layout-grid");

    notificar("Bloco criado!");
    mudarPagina("inicio");
}

function excluirBloco(id) {
    configuracoes.blocos = configuracoes.blocos.filter(
        bloco => bloco.id !== id
    );

    salvarConfiguracoes();

    registrarAtividade("Um bloco personalizado foi excluído", "trash-2");

    notificar("Bloco excluído.");
    mudarPagina("inicio");
}

/* APARÊNCIA */

function selecionarFundo(nome) {
    configuracoes.fundo = nome;

    salvarConfiguracoes();
    aplicarFundo();

    registrarAtividade("Plano de fundo alterado", "image");

    mudarPagina("aparencia");
    notificar("Plano de fundo atualizado!");
}

function escolherFundo(evento) {
    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    prepararImagem(arquivo)
        .then(imagem => {
            configuracoes.fundo = imagem;

            salvarConfiguracoes();
            aplicarFundo();

            registrarAtividade("Imagem de fundo personalizada", "image");

            mudarPagina("aparencia");
            notificar("Plano de fundo atualizado!");
        })
        .catch(erro => {
            notificar(erro.message, "aviso");
        });

    evento.target.value = "";
}

function usarFundoURL(evento) {
    evento.preventDefault();

    const url = document.getElementById("fundo-url").value.trim();
    const endereco = validarEndereco(url);

    if (!endereco) {
        notificar("Digite um endereço de imagem válido.", "aviso");
        return;
    }

    configuracoes.fundo = endereco;

    salvarConfiguracoes();
    aplicarFundo();

    registrarAtividade("Plano de fundo alterado por URL", "image");

    mudarPagina("aparencia");
    notificar("Fundo atualizado!");
}

function removerFundo() {
    configuracoes.fundo = "padrao";

    salvarConfiguracoes();
    aplicarFundo();

    registrarAtividade("Plano de fundo original restaurado", "image");

    mudarPagina("aparencia");
    notificar("Fundo original restaurado.");
}

/* SISTEMA DE MÚSICA */

function criarPlayerMusica(valor) {
    const entrada = valor.trim();

    if (!entrada) {
        throw new Error("Digite um link ou ID.");
    }

    if (entrada.startsWith("yt:")) {
        const id = entrada.slice(3).trim();

        if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
            return {
                plataforma: "YouTube",
                nome: "Música do YouTube",
                endereco: `https://www.youtube.com/embed/${id}?playsinline=1`
            };
        }

        if (/^[a-zA-Z0-9_-]+$/.test(id)) {
            return {
                plataforma: "YouTube",
                nome: "Playlist do YouTube",
                endereco: `https://www.youtube.com/embed/videoseries?list=${id}`
            };
        }

        throw new Error("ID do YouTube inválido.");
    }

    if (entrada.startsWith("sp:")) {
        const id = entrada.slice(3).trim();

        if (!/^[a-zA-Z0-9]{22}$/.test(id)) {
            throw new Error("ID do Spotify inválido.");
        }

        return {
            plataforma: "Spotify",
            nome: "Música do Spotify",
            endereco: `https://open.spotify.com/embed/track/${id}`
        };
    }

    if (entrada.startsWith("dz:")) {
        const id = entrada.slice(3).trim();

        if (!/^\d+$/.test(id)) {
            throw new Error("ID do Deezer inválido.");
        }

        return {
            plataforma: "Deezer",
            nome: "Faixa do Deezer",
            endereco: `https://widget.deezer.com/widget/dark/track/${id}`
        };
    }

    let url;

    try {
        url = new URL(entrada);
    } catch {
        throw new Error("Link inválido. Use o endereço completo.");
    }

    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Endereço não permitido.");
    }

    const dominio = url.hostname.replace(/^www\./, "").toLowerCase();

    if (
        ["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"]
            .includes(dominio)
    ) {
        const playlist = url.searchParams.get("list");
        let id = null;

        if (dominio === "youtu.be") {
            id = url.pathname.split("/").filter(Boolean)[0];
        } else {
            id = url.searchParams.get("v");

            if (!id) {
                const partes = url.pathname.split("/").filter(Boolean);

                if (["embed", "shorts", "live"].includes(partes[0])) {
                    id = partes[1];
                }
            }
        }

        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
            return {
                plataforma: "YouTube",
                nome: "Música do YouTube",
                endereco: `https://www.youtube.com/embed/${id}?playsinline=1`
            };
        }

        if (playlist && /^[a-zA-Z0-9_-]+$/.test(playlist)) {
            return {
                plataforma: "YouTube",
                nome: "Playlist do YouTube",
                endereco: `https://www.youtube.com/embed/videoseries?list=${playlist}`
            };
        }

        throw new Error("Não consegui identificar o vídeo do YouTube.");
    }

    if (dominio === "open.spotify.com" || dominio === "spotify.com") {
        const partes = url.pathname.split("/").filter(Boolean);

        if (partes[0] && /^intl-[a-z]{2}$/i.test(partes[0])) {
            partes.shift();
        }

        if (partes[0] === "embed") {
            partes.shift();
        }

        const tipo = partes[0];
        const id = partes[1];

        const tipos = [
            "track",
            "playlist",
            "album",
            "artist",
            "episode",
            "show"
        ];

        if (!tipos.includes(tipo) || !/^[a-zA-Z0-9]{22}$/.test(id || "")) {
            throw new Error("Link ou ID do Spotify inválido.");
        }

        return {
            plataforma: "Spotify",
            nome: tipo === "track"
                ? "Música do Spotify"
                : `Conteúdo do Spotify (${tipo})`,
            endereco: `https://open.spotify.com/embed/${tipo}/${id}`
        };
    }

    if (dominio === "soundcloud.com" || dominio === "m.soundcloud.com") {
        return {
            plataforma: "SoundCloud",
            nome: "Conteúdo do SoundCloud",
            endereco: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.href)}&auto_play=true&visual=false&show_artwork=true&color=%239147ff`
        };
    }

    if (dominio === "deezer.com" || dominio === "dzr.page.link") {
        const partes = url.pathname.split("/").filter(Boolean);
        const tipos = ["track", "album", "playlist", "episode"];

        const indice = partes.findIndex(
            parte => tipos.includes(parte)
        );

        if (indice >= 0 && /^\d+$/.test(partes[indice + 1] || "")) {
            const tipo = partes[indice];
            const id = partes[indice + 1];

            return {
                plataforma: "Deezer",
                nome: `Conteúdo do Deezer (${tipo})`,
                endereco: `https://widget.deezer.com/widget/dark/${tipo}/${id}`
            };
        }

        throw new Error("Não consegui identificar o conteúdo do Deezer.");
    }

    if (dominio === "music.apple.com") {
        return {
            plataforma: "Apple Music",
            nome: "Conteúdo do Apple Music",
            endereco: url.href.replace(
                "https://music.apple.com/",
                "https://embed.music.apple.com/"
            )
        };
    }

    if (dominio === "tidal.com" || dominio === "listen.tidal.com") {
        return {
            plataforma: "Tidal",
            nome: "Conteúdo do Tidal",
            endereco: url.href
        };
    }

    throw new Error("Plataforma não reconhecida ou sem player compatível.");
}

/* PLAYER FIXO */

function criarPlayerFixo() {
    if (document.getElementById("maximus-music-bar")) return;

    const barra = document.createElement("div");
    barra.id = "maximus-music-bar";

    barra.style.cssText = `
        position:fixed;
        left:16px;
        right:16px;
        bottom:12px;
        z-index:99999;
        background:#111118;
        border:1px solid #9147ff;
        border-radius:14px;
        padding:10px;
        display:flex;
        align-items:center;
        gap:12px;
        box-shadow:0 0 22px #9147ff35;
        color:white;
        font-family:Arial,sans-serif;
    `;

    barra.innerHTML = `
        <div style="min-width:110px;max-width:150px">
            <strong style="display:block;color:#b98aff;font-size:12px">
                MAXIMUS MUSIC
            </strong>

            <span id="maximus-music-name"
                style="font-size:11px;color:#ccc">
                Nenhuma música
            </span>
        </div>

        <div id="maximus-music-player" style="flex:1;min-width:0">
            <span style="font-size:12px;color:#aaa">
                Adicione uma música no menu MAXIMUS Music.
            </span>
        </div>

        <button id="maximus-music-stop" type="button"
            style="background:#9147ff;color:white;border:0;border-radius:8px;padding:10px;cursor:pointer">
            Parar
        </button>
    `;

    document.body.appendChild(barra);

    document.getElementById("maximus-music-stop")
        .addEventListener("click", removerMusica);

    document.body.style.paddingBottom = "190px";
}

function mostrarMusicaFixa() {
    criarPlayerFixo();

    const area = document.getElementById("maximus-music-player");
    const nome = document.getElementById("maximus-music-name");

    if (!area || !nome) return;

    if (!configuracoes.musica) {
        nome.textContent = "Nenhuma música";

        area.innerHTML = `
            <span style="font-size:12px;color:#aaa">
                Adicione uma música no menu MAXIMUS Music.
            </span>
        `;

        return;
    }

    nome.textContent = configuracoes.musicaNome || "Tocando";

    let altura = "152px";

    if (configuracoes.musicaPlataforma === "YouTube") {
        altura = "152px";
    }

    if (configuracoes.musicaPlataforma === "Spotify") {
        altura = "152px";
    }

    area.innerHTML = `
        <iframe
            src="${escaparHTML(configuracoes.musica)}"
            title="MAXIMUS Music Player"
            referrerpolicy="strict-origin-when-cross-origin"
            style="width:100%;height:${altura};border:0;border-radius:8px;background:#181820"
            allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
            allowfullscreen>
        </iframe>
    `;
}

function salvarMusica(evento) {
    evento.preventDefault();

    const entrada = document.getElementById("musica-link").value.trim();

    try {
        const player = criarPlayerMusica(entrada);

        configuracoes.musica = player.endereco;
        configuracoes.musicaNome = player.nome;
        configuracoes.musicaPlataforma = player.plataforma;

        salvarConfiguracoes();
        mostrarMusicaFixa();

        registrarAtividade(
            `${player.plataforma} adicionado ao player`,
            "music"
        );

        notificar(`${player.plataforma} adicionado!`);
        mudarPagina("musica");
    } catch (erro) {
        notificar(erro.message, "aviso");
    }
}

function removerMusica() {
    configuracoes.musica = "";
    configuracoes.musicaNome = "";
    configuracoes.musicaPlataforma = "";

    salvarConfiguracoes();
    mostrarMusicaFixa();

    registrarAtividade("Música removida do player", "music");

    notificar("Música parada.");
    mudarPagina("musica");
}

/* PERFIL */

function salvarPerfil(evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome-jogador").value.trim();

    if (!nome) {
        notificar("Digite um nome válido.", "aviso");
        return;
    }

    configuracoes.nome = nome;
    configuracoes.inicial = nome.charAt(0).toUpperCase();

    salvarConfiguracoes();
    aplicarConfiguracoes();

    registrarAtividade("Nome do perfil atualizado", "user-round");

    notificar("Perfil atualizado!");
    mudarPagina("perfil");
}

/* CONFIGURAÇÕES */

function configurarControles() {
    const som = document.getElementById("som");
    const animacoes = document.getElementById("animacoes");
    const brilho = document.getElementById("brilho");
    const tema = document.getElementById("tema");
    const cor = document.getElementById("cor");

    if (som) {
        som.addEventListener("change", evento => {
            configuracoes.som = evento.target.checked;

            salvarConfiguracoes();
            aplicarConfiguracoes();

            if (configuracoes.som) {
                tocarSom("sucesso");
            }
        });
    }

    if (animacoes) {
        animacoes.addEventListener("change", evento => {
            configuracoes.animacoes = evento.target.checked;

            salvarConfiguracoes();
            aplicarConfiguracoes();

            notificar("Animações atualizadas!");
        });
    }

    if (brilho) {
        brilho.addEventListener("change", evento => {
            configuracoes.brilho = evento.target.checked;

            salvarConfiguracoes();
            aplicarConfiguracoes();

            notificar("Brilho atualizado!");
        });
    }

    if (tema) {
        tema.addEventListener("change", evento => {
            configuracoes.tema = evento.target.checked ? "claro" : "escuro";

            salvarConfiguracoes();
            aplicarConfiguracoes();

            notificar("Tema atualizado!");
        });
    }

    if (cor) {
        cor.addEventListener("change", evento => {
            configuracoes.cor = evento.target.value;

            salvarConfiguracoes();
            aplicarConfiguracoes();

            notificar("Cor atualizada!");
        });
    }
}

/* BIBLIOTECA DE JOGOS */

function abrirJogo(nome) {
    const jogo = jogosOriginais.find(item => item.id === nome);

    if (!jogo) {
        notificar("Jogo não encontrado.", "aviso");
        return;
    }

    window.open(jogo.endereco, "_blank", "noopener,noreferrer");

    registrarAtividade(`Você abriu ${jogo.nome}`, "gamepad-2");

    notificar("Abrindo página oficial do jogo!");
}

function abrirJogoPersonalizado(id) {
    const jogo = configuracoes.jogosPersonalizados.find(
        item => item.id === id
    );

    if (!jogo) {
        notificar("Jogo não encontrado.", "aviso");
        return;
    }

    const endereco = validarEndereco(jogo.endereco);

    if (!endereco) {
        notificar("O endereço deste jogo não é válido.", "aviso");
        return;
    }

    window.open(endereco, "_blank", "noopener,noreferrer");

    registrarAtividade(`Você abriu ${jogo.nome}`, "gamepad-2");

    notificar(`Abrindo ${jogo.nome}!`);
}

function adicionarJogo(evento) {
    evento.preventDefault();

    const nome = document.getElementById("jogo-nome").value.trim();
    const descricao = document.getElementById("jogo-descricao").value.trim();
    const enderecoDigitado = document.getElementById("jogo-link").value.trim();
    const imagemDigitada = document.getElementById("jogo-imagem").value.trim();

    const endereco = validarEndereco(enderecoDigitado);

    if (!nome || !descricao || !endereco) {
        notificar("Preencha os campos e informe um link válido.", "aviso");
        return;
    }

    let imagem = "";

    if (imagemDigitada) {
        imagem = validarEndereco(imagemDigitada);

        if (!imagem) {
            notificar("O endereço da capa não é válido.", "aviso");
            return;
        }
    }

    configuracoes.jogosPersonalizados.push({
        id: Date.now().toString(),
        nome,
        descricao,
        endereco,
        imagem
    });

    salvarConfiguracoes();

    registrarAtividade(`Jogo "${nome}" adicionado`, "gamepad-2");

    notificar("Jogo adicionado à biblioteca!");
    mudarPagina("jogos");
}

function excluirJogo(id) {
    configuracoes.jogosPersonalizados =
        configuracoes.jogosPersonalizados.filter(
            jogo => jogo.id !== id
        );

    salvarConfiguracoes();

    registrarAtividade("Um jogo foi removido da biblioteca", "trash-2");

    notificar("Jogo removido da biblioteca.");
    mudarPagina("jogos");
}

function renderizarJogos() {
    const originais = jogosOriginais.map(jogo => `
        <article class="game-card">
            <div class="game-art ${jogo.classe}">
                <i data-lucide="${jogo.icone}"></i>
            </div>

            <div class="game-info">
                <h3>${escaparHTML(jogo.nome)}</h3>
                <p>${escaparHTML(jogo.descricao)}</p>

                <button class="action-button"
                    onclick="abrirJogo('${jogo.id}')">
                    Abrir ${escaparHTML(jogo.nome)}
                </button>
            </div>
        </article>
    `).join("");

    const personalizados = configuracoes.jogosPersonalizados.map(jogo => `
        <article class="game-card">
            <div class="game-art" style="
                background: ${jogo.imagem
                    ? `linear-gradient(#0003,#0005), url('${escaparHTML(jogo.imagem)}') center/cover`
                    : "linear-gradient(135deg, #302047, #9147ff)"};
            ">
                ${jogo.imagem ? "" : '<i data-lucide="gamepad-2"></i>'}
            </div>

            <div class="game-info">
                <h3>${escaparHTML(jogo.nome)}</h3>
                <p>${escaparHTML(jogo.descricao)}</p>

                <button class="action-button"
                    onclick="abrirJogoPersonalizado('${escaparHTML(jogo.id)}')">
                    Abrir jogo
                </button>

                <button class="delete-button"
                    style="width:100%;margin-top:9px"
                    onclick="excluirJogo('${escaparHTML(jogo.id)}')">
                    Remover jogo
                </button>
            </div>
        </article>
    `).join("");

    return originais + personalizados;
}

/* NOVO DASHBOARD */

function renderizarInicio() {
    const totalJogos =
        jogosOriginais.length + configuracoes.jogosPersonalizados.length;

    const totalBlocos = configuracoes.blocos.length;

    const statusMusica = configuracoes.musica
        ? configuracoes.musicaPlataforma || "Ativo"
        : "Desativado";

    return `
        <section class="dashboard-welcome">
            <div class="welcome-content">
                <span class="banner-label">MAXIMUS COMMUNITY · 2.1</span>

                <h1>
                    QUEM NÃO XITA,<br>
                    <span>NÃO BRILHA.</span>
                </h1>

                <p>
                    Bem-vindo de volta, ${escaparHTML(configuracoes.nome)}.
                    Seu espaço gamer começa aqui.
                </p>

                <button class="welcome-button"
                    onclick="mudarPagina('jogos')">
                    <i data-lucide="gamepad-2"></i>
                    Explorar biblioteca
                </button>
            </div>

            <div class="welcome-symbol">
                <i data-lucide="zap"></i>
            </div>
        </section>

        <div class="section-heading">
            <h2>Visão geral</h2>
            <p>RESUMO DO SEU PAINEL</p>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-top">
                    Jogos na biblioteca
                    <span class="stat-icon">
                        <i data-lucide="gamepad-2"></i>
                    </span>
                </div>
                <h3>${totalJogos}</h3>
                <p>Seus jogos disponíveis</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Blocos personalizados
                    <span class="stat-icon">
                        <i data-lucide="layout-grid"></i>
                    </span>
                </div>
                <h3>${totalBlocos}</h3>
                <p>Blocos criados por você</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Sistema
                    <span class="stat-icon">
                        <i data-lucide="activity"></i>
                    </span>
                </div>
                <h3>Online</h3>
                <p>Painel funcionando</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    MAXIMUS Music
                    <span class="stat-icon">
                        <i data-lucide="music-2"></i>
                    </span>
                </div>
                <h3 style="font-size:19px">${escaparHTML(statusMusica)}</h3>
                <p>${configuracoes.musica ? "Player configurado" : "Nenhuma música adicionada"}</p>
            </div>
        </div>

        <div class="section-heading">
            <h2>Acesso rápido</h2>
            <p>SEUS ATALHOS</p>
        </div>

        <div class="quick-grid">
            <button class="quick-card" onclick="mudarPagina('jogos')">
                <span class="quick-icon">
                    <i data-lucide="gamepad-2"></i>
                </span>
                <span class="quick-text">
                    <strong>Biblioteca</strong>
                    <small>Ver seus jogos</small>
                </span>
            </button>

            <button class="quick-card" onclick="mudarPagina('perfil')">
                <span class="quick-icon">
                    <i data-lucide="user-round"></i>
                </span>
                <span class="quick-text">
                    <strong>Meu perfil</strong>
                    <small>Editar sua conta</small>
                </span>
            </button>

            <button class="quick-card" onclick="mudarPagina('musica')">
                <span class="quick-icon">
                    <i data-lucide="music-2"></i>
                </span>
                <span class="quick-text">
                    <strong>MAXIMUS Music</strong>
                    <small>Abrir player</small>
                </span>
            </button>

            <button class="quick-card" onclick="mudarPagina('config')">
                <span class="quick-icon">
                    <i data-lucide="settings"></i>
                </span>
                <span class="quick-text">
                    <strong>Configurações</strong>
                    <small>Personalizar painel</small>
                </span>
            </button>
        </div>

        <div class="section-heading">
            <h2>MAXIMUS Music</h2>
            <p>SEU PLAYER</p>
        </div>

        <div class="music-shortcut">
            <div class="music-shortcut-info">
                <span class="music-shortcut-icon">
                    <i data-lucide="audio-lines"></i>
                </span>

                <div>
                    <strong>
                        ${escaparHTML(configuracoes.musicaNome || "Sua música começa aqui")}
                    </strong>

                    <small>
                        ${configuracoes.musica
                            ? `Conectado ao ${escaparHTML(configuracoes.musicaPlataforma)}`
                            : "Adicione uma música ou playlist ao seu painel."}
                    </small>
                </div>
            </div>

            <button class="music-open" onclick="mudarPagina('musica')">
                ${configuracoes.musica ? "Gerenciar player" : "Adicionar música"}
            </button>
        </div>

        <div class="section-heading">
            <h2>Atividade recente</h2>
            <p>ÚLTIMAS AÇÕES</p>
        </div>

        <div class="activity-card">
            ${renderizarAtividades()}
        </div>

        <div class="section-heading">
            <h2>Meus blocos</h2>
            <p>${totalBlocos} personalizados</p>
        </div>

        <div class="cards">
            ${renderizarBlocos()}
        </div>

        <div class="section-heading">
            <h2>Criar novo bloco</h2>
            <p>PERSONALIZE SEU ESPAÇO</p>
        </div>

        <form class="form-card" id="bloco-form">
            <label for="bloco-titulo">Nome do bloco</label>

            <input id="bloco-titulo"
                maxlength="35"
                placeholder="Ex.: Meu espaço"
                required>

            <label for="bloco-texto">Descrição</label>

            <input id="bloco-texto"
                maxlength="100"
                placeholder="Escreva uma descrição..."
                required>

            <button class="action-button" type="submit">
                Criar bloco
            </button>
        </form>
    `;
}

/* NAVEGAÇÃO ENTRE PÁGINAS */

function mudarPagina(pagina) {
    const conteudo = document.getElementById("conteudo");
    const titulo = document.getElementById("titulo-pagina");

    if (!conteudo || !titulo) return;

    const nomes = {
        inicio: "Início",
        jogos: "Jogos",
        perfil: "Meu perfil",
        config: "Configurações",
        aparencia: "Aparência",
        musica: "MAXIMUS Music"
    };

    titulo.textContent = nomes[pagina] || "Início";

    document.querySelectorAll(".menu-button").forEach(botao => {
        botao.classList.toggle(
            "ativo",
            botao.dataset.page === pagina
        );
    });

    tocarSom("pagina");

    if (pagina === "inicio") {
        conteudo.innerHTML = renderizarInicio();

        document.getElementById("bloco-form")
            .addEventListener("submit", adicionarBloco);
    }

    else if (pagina === "jogos") {
        const totalJogos =
            jogosOriginais.length + configuracoes.jogosPersonalizados.length;

        conteudo.innerHTML = `
            <div class="section-heading">
                <h2>Biblioteca de jogos</h2>
                <p>${totalJogos} jogos</p>
            </div>

            <div class="games-grid">
                ${renderizarJogos()}
            </div>

            <div class="section-heading">
                <h2>Adicionar novo jogo</h2>
                <p>Personalize sua biblioteca</p>
            </div>

            <form class="form-card" id="jogo-form">
                <h3>Novo jogo</h3>

                <label for="jogo-nome">Nome do jogo</label>

                <input id="jogo-nome"
                    maxlength="35"
                    placeholder="Ex.: GTA V"
                    required>

                <label for="jogo-descricao">Descrição</label>

                <input id="jogo-descricao"
                    maxlength="100"
                    placeholder="Escreva uma descrição..."
                    required>

                <label for="jogo-link">Link para abrir o jogo</label>

                <input id="jogo-link"
                    type="url"
                    placeholder="https://exemplo.com"
                    required>

                <label for="jogo-imagem">Link da capa (opcional)</label>

                <input id="jogo-imagem"
                    type="url"
                    placeholder="https://exemplo.com/capa.jpg">

                <p class="help-text">
                    Você pode adicionar uma capa usando o endereço de uma imagem online.
                </p>

                <button class="action-button" type="submit">
                    <i data-lucide="plus"></i>
                    Adicionar à biblioteca
                </button>
            </form>
        `;

        document.getElementById("jogo-form")
            .addEventListener("submit", adicionarJogo);
    }

    else if (pagina === "perfil") {
        conteudo.innerHTML = `
            <div class="section-heading">
                <h2>Meu perfil</h2>
                <p>Personalize sua conta</p>
            </div>

            <div class="profile-card">
                <div class="profile-avatar" id="profile-avatar">
                    ${configuracoes.foto
                        ? `<img src="${configuracoes.foto}" alt="Foto de perfil">`
                        : escaparHTML(configuracoes.inicial)}
                </div>

                <div>
                    <h2>${escaparHTML(configuracoes.nome)}</h2>
                    <p>Jogador MAXIMUS · Online</p>
                </div>
            </div>

            <form class="form-card" id="perfil-form">
                <h3>Editar perfil</h3>

                <label for="nome-jogador">Seu nome</label>

                <input id="nome-jogador"
                    maxlength="22"
                    value="${escaparHTML(configuracoes.nome)}"
                    required>

                <button class="action-button" type="submit">
                    Salvar nome
                </button>
            </form>

            <div class="form-card">
                <h3>Minha foto de perfil</h3>

                <p class="help-text">
                    Envie uma imagem JPG, PNG ou WEBP de até 2 MB.
                </p>

                <label class="upload-button" for="foto-upload">
                    Escolher foto do computador
                </label>

                <input class="file-input"
                    id="foto-upload"
                    type="file"
                    accept="image/*">

                <button class="delete-button"
                    id="remover-foto"
                    type="button">
                    Remover foto
                </button>
            </div>
        `;

        document.getElementById("perfil-form")
            .addEventListener("submit", salvarPerfil);

        document.getElementById("foto-upload")
            .addEventListener("change", escolherFotoPerfil);

        document.getElementById("remover-foto")
            .addEventListener("click", removerFotoPerfil);
    }

    else if (pagina === "aparencia") {
        const opcoes = [
            ["padrao", "Original"],
            ["roxo", "Roxo"],
            ["azul", "Azul"],
            ["rosa", "Rosa"],
            ["verde", "Verde"],
            ["noite", "Noite"]
        ];

        conteudo.innerHTML = `
            <div class="section-heading">
                <h2>Editor de aparência</h2>
                <p>Personalize seu MAXIMUS</p>
            </div>

            <div class="form-card">
                <h3>Planos de fundo prontos</h3>

                <div class="wallpaper-grid">
                    ${opcoes.map(([id, nome]) => `
                        <div class="wallpaper-option
                            ${configuracoes.fundo === id ? "selecionado" : ""}"
                            style="background:${fundos[id] || "#15151e"}"
                            onclick="selecionarFundo('${id}')">

                            <span>${nome}</span>
                        </div>
                    `).join("")}
                </div>
            </div>

            <div class="form-card">
                <h3>Usar imagem do computador</h3>

                <p class="help-text">
                    Envie uma imagem de até 2 MB.
                </p>

                <label class="upload-button" for="fundo-upload">
                    Escolher imagem
                </label>

                <input class="file-input"
                    id="fundo-upload"
                    type="file"
                    accept="image/*">
            </div>

            <form class="form-card" id="fundo-url-form">
                <h3>Usar imagem por URL</h3>

                <label for="fundo-url">Endereço da imagem</label>

                <input id="fundo-url"
                    type="url"
                    placeholder="https://exemplo.com/imagem.jpg">

                <button class="action-button" type="submit">
                    Aplicar imagem
                </button>
            </form>

            <div class="form-card">
                <h3>Restaurar aparência</h3>

                <button class="delete-button"
                    id="reset-fundo"
                    type="button">
                    Restaurar fundo original
                </button>
            </div>
        `;

        document.getElementById("fundo-upload")
            .addEventListener("change", escolherFundo);

        document.getElementById("fundo-url-form")
            .addEventListener("submit", usarFundoURL);

        document.getElementById("reset-fundo")
            .addEventListener("click", removerFundo);
    }

    else if (pagina === "musica") {
        conteudo.innerHTML = `
            <div class="section-heading">
                <h2>MAXIMUS Music</h2>
                <p>Sua música, seu estilo</p>
            </div>

            <div class="form-card">
                <h3>Player em segundo plano</h3>

                <p class="help-text">
                    Seu player fica na barra inferior e continua ativo enquanto você troca de página.
                </p>

                <p class="help-text">
                    Música atual:
                    ${escaparHTML(configuracoes.musicaNome || "Nenhuma")}
                </p>

                <p class="help-text">
                    Plataforma:
                    ${escaparHTML(configuracoes.musicaPlataforma || "Nenhuma")}
                </p>
            </div>

            <form class="form-card" id="musica-form">
                <h3>Adicionar música ou playlist</h3>

                <label for="musica-link">Link ou ID</label>

                <input id="musica-link"
                    type="text"
                    placeholder="Cole aqui o link da música"
                    required>

                <button class="action-button" type="submit">
                    Adicionar ao player
                </button>
            </form>

            <div class="form-card">
                <h3>Formatos de ID</h3>

                <p class="help-text">YouTube: yt:ID_DO_VIDEO</p>
                <p class="help-text">Spotify: sp:ID_DA_MUSICA</p>
                <p class="help-text">Deezer: dz:ID_DA_FAIXA</p>
                <p class="help-text">SoundCloud: use o link da música.</p>
                <p class="help-text">Apple Music e Tidal: use o link compartilhado.</p>
            </div>
        `;

        document.getElementById("musica-form")
            .addEventListener("submit", salvarMusica);
    }

    else if (pagina === "config") {
        conteudo.innerHTML = `
            <div class="section-heading">
                <h2>Configurações</h2>
                <p>Preferências do painel</p>
            </div>

            <div class="setting">
                <div>
                    <strong>Efeitos sonoros</strong>
                    <p>Sons ao clicar e navegar.</p>
                </div>

                <input type="checkbox"
                    id="som"
                    ${configuracoes.som ? "checked" : ""}>
            </div>

            <div class="setting">
                <div>
                    <strong>Animações</strong>
                    <p>Movimentos e transições.</p>
                </div>

                <input type="checkbox"
                    id="animacoes"
                    ${configuracoes.animacoes ? "checked" : ""}>
            </div>

            <div class="setting">
                <div>
                    <strong>Brilho roxo</strong>
                    <p>Efeitos luminosos nos cartões.</p>
                </div>

                <input type="checkbox"
                    id="brilho"
                    ${configuracoes.brilho ? "checked" : ""}>
            </div>

            <div class="setting">
                <div>
                    <strong>Tema claro</strong>
                    <p>Alterar as cores do painel.</p>
                </div>

                <input type="checkbox"
                    id="tema"
                    ${configuracoes.tema === "claro" ? "checked" : ""}>
            </div>

            <div class="form-card">
                <h3>Cor principal</h3>

                <label for="cor">Escolha uma cor</label>

                <select id="cor">
                    <option value="#9147ff">Roxo MAXIMUS</option>
                    <option value="#2878ff">Azul</option>
                    <option value="#e34bba">Rosa</option>
                    <option value="#19a879">Verde</option>
                    <option value="#e18b32">Laranja</option>
                </select>
            </div>

            <div class="form-card">
                <h3>Personalização</h3>

                <button class="action-button"
                    id="abrir-aparencia"
                    type="button">
                    Abrir editor de aparência
                </button>
            </div>
        `;

        document.getElementById("cor").value = configuracoes.cor;

        configurarControles();

        document.getElementById("abrir-aparencia")
            .addEventListener("click", () => {
                mudarPagina("aparencia");
            });
    }

    if (window.lucide) {
        lucide.createIcons();
    }

    aplicarConfiguracoes();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

/* MENU DE MÚSICA */

function adicionarMenuMusica() {
    const perfil = document.querySelector(".sidebar-profile");

    if (!perfil || document.querySelector('[data-page="musica"]')) {
        return;
    }

    const botao = document.createElement("button");

    botao.className = "menu-button";
    botao.dataset.page = "musica";

    botao.innerHTML = `
        <i data-lucide="music-2"></i>
        <span>MAXIMUS Music</span>
    `;

    perfil.parentNode.insertBefore(botao, perfil);

    if (window.lucide) {
        lucide.createIcons();
    }
}

/* EVENTOS GERAIS */

document.addEventListener("click", evento => {
    const botao = evento.target.closest(".menu-button");

    if (botao && botao.dataset.page) {
        mudarPagina(botao.dataset.page);
    }
});

const botaoSom = document.getElementById("sound-button");

if (botaoSom) {
    botaoSom.addEventListener("click", () => {
        configuracoes.som = !configuracoes.som;

        salvarConfiguracoes();
        aplicarConfiguracoes();

        if (configuracoes.som) {
            tocarSom("sucesso");
        }
    });
}

const botaoNotificacao = document.getElementById("notification-button");

if (botaoNotificacao) {
    botaoNotificacao.addEventListener("click", mostrarNotificacoes);
}

/* INICIALIZAÇÃO */

window.addEventListener("DOMContentLoaded", () => {
    adicionarMenuMusica();

    criarPlayerFixo();
    mostrarMusicaFixa();

    aplicarConfiguracoes();
    atualizarRelogio();

    setInterval(atualizarRelogio, 1000);

    mudarPagina("inicio");

    setTimeout(() => {
        const loading = document.getElementById("loading");

        if (loading) {
            loading.style.opacity = "0";

            setTimeout(() => {
                loading.style.display = "none";
            }, 500);
        }
    }, 1500);
})

/* ==========================================
   MAXIMUS 2.1 — PERFIL PROFISSIONAL
   Adicione este bloco no final do script.js
========================================== */

configuracoes.descricao =
    configuracoes.descricao || "Bem-vindo ao meu espaço gamer.";

const mudarPaginaOriginal = window.mudarPagina;

/* SALVAR PERFIL PROFISSIONAL */

window.salvarPerfil = function(evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome-jogador").value.trim();
    const descricao = document.getElementById("descricao-jogador").value.trim();

    if (!nome) {
        notificar("Digite um nome válido.", "aviso");
        return;
    }

    configuracoes.nome = nome;
    configuracoes.inicial = nome.charAt(0).toUpperCase();
    configuracoes.descricao = descricao || "Bem-vindo ao meu espaço gamer.";

    salvarConfiguracoes();
    aplicarConfiguracoes();

    registrarAtividade("Perfil profissional atualizado", "user-round");

    notificar("Perfil atualizado!");
    mudarPagina("perfil");
};

/* ABRIR PERFIL PROFISSIONAL */

window.mudarPagina = function(pagina) {

    if (pagina !== "perfil") {
        return mudarPaginaOriginal(pagina);
    }

    const conteudo = document.getElementById("conteudo");
    const titulo = document.getElementById("titulo-pagina");

    if (!conteudo || !titulo) return;

    titulo.textContent = "Meu perfil";

    document.querySelectorAll(".menu-button").forEach(botao => {
        botao.classList.toggle(
            "ativo",
            botao.dataset.page === "perfil"
        );
    });

    tocarSom("pagina");

    const conquistas = [
        {
            nome: "Primeiro acesso",
            descricao: "Visitou seu perfil.",
            icone: "user-round",
            desbloqueada: true
        },
        {
            nome: "Colecionador",
            descricao: "Adicionou um jogo personalizado.",
            icone: "gamepad-2",
            desbloqueada: configuracoes.jogosPersonalizados.length > 0
        },
        {
            nome: "Identidade própria",
            descricao: "Personalizou seu perfil.",
            icone: "badge-check",
            desbloqueada:
                Boolean(configuracoes.foto) ||
                configuracoes.nome !== "Jogador" ||
                configuracoes.descricao !== "Bem-vindo ao meu espaço gamer."
        },
        {
            nome: "Explorador",
            descricao: "Registrou cinco atividades.",
            icone: "compass",
            desbloqueada: configuracoes.atividades.length >= 5
        }
    ];

    const totalJogos =
        jogosOriginais.length +
        configuracoes.jogosPersonalizados.length;

    const totalConquistas =
        conquistas.filter(item => item.desbloqueada).length;

    const nivel = Math.max(1, totalConquistas);

    const niveis = [
        "Iniciante",
        "Intermediário",
        "Avançado",
        "Lendário"
    ];

    const avatar = configuracoes.foto
        ? `<img src="${escaparHTML(configuracoes.foto)}"
             alt="Foto de perfil"
             style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
        : escaparHTML(configuracoes.inicial);

    conteudo.innerHTML = `
        <div class="section-heading">
            <h2>Perfil profissional</h2>
            <p>SUA IDENTIDADE MAXIMUS</p>
        </div>

        <section style="
            background:linear-gradient(120deg,#211039,#11111b);
            border:1px solid #9147ff;
            border-radius:16px;
            padding:30px;
            display:flex;
            align-items:center;
            gap:22px;
            flex-wrap:wrap;
            margin-bottom:28px;
            box-shadow:0 0 25px #9147ff20;
        ">

            <div style="
                width:100px;
                height:100px;
                min-width:100px;
                border-radius:50%;
                background:#9147ff;
                border:3px solid #b98aff;
                display:flex;
                align-items:center;
                justify-content:center;
                font-size:35px;
                font-weight:bold;
                color:white;
                overflow:hidden;
            ">
                ${avatar}
            </div>

            <div style="flex:1;min-width:180px">
                <span style="
                    color:#b98aff;
                    font-size:11px;
                    font-weight:bold;
                    letter-spacing:2px;
                ">
                    MAXIMUS PLAYER
                </span>

                <h2 style="margin:8px 0;font-size:27px">
                    ${escaparHTML(configuracoes.nome)}
                </h2>

                <p style="color:#bbb;margin-bottom:12px">
                    ${escaparHTML(configuracoes.descricao)}
                </p>

                <span style="
                    display:inline-block;
                    background:#9147ff25;
                    color:#c9a5ff;
                    border:1px solid #9147ff;
                    padding:7px 13px;
                    border-radius:20px;
                    font-size:12px;
                ">
                    Nível ${nivel} · ${niveis[nivel - 1]}
                </span>
            </div>

            <i data-lucide="shield-check"
                style="width:48px;height:48px;color:#9147ff">
            </i>

        </section>

        <div class="section-heading">
            <h2>Estatísticas</h2>
            <p>RESUMO DA SUA CONTA</p>
        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <div class="stat-top">Jogos na biblioteca</div>
                <h3>${totalJogos}</h3>
                <p>Seus jogos disponíveis</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">Atividades recentes</div>
                <h3>${configuracoes.atividades.length}</h3>
                <p>Registros recentes</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">Conquistas</div>
                <h3>${totalConquistas}/${conquistas.length}</h3>
                <p>Desbloqueadas</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">Nível MAXIMUS</div>
                <h3>${nivel}</h3>
                <p>${niveis[nivel - 1]}</p>
            </div>

        </div>

        <div class="section-heading">
            <h2>Conquistas</h2>
            <p>SEU PROGRESSO</p>
        </div>

        <div style="
            display:grid;
            grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
            gap:15px;
            margin-bottom:30px;
        ">

            ${conquistas.map(item => `
                <div style="
                    display:flex;
                    align-items:center;
                    gap:15px;
                    padding:18px;
                    border-radius:13px;
                    border:1px solid ${item.desbloqueada ? "#9147ff" : "#333"};
                    background:${item.desbloqueada ? "#9147ff15" : "#15151e"};
                    opacity:${item.desbloqueada ? "1" : "0.55"};
                ">

                    <div style="
                        width:45px;
                        height:45px;
                        min-width:45px;
                        border-radius:12px;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        background:#9147ff25;
                        color:#b98aff;
                    ">
                        <i data-lucide="${item.icone}"></i>
                    </div>

                    <div>
                        <strong>${item.nome}</strong>

                        <p style="font-size:12px;color:#aaa;margin:5px 0">
                            ${item.descricao}
                        </p>

                        <small style="
                            color:${item.desbloqueada ? "#b98aff" : "#888"};
                            font-size:10px;
                            font-weight:bold;
                        ">
                            ${item.desbloqueada ? "DESBLOQUEADA" : "BLOQUEADA"}
                        </small>
                    </div>

                </div>
            `).join("")}

        </div>

        <div class="section-heading">
            <h2>Editar perfil</h2>
            <p>PERSONALIZE SUA IDENTIDADE</p>
        </div>

        <form class="form-card" id="perfil-form">

            <h3>Informações pessoais</h3>

            <label for="nome-jogador">Seu nome</label>

            <input
                id="nome-jogador"
                maxlength="22"
                value="${escaparHTML(configuracoes.nome)}"
                required
            >

            <label for="descricao-jogador">Sua descrição</label>

            <textarea
                id="descricao-jogador"
                maxlength="120"
                rows="3"
                placeholder="Conte um pouco sobre você..."
                style="
                    width:100%;
                    padding:12px;
                    border-radius:9px;
                    border:1px solid #383342;
                    background:#15151e;
                    color:white;
                    resize:vertical;
                    font:inherit;
                    margin-bottom:15px;
                "
            >${escaparHTML(configuracoes.descricao)}</textarea>

            <button class="action-button" type="submit">
                Salvar perfil
            </button>

        </form>

        <div class="form-card">

            <h3>Minha foto de perfil</h3>

            <p class="help-text">
                Envie uma imagem JPG, PNG ou WEBP de até 2 MB.
            </p>

            <label class="upload-button" for="foto-upload">
                Escolher foto do computador
            </label>

            <input
                class="file-input"
                id="foto-upload"
                type="file"
                accept="image/*"
            >

            <button
                class="delete-button"
                id="remover-foto"
                type="button"
            >
                Remover foto
            </button>

        </div>
    `;

    document.getElementById("perfil-form")
        .addEventListener("submit", window.salvarPerfil);

    document.getElementById("foto-upload")
        .addEventListener("change", escolherFotoPerfil);

    document.getElementById("remover-foto")
        .addEventListener("click", removerFotoPerfil);

    if (window.lucide) {
        lucide.createIcons();
    }

    aplicarConfiguracoes();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
};

/* ==========================================
   MAXIMUS 2.1 — SELETOR DE TEMAS
========================================== */

// Tema visual padrão
configuracoes.temaVisual =
    configuracoes.temaVisual || "roxo";

// Função para aplicar o tema escolhido
function aplicarTemaMaximus() {
    const temasPermitidos = [
        "roxo",
        "vermelho",
        "azul",
        "dourado",
        "claro"
    ];

    if (!temasPermitidos.includes(configuracoes.temaVisual)) {
        configuracoes.temaVisual = "roxo";
    }

    document.body.dataset.theme = configuracoes.temaVisual;
}

// Integra o tema à aplicação das configurações existentes
const aplicarConfiguracoesAnterior = aplicarConfiguracoes;

aplicarConfiguracoes = function() {
    aplicarConfiguracoesAnterior();
    aplicarTemaMaximus();
};

// Guarda a navegação atual, incluindo o perfil profissional
const mudarPaginaAnterior = window.mudarPagina;

// Nomes e descrições dos temas
const temasMaximus = [
    {
        id: "roxo",
        nome: "Roxo Neon",
        descricao: "O visual original do MAXIMUS.",
        cor: "#9147ff"
    },
    {
        id: "vermelho",
        nome: "Vermelho",
        descricao: "Um estilo escuro com detalhes vermelhos.",
        cor: "#ef3434"
    },
    {
        id: "azul",
        nome: "Azul Neon",
        descricao: "Um visual tecnológico.",
        cor: "#168bff"
    },
    {
        id: "dourado",
        nome: "Dourado",
        descricao: "Um estilo premium.",
        cor: "#d6a52e"
    },
    {
        id: "claro",
        nome: "Claro",
        descricao: "Uma aparência clara e moderna.",
        cor: "#9665e8"
    }
];

// Selecionar e salvar tema
function selecionarTemaMaximus(id) {
    const temaExiste = temasMaximus.some(tema => tema.id === id);

    if (!temaExiste) {
        notificar("Tema não encontrado.", "aviso");
        return;
    }

    configuracoes.temaVisual = id;

    // Mantém compatibilidade com a configuração antiga
    configuracoes.tema = id === "claro" ? "claro" : "escuro";

    salvarConfiguracoes();
    aplicarConfiguracoes();

    registrarAtividade(
        `Tema ${temasMaximus.find(tema => tema.id === id).nome} selecionado`,
        "palette"
    );

    notificar("Tema aplicado com sucesso!");
    renderizarSeletorTemas();
}

// Criar a área de seleção dos temas
function renderizarSeletorTemas() {
    const conteudo = document.getElementById("conteudo");

    if (!conteudo) return;

    let area = document.getElementById("maximus-theme-selector");

    if (!area) {
        area = document.createElement("section");
        area.id = "maximus-theme-selector";
        area.className = "form-card";

        conteudo.prepend(area);
    }

    area.innerHTML = `
        <div class="section-heading">
            <h2>Temas MAXIMUS</h2>
            <p>PERSONALIZE TODO O SEU PAINEL</p>
        </div>

        <p class="help-text">
            Escolha um tema para alterar as cores, os menus,
            os cartões, os botões e os efeitos do painel.
        </p>

        <div class="maximus-theme-grid">
            ${temasMaximus.map(tema => `
                <button
                    type="button"
                    class="maximus-theme-option ${
                        configuracoes.temaVisual === tema.id
                            ? "selecionado"
                            : ""
                    }"
                    data-theme-choice="${tema.id}"
                    style="--theme-preview:${tema.cor}"
                >
                    <span class="maximus-theme-preview">
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>

                    <span class="maximus-theme-info">
                        <strong>${tema.nome}</strong>
                        <small>${tema.descricao}</small>
                    </span>

                    <span class="maximus-theme-check">
                        ${configuracoes.temaVisual === tema.id ? "✓" : ""}
                    </span>
                </button>
            `).join("")}
        </div>
    `;

    area.querySelectorAll("[data-theme-choice]").forEach(botao => {
        botao.addEventListener("click", () => {
            selecionarTemaMaximus(botao.dataset.themeChoice);
        });
    });
}

// Mantém todas as páginas existentes e adiciona o seletor
window.mudarPagina = function(pagina) {
    mudarPaginaAnterior(pagina);

    if (pagina === "aparencia") {
        renderizarSeletorTemas();
    }
};

// Aplicar o tema salvo ao iniciar
aplicarTemaMaximus();

/* ==========================================
   MAXIMUS 2.1 — ESTATÍSTICAS AUTOMÁTICAS
========================================== */

// Dados das estatísticas
configuracoes.estatisticas = configuracoes.estatisticas || {};

const estatisticasPadrao = {
    tempoTotal: 0,
    totalAcessosJogos: 0,
    jogosAbertos: {},
    atividadeDiaria: {},
    usoDiario: {}
};

configuracoes.estatisticas = {
    ...estatisticasPadrao,
    ...configuracoes.estatisticas
};

function obterDiaEstatisticas(data = new Date()) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function formatarDuracao(segundos) {
    segundos = Math.max(0, Math.floor(segundos));

    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const resto = segundos % 60;

    if (horas > 0) {
        return `${horas}h ${minutos}min`;
    }

    if (minutos > 0) {
        return `${minutos}min ${resto}s`;
    }

    return `${resto}s`;
}

/* REGISTRAR TEMPO DE USO */

let ultimoRegistroEstatisticas = Date.now();

function atualizarTempoEstatisticas() {
    const agora = Date.now();
    const diferenca = Math.floor(
        (agora - ultimoRegistroEstatisticas) / 1000
    );

    ultimoRegistroEstatisticas = agora;

    // Não contabiliza o tempo com a aba em segundo plano
    if (
        diferenca <= 0 ||
        diferenca > 60 ||
        document.visibilityState !== "visible"
    ) {
        return;
    }

    const dia = obterDiaEstatisticas();

    configuracoes.estatisticas.tempoTotal += diferenca;

    configuracoes.estatisticas.usoDiario[dia] =
        (configuracoes.estatisticas.usoDiario[dia] || 0) + diferenca;

    salvarConfiguracoes();
}

/* REGISTRAR ATIVIDADES DIÁRIAS */

const registrarAtividadeAnterior = registrarAtividade;

registrarAtividade = function(texto, icone = "activity") {
    registrarAtividadeAnterior(texto, icone);

    const dia = obterDiaEstatisticas();

    configuracoes.estatisticas.atividadeDiaria[dia] =
        (configuracoes.estatisticas.atividadeDiaria[dia] || 0) + 1;

    salvarConfiguracoes();
};

/* REGISTRAR JOGOS ABERTOS */

function registrarJogoEstatistica(nome) {
    const estatisticas = configuracoes.estatisticas;

    estatisticas.totalAcessosJogos++;

    estatisticas.jogosAbertos[nome] =
        (estatisticas.jogosAbertos[nome] || 0) + 1;

    salvarConfiguracoes();
}

const abrirJogoAnterior = abrirJogo;

abrirJogo = function(nome) {
    const jogo = jogosOriginais.find(item => item.id === nome);

    abrirJogoAnterior(nome);

    if (jogo) {
        registrarJogoEstatistica(jogo.nome);
    }
};

const abrirJogoPersonalizadoAnterior = abrirJogoPersonalizado;

abrirJogoPersonalizado = function(id) {
    const jogo = configuracoes.jogosPersonalizados.find(
        item => item.id === id
    );

    abrirJogoPersonalizadoAnterior(id);

    if (jogo) {
        registrarJogoEstatistica(jogo.nome);
    }
};

/* DESENHAR GRÁFICO DOS ÚLTIMOS 7 DIAS */

function renderizarGraficoEstatisticas() {
    const dias = [];

    for (let i = 6; i >= 0; i--) {
        const data = new Date();

        data.setDate(data.getDate() - i);

        const chave = obterDiaEstatisticas(data);

        dias.push({
            chave,
            nome: data.toLocaleDateString("pt-BR", {
                weekday: "short"
            }).replace(".", ""),
            segundos: configuracoes.estatisticas.usoDiario[chave] || 0
        });
    }

    const maior = Math.max(
        1,
        ...dias.map(dia => dia.segundos)
    );

    return `
        <div style="
            display:grid;
            grid-template-columns:repeat(7,minmax(0,1fr));
            gap:12px;
            align-items:end;
            height:190px;
            padding:20px 5px 0;
        ">
            ${dias.map(dia => {
                const altura = Math.max(
                    5,
                    (dia.segundos / maior) * 125
                );

                return `
                    <div style="
                        display:flex;
                        flex-direction:column;
                        align-items:center;
                        justify-content:end;
                        height:100%;
                        gap:9px;
                    ">
                        <small style="
                            color:#aaa;
                            font-size:10px;
                            text-align:center;
                        ">
                            ${formatarDuracao(dia.segundos)}
                        </small>

                        <div style="
                            width:100%;
                            max-width:35px;
                            height:${altura}px;
                            background:linear-gradient(
                                180deg,
                                #b98aff,
                                #7135c9
                            );
                            border-radius:7px 7px 3px 3px;
                            box-shadow:0 0 15px #9147ff35;
                        "></div>

                        <small style="
                            color:#aaa;
                            font-size:11px;
                            text-transform:capitalize;
                        ">
                            ${escaparHTML(dia.nome)}
                        </small>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}

/* RENDERIZAR PÁGINA DE ESTATÍSTICAS */

function renderizarEstatisticas() {
    const estatisticas = configuracoes.estatisticas;

    const jogos = Object.entries(estatisticas.jogosAbertos)
        .sort((a, b) => b[1] - a[1]);

    const jogoFavorito = jogos[0];

    const totalJogos =
        jogosOriginais.length +
        configuracoes.jogosPersonalizados.length;

    const diasAtivos = Object.keys(estatisticas.usoDiario)
        .filter(dia => estatisticas.usoDiario[dia] > 0).length;

    const tempoSessao = formatarDuracao(
        estatisticas.tempoTotal
    );

    return `
        <div class="section-heading">
            <h2>Estatísticas do MAXIMUS</h2>
            <p>SEUS DADOS AUTOMÁTICOS</p>
        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <div class="stat-top">
                    Tempo total de uso
                    <span class="stat-icon">
                        <i data-lucide="clock"></i>
                    </span>
                </div>

                <h3 style="font-size:23px">
                    ${tempoSessao}
                </h3>

                <p>Tempo com o painel aberto</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Jogos acessados
                    <span class="stat-icon">
                        <i data-lucide="gamepad-2"></i>
                    </span>
                </div>

                <h3>${estatisticas.totalAcessosJogos}</h3>

                <p>Acessos registrados</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Biblioteca
                    <span class="stat-icon">
                        <i data-lucide="library"></i>
                    </span>
                </div>

                <h3>${totalJogos}</h3>

                <p>Jogos cadastrados</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Dias ativos
                    <span class="stat-icon">
                        <i data-lucide="calendar-days"></i>
                    </span>
                </div>

                <h3>${diasAtivos}</h3>

                <p>Dias com uso registrado</p>
            </div>

        </div>

        <div class="section-heading">
            <h2>Tempo de atividade</h2>
            <p>ÚLTIMOS 7 DIAS</p>
        </div>

        <div class="form-card">
            ${renderizarGraficoEstatisticas()}
        </div>

        <div class="section-heading">
            <h2>Jogos mais acessados</h2>
            <p>SEUS FAVORITOS</p>
        </div>

        <div class="form-card">
            ${
                jogos.length
                    ? jogos.slice(0, 5).map(([nome, quantidade], indice) => `
                        <div style="
                            display:flex;
                            justify-content:space-between;
                            align-items:center;
                            gap:12px;
                            padding:15px 5px;
                            border-bottom:1px solid #ffffff12;
                        ">
                            <div style="display:flex;gap:12px;align-items:center">
                                <strong style="color:#b98aff">
                                    #${indice + 1}
                                </strong>

                                <span>${escaparHTML(nome)}</span>
                            </div>

                            <strong>${quantidade} acessos</strong>
                        </div>
                    `).join("")
                    : `
                        <p class="help-text">
                            Você ainda não abriu nenhum jogo pelo MAXIMUS.
                        </p>
                    `
            }
        </div>

        <div class="section-heading">
            <h2>Atividades recentes</h2>
            <p>HISTÓRICO DO PAINEL</p>
        </div>

        <div class="activity-card">
            ${renderizarAtividades()}
        </div>

        <div class="form-card">
            <h3>Sobre os dados</h3>

            <p class="help-text">
                As estatísticas são armazenadas neste navegador.
                O tempo é contado enquanto a página está aberta
                e visível. Os acessos são registrados quando você
                abre jogos pelo MAXIMUS.
            </p>
        </div>
    `;
}

/* ADICIONAR BOTÃO AO MENU */

function adicionarMenuEstatisticas() {
    const perfil = document.querySelector(".sidebar-profile");

    if (
        !perfil ||
        document.querySelector('[data-page="estatisticas"]')
    ) {
        return;
    }

    const botao = document.createElement("button");

    botao.className = "menu-button";
    botao.dataset.page = "estatisticas";

    botao.innerHTML = `
        <i data-lucide="chart-no-axes-combined"></i>
        <span>Estatísticas</span>
    `;

    perfil.parentNode.insertBefore(botao, perfil);

    if (window.lucide) {
        lucide.createIcons();
    }
}

/* INTEGRAR À NAVEGAÇÃO EXISTENTE */

const mudarPaginaAntesEstatisticas = window.mudarPagina;

window.mudarPagina = function(pagina) {
    if (pagina !== "estatisticas") {
        return mudarPaginaAntesEstatisticas(pagina);
    }

    const conteudo = document.getElementById("conteudo");
    const titulo = document.getElementById("titulo-pagina");

    if (!conteudo || !titulo) return;

    titulo.textContent = "Estatísticas";

    document.querySelectorAll(".menu-button").forEach(botao => {
        botao.classList.toggle(
            "ativo",
            botao.dataset.page === "estatisticas"
        );
    });

    tocarSom("pagina");

    conteudo.innerHTML = renderizarEstatisticas();

    if (window.lucide) {
        lucide.createIcons();
    }

    aplicarConfiguracoes();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
};

/* INICIAR CONTADOR E MENU */

window.addEventListener("DOMContentLoaded", () => {
    adicionarMenuEstatisticas();

    ultimoRegistroEstatisticas = Date.now();

    setInterval(atualizarTempoEstatisticas, 10000);

    document.addEventListener("visibilitychange", () => {
        atualizarTempoEstatisticas();
        ultimoRegistroEstatisticas = Date.now();
    });
});

salvarConfiguracoes();
