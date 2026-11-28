"use client";

import { useEffect, useState, type FormEvent } from "react";
import backLogin from "../assets/BackLogin.png";

interface RecuperarSenhaProps {
  IrParaLogin: () => void;
}

type Etapa = "email" | "codigo" | "sucesso";

// ---- Regras que você pode ajustar ----------------------------------------
const TAMANHO_CODIGO = 6; // quantidade de dígitos do código enviado por e-mail
const TAMANHO_MIN_SENHA = 6;
const SEGUNDOS_PARA_REENVIAR = 60;
// ---------------------------------------------------------------------------

const estiloInput =
  "w-full p-3.5 rounded-full bg-[#FAF9EE] outline-none text-base placeholder:text-gray-400 focus:ring-2 focus:ring-[#4E5C4E]";

// Chamada simples, sem token: o usuário ainda não está logado
async function enviar(url: string, corpo: object) {
  const resposta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const dados = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, dados: dados as { mensagem?: string } };
}

function IconeCadeado() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-8 h-8"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function IconeOlho({ aberto }: { aberto: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!aberto && <line x1="4" y1="4" x2="20" y2="20" />}
    </svg>
  );
}

export function RecuperarSenha({ IrParaLogin }: RecuperarSenhaProps) {
  const [etapa, setEtapa] = useState<Etapa>("email");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [segundos, setSegundos] = useState(0); // contagem para poder reenviar

  // Contagem regressiva do botão "Reenviar código"
  useEffect(() => {
    if (segundos <= 0) return;
    const timer = setTimeout(() => setSegundos((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [segundos]);

  const regras = [
    {
      ok: novaSenha.length >= TAMANHO_MIN_SENHA,
      texto: `Pelo menos ${TAMANHO_MIN_SENHA} caracteres`,
    },
    {
      ok: confirmar.length > 0 && novaSenha === confirmar,
      texto: "As duas senhas são iguais",
    },
  ];

  async function pedirCodigo(reenvio = false) {
    setErro("");
    setAviso("");
    setCarregando(true);

    try {
      const { ok, dados } = await enviar("/api/auth/esqueci-senha", { email });

      if (!ok) {
        setErro(dados.mensagem || "Não foi possível enviar o código.");
        return;
      }

      setSegundos(SEGUNDOS_PARA_REENVIAR);
      setAviso(
        reenvio
          ? "Enviamos um novo código para o seu e-mail."
          : "Se este e-mail estiver cadastrado, você receberá um código em instantes.",
      );
      setEtapa("codigo");
    } catch {
      setErro("Erro ao se conectar com o servidor.");
    } finally {
      setCarregando(false);
    }
  }

  function handleEmail(e: FormEvent) {
    e.preventDefault();

    if (!email.trim()) {
      setErro("Informe o e-mail da sua conta.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErro("Digite um e-mail válido.");
      return;
    }

    void pedirCodigo();
  }

  async function handleRedefinir(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setAviso("");

    if (codigo.length !== TAMANHO_CODIGO) {
      setErro(`Digite o código de ${TAMANHO_CODIGO} dígitos que enviamos.`);
      return;
    }
    if (novaSenha.length < TAMANHO_MIN_SENHA) {
      setErro(`A senha precisa ter pelo menos ${TAMANHO_MIN_SENHA} caracteres.`);
      return;
    }
    if (novaSenha !== confirmar) {
      setErro("As senhas não estão iguais.");
      return;
    }

    setCarregando(true);

    try {
      const { ok, dados } = await enviar("/api/auth/redefinir-senha", {
        email,
        codigo,
        novaSenha,
      });

      if (!ok) {
        setErro(dados.mensagem || "Código inválido ou expirado.");
        return;
      }

      // Não deixa a senha digitada na memória da tela
      setNovaSenha("");
      setConfirmar("");
      setCodigo("");
      setEtapa("sucesso");
    } catch {
      setErro("Erro ao se conectar com o servidor.");
    } finally {
      setCarregando(false);
    }
  }

  function trocarEmail() {
    setEtapa("email");
    setCodigo("");
    setErro("");
    setAviso("");
    setSegundos(0);
  }

  const titulos: Record<Etapa, { titulo: string; subtitulo: string }> = {
    email: {
      titulo: "Esqueceu sua senha?",
      subtitulo:
        "Informe o e-mail da sua conta e enviaremos um código para redefinir a senha.",
    },
    codigo: {
      titulo: "Crie uma nova senha",
      subtitulo: `Digite o código de ${TAMANHO_CODIGO} dígitos enviado para ${email}.`,
    },
    sucesso: {
      titulo: "Senha redefinida!",
      subtitulo: "Sua senha foi alterada. Agora você já pode entrar na sua conta.",
    },
  };

  return (
    <div
      className="w-full min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-end px-6 py-8 md:pr-24"
      style={{ backgroundImage: `url(${backLogin.src})` }}
    >
      <div className="bg-[#E2E4CF] w-full max-w-md p-8 rounded-[40px] flex flex-col items-center text-[#4A5546] shadow-lg">
        <div className="w-16 h-16 rounded-full border-2 border-[#4A5546] flex items-center justify-center mb-3">
          {etapa === "sucesso" ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8 text-[#4B6B3A]"
              aria-hidden="true"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <IconeCadeado />
          )}
        </div>

        {/* Indicador de etapas */}
        {etapa !== "sucesso" && (
          <ol
            className="flex items-center gap-2 mb-4 text-[11px] font-semibold"
            aria-label="Etapas da recuperação de senha"
          >
            <li
              className="flex items-center gap-1.5"
              aria-current={etapa === "email" ? "step" : undefined}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  etapa === "email"
                    ? "bg-[#4E5C4E] text-white"
                    : "bg-[#87947b] text-white"
                }`}
              >
                {etapa === "email" ? "1" : "✓"}
              </span>
              E-mail
            </li>

            <span className="w-8 border-t border-[#BFC2AA]" aria-hidden="true" />

            <li
              className="flex items-center gap-1.5"
              aria-current={etapa === "codigo" ? "step" : undefined}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  etapa === "codigo"
                    ? "bg-[#4E5C4E] text-white"
                    : "bg-[#C9CDB4] text-[#4A5546]"
                }`}
              >
                2
              </span>
              Nova senha
            </li>
          </ol>
        )}

        <h1 className="text-xl font-bold text-center">
          {titulos[etapa].titulo}
        </h1>
        <p className="text-xs text-[#5A6455] text-center mt-1 mb-5 max-w-xs">
          {titulos[etapa].subtitulo}
        </p>

        {/* ----------------------- ETAPA 1: E-MAIL ----------------------- */}
        {etapa === "email" && (
          <form
            className="w-full flex flex-col gap-5 text-sm font-semibold"
            onSubmit={handleEmail}
            noValidate
          >
            <div>
              <label htmlFor="emailRecuperar" className="block mb-1 pl-1">
                E-mail
              </label>
              <input
                type="email"
                id="emailRecuperar"
                placeholder="E-mail"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={estiloInput}
              />
            </div>

            <div aria-live="polite">
              {erro && (
                <p role="alert" className="text-xs text-red-600 text-center">
                  {erro}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="bg-[#4E5C4E] text-white py-2.5 px-10 rounded-2xl text-sm font-semibold shadow-md hover:bg-[#3D493D] transition-colors self-center disabled:opacity-50"
            >
              {carregando ? "Enviando..." : "Enviar código"}
            </button>
          </form>
        )}

        {/* --------------------- ETAPA 2: CÓDIGO + SENHA --------------------- */}
        {etapa === "codigo" && (
          <form
            className="w-full flex flex-col gap-5 text-sm font-semibold"
            onSubmit={handleRedefinir}
            noValidate
          >
            {aviso && (
              <p
                role="status"
                className="rounded-2xl bg-[#DDE8CF] px-4 py-3 text-xs font-medium text-[#4B6B3A] text-center"
              >
                {aviso}
              </p>
            )}

            <div>
              <label htmlFor="codigoRecuperar" className="block mb-1 pl-1">
                Código de verificação
              </label>
              <input
                type="text"
                id="codigoRecuperar"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={TAMANHO_CODIGO}
                placeholder={"0".repeat(TAMANHO_CODIGO)}
                autoFocus
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
                className={`${estiloInput} text-center text-xl tracking-[0.5em]`}
              />

              <div className="mt-2 flex items-center justify-between px-1 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={trocarEmail}
                  className="text-[#5A6455] hover:underline"
                >
                  Alterar e-mail
                </button>

                {segundos > 0 ? (
                  <span className="text-[#5A6455]">
                    Reenviar código em {segundos}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void pedirCodigo(true)}
                    disabled={carregando}
                    className="text-[#E08328] font-bold hover:underline disabled:opacity-50"
                  >
                    Reenviar código
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="novaSenha" className="block mb-1 pl-1">
                Nova senha
              </label>
              <div className="relative">
                <input
                  type={mostrarSenha ? "text" : "password"}
                  id="novaSenha"
                  placeholder="Nova senha"
                  autoComplete="new-password"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  className={`${estiloInput} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((v) => !v)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5A6455] hover:text-[#4A5546]"
                >
                  <IconeOlho aberto={mostrarSenha} />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmarNovaSenha" className="block mb-1 pl-1">
                Digite a nova senha novamente
              </label>
              <input
                type={mostrarSenha ? "text" : "password"}
                id="confirmarNovaSenha"
                placeholder="Confirme a nova senha"
                autoComplete="new-password"
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                className={estiloInput}
              />
            </div>

            <ul className="flex flex-col gap-1 px-1 text-[11px] font-medium">
              {regras.map((regra) => (
                <li
                  key={regra.texto}
                  className={`flex items-center gap-2 ${
                    regra.ok ? "text-[#4B6B3A]" : "text-[#5A6455]"
                  }`}
                >
                  <span aria-hidden="true">{regra.ok ? "✓" : "○"}</span>
                  {regra.texto}
                </li>
              ))}
            </ul>

            <div aria-live="polite">
              {erro && (
                <p role="alert" className="text-xs text-red-600 text-center">
                  {erro}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="bg-[#4E5C4E] text-white py-2.5 px-10 rounded-2xl text-sm font-semibold shadow-md hover:bg-[#3D493D] transition-colors self-center disabled:opacity-50"
            >
              {carregando ? "Salvando..." : "Redefinir senha"}
            </button>
          </form>
        )}

        {/* ------------------------- ETAPA 3: SUCESSO ------------------------- */}
        {etapa === "sucesso" && (
          <button
            type="button"
            onClick={IrParaLogin}
            className="bg-[#4E5C4E] text-white py-2.5 px-10 rounded-2xl text-sm font-semibold shadow-md hover:bg-[#3D493D] transition-colors"
          >
            Ir para o login
          </button>
        )}

        {etapa !== "sucesso" && (
          <>
            <div className="w-full border-t border-[#BFC2AA] my-6" />

            <p className="text-xs text-[#5A6455] font-medium text-center">
              Lembrou a senha?{" "}
              <button
                type="button"
                onClick={IrParaLogin}
                className="text-[#E08328] font-bold hover:underline"
              >
                Voltar para o login
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}