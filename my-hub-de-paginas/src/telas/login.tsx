'use client';

import backLoginImg from "../assets/BackLogin.png";
import iconePerfil from "../assets/iconePerfil.jpeg";
import Google from "../assets/Google.jpg";
import Image from "next/image";
import { useState } from "react";
import telaFundo from "../assets/BackLogin.png"

interface LoginProps {
  IrParaCasdastro: () => void;
  IrParaCadastroAdm?: () => void;
  IrParaRecuperarSenha?: () => void;
  SucessoLogin: (tipo: string) => void;
}

export function Login({
  IrParaCasdastro,
  IrParaCadastroAdm,
  IrParaRecuperarSenha,
  SucessoLogin,
}: LoginProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    if (!email || !senha) {
      setErro("Preencha o E-mail e a Senha!");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErro(data.mensagem || "E-mail ou senha incorretos.");
        return;
      }

      // Salva o token retornado pelo backend
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      // Executa a função de sucesso para avançar a tela
      SucessoLogin(data.tipo);
    } catch (erro) {
      console.error("Erro depois do login:", erro);
      setErro("Erro ao se conectar com o server")
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div
      className="w-screen h-screen bg-cover bg-center bg-no-repeat flex items-center justify-end pr-12 md:pr-24"
      style={{ backgroundImage: `url(${telaFundo.src})` }}
    >
      <div className="bg-[#E2E4CF] w-full max-w-md p-8 rounded-[40px] flex flex-col items-center text-[#4A5546] shadow-lg">
        <Image
          className="w-14 h-14 rounded-full flex items-center justify-center mb-1"
          src={iconePerfil}
          alt="icone-Perfil"
        />

        <h1 className="text-xl font-bold mb-4">Faça seu login</h1>

        <form
          className="w-full flex flex-col gap-5 text-sm font-semibold"
          onSubmit={handleSubmit}
        >
          <div>
            <label htmlFor="email" className="block mb-1">
              E-mail
            </label>
            <input
              type="email"
              id="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3.5 rounded-full bg-[#FAF9EE] outline-none text-base placeholder:text-gray-400"
            />
          </div>

          <div>
            <label htmlFor="senha" className="block mb-1">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full p-3.5 rounded-full bg-[#FAF9EE] outline-none text-base placeholder:text-gray-400"
            />
            <button
              type="button"
              onClick={IrParaRecuperarSenha}
              className="block ml-auto text-[10px] text-[#E08328] font-bold mt-1 hover:underline"
            >
              Esqueceu sua senha?
            </button>
          </div>

          {erro && (
            <p className="text-xs text-red-600 text-center -mt-2">{erro}</p>
          )}

          <div className="w-full flex justify-center mt-2 p-3">
            <button
              type="submit"
              disabled={carregando}
              className="bg-[#4E5C4E] text-white py-2 px-6 rounded-xl self-center mt-2 disabled:opacity-50"
            >
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </div>
        </form>

        <div>
          <p className="text-xs font-semibold mb-2">Conecte-se também com</p>

          <button className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-[#BFC2AA] mb-4">
            <Image
              src={Google}
              alt="login com google"
              width={32}
              height={32}
              className="rounded-full object-cover"
            />
          </button>

          <p className="text-xs text-[#5A6455] font-medium">
            Não tem conta?{" "}
            <button
              type="button"
              onClick={IrParaCasdastro}
              className="text-[#E08328] font-bold hover:underline"
            >
              Cadastre-se
            </button>
          </p>
          {IrParaCadastroAdm && (
  <button
    type="button"
    onClick={IrParaCadastroAdm}
    className="mt-2 text-[10px] text-[#E08328] font-bold hover:underline"
  >
    Sou administrador
  </button>
)}
        </div>
      </div>
    </div>
  );
}