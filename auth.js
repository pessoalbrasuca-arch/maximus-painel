/* ==========================================
   CONTROL CENTER 2.1 — LOGIN COM SUPABASE
   (entra com NOME DE USUÁRIO + senha)
========================================== */

/* 1) COLE AQUI OS DADOS DO SEU PROJETO NO SUPABASE */

const SUPABASE_URL = "https://vzzinranfpgemyrqzcim.supabase.co";
const SUPABASE_CHAVE = "sb_publishable_hPyeT0sykd-t91FY2308IA_XPMhO3k4";

/* O Supabase exige um e-mail por trás da conta.
   O painel cria um e-mail interno a partir do nome de usuário.
   O usuário nunca vê nem digita esse e-mail. */
const DOMINIO_USUARIO = "maximus.app";

/* ------------------------------------------ */

const telaAuth = document.getElementById("auth-screen");
const painel = document.getElementById("app-shell");

const formLogin = document.getElementById("login-form");
const formCadastro = document.getElementById("register-form");

const msgLogin = document.getElementById("login-message");
const msgCadastro = document.getElementById("register-message");

let clienteSupabase = null;

try {
    const configurado =
        !SUPABASE_URL.startsWith("COLE_") &&
        !SUPABASE_CHAVE.startsWith("COLE_");

    if (configurado && window.supabase) {
        clienteSupabase = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_CHAVE
        );
    }
} catch (erro) {
    console.error("Erro ao iniciar o Supabase:", erro);
}

/* AJUDANTES */

function normalizarUsuario(valor) {
    return String(valor || "").trim().toLowerCase();
}

function usuarioValido(nome) {
    return /^[a-z0-9_]{3,20}$/.test(nome);
}

function emailInterno(nome) {
    return `${nome}@${DOMINIO_USUARIO}`;
}

function traduzirErro(erro) {
    const texto = String(erro?.message || erro || "").toLowerCase();

    if (texto.includes("invalid login credentials")) {
        return "Usuário ou senha incorretos.";
    }

    if (texto.includes("already registered") || texto.includes("already been registered")) {
        return "Esse nome de usuário já está em uso.";
    }

    if (texto.includes("password") && texto.includes("characters")) {
        return "A senha é muito curta. Use pelo menos 8 caracteres.";
    }

    if (texto.includes("rate limit") || texto.includes("too many")) {
        return "Muitas tentativas. Aguarde um pouco e tente de novo.";
    }

    if (texto.includes("email") && texto.includes("invalid")) {
        return "O sistema recusou este nome. Tente outro nome de usuário.";
    }

    if (texto.includes("failed to fetch") || texto.includes("network")) {
        return "Sem conexão com o servidor. Verifique sua internet.";
    }

    return "Algo deu errado. Tente novamente.";
}

function mostrarMensagem(elemento, texto, sucesso = false) {
    if (!elemento) return;

    elemento.textContent = texto;
    elemento.style.color = sucesso ? "#8cdb9d" : "#ff8585";
}

function ocupado(botao, estaOcupado, textoNormal) {
    if (!botao) return;

    botao.disabled = estaOcupado;
    botao.style.opacity = estaOcupado ? ".6" : "1";

    if (estaOcupado) {
        botao.dataset.original = botao.innerHTML;
        botao.textContent = "Aguarde...";
    } else if (botao.dataset.original) {
        botao.innerHTML = botao.dataset.original;

        if (window.lucide) {
            lucide.createIcons();
        }
    }
}

/* TROCAR ENTRE LOGIN E CADASTRO */

function mostrarFormulario(qual) {
    formLogin.hidden = qual !== "login";
    formCadastro.hidden = qual !== "cadastro";

    mostrarMensagem(msgLogin, "");
    mostrarMensagem(msgCadastro, "");
}

document.getElementById("show-register")
    .addEventListener("click", () => mostrarFormulario("cadastro"));

document.getElementById("show-login")
    .addEventListener("click", () => mostrarFormulario("login"));

/* MOSTRAR / ESCONDER O PAINEL */

