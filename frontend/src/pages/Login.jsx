import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Card, Input } from '../components';

const Login = () => {
  const { login, demoLogin, register } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    organizationName: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
        toast.success('Login realizado com sucesso.');
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          organizationName: form.organizationName,
        });
        toast.success('Conta criada com sucesso.');
      }
    } catch (err) {
      setError(err.message || 'Falha na autenticação.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin();
      toast.success('Conectado com a conta demonstrativa.');
    } catch (err) {
      setError(err.message || 'Não foi possível entrar na conta demo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-screen">
      <Card className="login-card">
        <div className="row" style={{ alignItems: 'center', marginBottom: 14 }}>
          <div className="brand-mark">DP</div>
          <div>
            <div className="card-title" style={{ fontSize: 18 }}>DataPulse Finance</div>
            <div className="card-subtitle">
              {mode === 'login'
                ? 'Acesse sua conta de análise e monitoramento'
                : 'Crie sua organização e conta gratuita'}
            </div>
          </div>
        </div>

        <div className="banner" style={{ marginBottom: 16 }}>
          Plataforma educacional e demonstrativa. Não realiza operações financeiras reais.
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <Input
                id="name"
                label="Nome completo"
                placeholder="Seu nome"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                id="organizationName"
                label="Organização"
                placeholder="Nome da equipe ou empresa"
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                required
              />
            </>
          )}

          <Input
            id="email"
            type="email"
            label="E-mail"
            placeholder="voce@empresa.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <Input
            id="password"
            type="password"
            label="Senha"
            placeholder="Mínimo 8 caracteres"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          {error && <p className="error-text">{error}</p>}

          <div className="stack" style={{ marginTop: 14 }}>
            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
            </Button>

            {mode === 'login' && (
              <Button
                variant="secondary"
                fullWidth
                disabled={submitting}
                onClick={handleDemoLogin}
              >
                Entrar com conta demo
              </Button>
            )}

            <Button
              variant="ghost"
              fullWidth
              disabled={submitting}
              onClick={() => {
                setError('');
                setMode(mode === 'login' ? 'register' : 'login');
              }}
            >
              {mode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tenho conta? Entrar'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Login;
