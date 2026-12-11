import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, Cpu, ShieldCheck, KeyRound, Sparkles, HelpCircle, CheckCircle2 } from 'lucide-react';

export const Login: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Forgot password state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMsg, setResetMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  // Quick credentials info drawer
  const [showCredsDrawer, setShowCredsDrawer] = useState(false);

  const { login, register, loginWithGoogle, resetPassword } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = isLogin 
        ? await login(email, password)
        : await register(name, email, password);
      
      if (res.user) {
        navigate('/dashboard');
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err) {
      setError("Erro na conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await loginWithGoogle();
      if (res.user) {
        navigate('/dashboard');
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      setError(err?.message || "Falha ao autenticar com o Google.");
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = async (demoEmail: string, demoPass: string, autoSubmit = false) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    if (autoSubmit) {
      setLoading(true);
      const res = await login(demoEmail, demoPass);
      setLoading(false);
      if (res.user) {
        navigate('/dashboard');
      } else if (res.error) {
        setError(res.error);
      }
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetLoading(true);
    setResetMsg(null);
    const res = await resetPassword(resetEmail);
    setResetLoading(false);
    if (res.success) {
      setResetMsg({
        type: 'success',
        text: `E-mail de recuperação enviado para ${resetEmail}! Verifique sua caixa de entrada e spam.`
      });
    } else {
      setResetMsg({
        type: 'error',
        text: res.error || "Não foi possível enviar o e-mail. Verifique o endereço digitado."
      });
    }
  };

  const isIron = theme === 'ironman';

  return (
    <div className="flex items-center justify-center min-h-screen p-4 py-12 relative z-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full max-w-md ${isIron ? 'ironman-card' : 'matrix-card'}`}
      >
        <div className="text-center mb-6">
          {isIron ? (
            <ShieldCheck className="mx-auto text-iron-blue mb-4 animate-pulse" size={48} />
          ) : (
            <Cpu className="mx-auto text-matrix-green mb-4" size={48} />
          )}
          <h1 className={`text-3xl font-bold tracking-[0.2em] uppercase ${isIron ? 'text-iron-gold' : 'text-matrix-green'}`}>
            MasterCode
          </h1>
          <p className={`${isIron ? 'text-iron-blue/60' : 'text-matrix-green/60'} text-sm mt-2`}>
            {isLogin ? (isIron ? 'Sincronizando interface Stark...' : 'Entrando no fluxo digital...') : 'Inicializando novo nodo'}
          </p>
        </div>

        {/* Quick Demo Credentials Panel */}
        <div className={`mb-6 p-3.5 rounded-xl border text-xs ${
          isIron ? 'bg-iron-blue/10 border-iron-blue/30 text-iron-blue' : 'bg-matrix-green/10 border-matrix-green/30 text-matrix-green'
        }`}>
          <div className="flex items-center justify-between font-mono font-bold uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1.5">
              <Sparkles size={14} /> Contas de Acesso Rápido
            </span>
            <button
              type="button"
              onClick={() => setShowCredsDrawer(!showCredsDrawer)}
              className="underline text-[10px] hover:opacity-80"
            >
              {showCredsDrawer ? 'Ocultar detalhes' : 'Ver senhas'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('neo@mastercode.io', 'redpill', true)}
              className={`p-2 rounded-lg border text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${
                isIron 
                  ? 'border-iron-blue/40 bg-black/50 hover:bg-iron-blue/20 text-white' 
                  : 'border-matrix-green/40 bg-black/50 hover:bg-matrix-green/20 text-white'
              }`}
            >
              <div className="font-bold flex items-center gap-1 text-[11px]">
                <Cpu size={12} /> Aluno (Neo)
              </div>
              <div className="text-[10px] opacity-70 truncate">neo@mastercode.io</div>
              <div className="text-[9px] mt-1 text-emerald-400 font-mono">1-Clique Entrar →</div>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials('architect@mastercode.io', 'matrix', true)}
              className={`p-2 rounded-lg border text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${
                isIron 
                  ? 'border-iron-gold/40 bg-black/50 hover:bg-iron-gold/20 text-white' 
                  : 'border-matrix-green/40 bg-black/50 hover:bg-matrix-green/20 text-white'
              }`}
            >
              <div className="font-bold flex items-center gap-1 text-[11px] text-amber-300">
                <ShieldCheck size={12} /> Admin (Arquiteto)
              </div>
              <div className="text-[10px] opacity-70 truncate">architect@mastercode.io</div>
              <div className="text-[9px] mt-1 text-emerald-400 font-mono">1-Clique Entrar →</div>
            </button>
          </div>

          {showCredsDrawer && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 pt-3 border-t border-white/10 font-mono text-[11px] space-y-1.5"
            >
              <div className="text-white/90">
                <span className="font-semibold text-emerald-400">1. Aluno:</span> <br/>
                Email: <code className="bg-black/60 px-1 py-0.5 rounded">neo@mastercode.io</code><br/>
                Senha: <code className="bg-black/60 px-1 py-0.5 rounded">redpill</code>
              </div>
              <div className="text-white/90 mt-2">
                <span className="font-semibold text-amber-300">2. Administrador:</span> <br/>
                Email: <code className="bg-black/60 px-1 py-0.5 rounded">architect@mastercode.io</code><br/>
                Senha: <code className="bg-black/60 px-1 py-0.5 rounded">matrix</code>
              </div>
              <div className="text-white/80 mt-2 text-[10px] italic">
                * Ou acesse via <b>Google Login</b> usando seu e-mail pessoal.
              </div>
            </motion.div>
          )}
        </div>

        {/* Google One-Click Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className={`w-full py-2.5 px-4 mb-4 rounded-xl border flex items-center justify-center gap-3 transition-all font-mono text-xs font-bold uppercase tracking-wider ${
            isIron 
              ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white' 
              : 'bg-white/10 hover:bg-white/20 border-matrix-green/30 text-white'
          }`}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          Entrar com Google
        </button>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-white/10"></div>
          <span className="flex-shrink mx-4 text-[10px] uppercase font-mono tracking-widest opacity-50">ou via e-mail</span>
          <div className="flex-grow border-t border-white/10"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-3 rounded-xl text-[11px] font-mono text-center border ${
                isIron ? 'bg-iron-red/10 border-iron-red text-iron-red' : 'bg-red-500/10 border-red-500 text-red-400'
              }`}
            >
              {error}
            </motion.div>
          )}

          {!isLogin && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-1.5"
            >
              <label className={`text-xs uppercase tracking-widest flex items-center gap-2 ${isIron ? 'text-iron-blue' : ''}`}>
                <Cpu size={14} /> Designação / Nome
              </label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full ${isIron ? 'ironman-input' : 'matrix-input'}`} 
                placeholder="Neo / Tony Stark"
                required
              />
            </motion.div>
          )}

          <div className="space-y-1.5">
            <label className={`text-xs uppercase tracking-widest flex items-center gap-2 ${isIron ? 'text-iron-blue' : ''}`}>
              <Mail size={14} /> E-mail
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full ${isIron ? 'ironman-input' : 'matrix-input'}`} 
              placeholder="neo@mastercode.io"
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className={`text-xs uppercase tracking-widest flex items-center gap-2 ${isIron ? 'text-iron-blue' : ''}`}>
                <Lock size={14} /> Chave de Acesso / Senha
              </label>
              {isLogin && (
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email || 'johnatan.quenes@gmail.com');
                    setShowForgotModal(true);
                  }}
                  className="text-[10px] uppercase font-mono tracking-wider opacity-70 hover:opacity-100 hover:underline"
                >
                  Esqueci a senha?
                </button>
              )}
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full ${isIron ? 'ironman-input' : 'matrix-input'}`} 
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-3 text-sm font-bold uppercase tracking-wider ${isIron ? 'ironman-btn' : 'matrix-btn'}`}
          >
            {loading ? 'Processando...' : (isLogin ? 'Iniciar Sessão' : 'Criar Identidade')}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className={`text-xs uppercase tracking-widest transition-colors ${isIron ? 'text-iron-blue/60 hover:text-iron-blue' : 'text-matrix-green/60 hover:text-matrix-green'}`}
          >
            {isLogin ? "Não tem uma identidade? Registre-se aqui" : "Já possui uma identidade? Faça Login"}
          </button>
        </div>

        <div className={`mt-6 pt-4 border-t text-center ${isIron ? 'border-iron-blue/20' : 'border-matrix-green/20'}`}>
          <p className={`text-[11px] ${isIron ? 'text-iron-blue/40 italic' : 'text-matrix-green/40'}`}>
            {isIron ? '"Às vezes você tem que correr antes de aprender a andar."' : '"Há uma diferença entre conhecer o caminho e percorrer o caminho."'}
          </p>
        </div>
      </motion.div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-md p-6 rounded-2xl border ${
                isIron ? 'bg-zinc-950 border-iron-blue text-iron-blue' : 'bg-zinc-950 border-matrix-green text-matrix-green'
              } shadow-2xl`}
            >
              <div className="flex items-center gap-2 mb-3">
                <KeyRound size={22} />
                <h3 className="text-lg font-bold uppercase tracking-wider">Recuperar Chave de Acesso</h3>
              </div>
              <p className="text-xs text-white/70 mb-4 font-mono leading-relaxed">
                Digite o e-mail cadastrado para receber um link de redefinição de senha ou use as credenciais de teste fornecidas.
              </p>

              {resetMsg && (
                <div className={`p-3 rounded-lg mb-4 text-xs font-mono border ${
                  resetMsg.type === 'success' ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-red-950/60 border-red-500 text-red-300'
                }`}>
                  {resetMsg.text}
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-mono tracking-widest block mb-1">
                    E-mail para Redefinição:
                  </label>
                  <input 
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                    placeholder="seuemail@exemplo.com"
                    className={`w-full ${isIron ? 'ironman-input' : 'matrix-input'}`}
                  />
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[10px] text-white/50">Sugestão:</span>
                    <button
                      type="button"
                      onClick={() => setResetEmail('johnatan.quenes@gmail.com')}
                      className="text-[10px] text-emerald-400 underline hover:opacity-80"
                    >
                      johnatan.quenes@gmail.com
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(false);
                      setResetMsg(null);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-mono border border-white/20 text-white/70 hover:text-white"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase ${isIron ? 'ironman-btn' : 'matrix-btn'}`}
                  >
                    {resetLoading ? 'Enviando...' : 'Enviar Link de Redefinição'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