function mostrarPainel(usuario) {
    const nomeConta = usuario?.user_metadata?.username || "";

    if (nomeConta && configuracoes.nome === "Jogador") {
        configuracoes.nome = nomeConta;
        configuracoes.inicial = nomeConta.charAt(0).toUpperCase();

        salvarConfiguracoes();
    }

    telaAuth.hidden = true;
    painel.hidden = false;

    aplicarConfiguracoes();
    mudarPagina("inicio");
}

function mostrarTelaLogin() {
    painel.hidden = true;
    telaAuth.hidden = false;

    formLogin.reset();
    formCadastro.reset();

    mostrarFormulario("login");

    if (window.lucide) {
        lucide.createIcons();
    }
}

/* LOGIN */

formLogin.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (!clienteSupabase) {
        mostrarMensagem(
            msgLogin,
            "O Supabase ainda não foi configurado no arquivo auth.js."
        );
        return;
    }

    const nome = normalizarUsuario(
        document.getElementById("login-username").value
    );

    const senha = document.getElementById("login-password").value;
    const botao = document.getElementById("login-submit");

    if (!usuarioValido(nome)) {
        mostrarMensagem(msgLogin, "Usuário ou senha incorretos.");
        return;
    }

    mostrarMensagem(msgLogin, "");
    ocupado(botao, true);

    try {
        const { data, error } = await clienteSupabase.auth.signInWithPassword({
            email: emailInterno(nome),
            password: senha
        });

        if (error) throw error;

        mostrarPainel(data.user);
    } catch (erro) {
        mostrarMensagem(msgLogin, traduzirErro(erro));
    } finally {
        ocupado(botao, false);
    }
});

/* CADASTRO */

formCadastro.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (!clienteSupabase) {
        mostrarMensagem(
            msgCadastro,
            "O Supabase ainda não foi configurado no arquivo auth.js."
        );
        return;
    }

    const nome = normalizarUsuario(
        document.getElementById("register-username").value
    );

    const senha = document.getElementById("register-password").value;
    const confirmar = document.getElementById("register-confirm-password").value;
    const botao = document.getElementById("register-submit");

    if (!usuarioValido(nome)) {
        mostrarMensagem(
            msgCadastro,
            "Use de 3 a 20 caracteres: letras sem acento, números e _."
        );
        return;
    }

    if (senha.length < 8) {
        mostrarMensagem(msgCadastro, "A senha precisa ter pelo menos 8 caracteres.");
        return;
    }

    if (senha !== confirmar) {
        mostrarMensagem(msgCadastro, "As senhas não são iguais.");
        return;
    }

    mostrarMensagem(msgCadastro, "");
    ocupado(botao, true);

    try {
        const { data, error } = await clienteSupabase.auth.signUp({
            email: emailInterno(nome),
            password: senha,
            options: {
                data: { username: nome }
            }
        });

        if (error) throw error;

        if (!data.session) {
            mostrarMensagem(
                msgCadastro,
                "Conta criada, mas o Supabase pediu confirmação por e-mail. " +
                "Desative 'Confirm email' no painel do Supabase."
            );
            return;
        }

        mostrarPainel(data.user);
    } catch (erro) {
        mostrarMensagem(msgCadastro, traduzirErro(erro));
    } finally {
        ocupado(botao, false);
    }
});

/* SAIR */

document.getElementById("logout-button")
    .addEventListener("click", async () => {
        try {
            if (clienteSupabase) {
                await clienteSupabase.auth.signOut();
            }
        } catch (erro) {
            console.warn("Erro ao sair:", erro);
        }

        mostrarTelaLogin();
    });

/* AO ABRIR O SITE: já está logado? */

(async function iniciarSessao() {
    if (!clienteSupabase) {
        mostrarTelaLogin();

        mostrarMensagem(
            msgLogin,
            "Configure o Supabase no arquivo auth.js para ativar o login."
        );

        return;
    }

    try {
        const { data } = await clienteSupabase.auth.getSession();

        if (data?.session?.user) {
            mostrarPainel(data.session.user);
        } else {
            mostrarTelaLogin();
        }
    } catch (erro) {
        console.error("Erro ao verificar sessão:", erro);
        mostrarTelaLogin();
    }
})();