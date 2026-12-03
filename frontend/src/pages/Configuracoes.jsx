import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Input } from '../components';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService, marketService } from '../services/endpoints';

const Configuracoes = () => {
  const { user, refreshUser, logout } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [providerStatus, setProviderStatus] = useState(null);

  useEffect(() => {
    setName(user?.name || '');
  }, [user]);

  useEffect(() => {
    marketService
      .status()
      .then(setProviderStatus)
      .catch(() => setProviderStatus({ provider: 'twelve_data', available: false }));
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authService.updateProfile({ name });
      await refreshUser();
      toast.success('Perfil atualizado.');
    } catch (err) {
      toast.error(err.message || 'Falha ao atualizar perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await authService.changePassword(passwords);
      toast.success('Senha alterada. Faça login novamente.');
      logout();
    } catch (err) {
      toast.error(err.message || 'Falha ao alterar senha.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="stack">
      <Card title="Perfil do Usuário" subtitle={`Organização: ${user?.organizationName || 'Data Plus'}`}>
        <form onSubmit={handleSaveProfile}>
          <Input
            id="cfg-name"
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            id="cfg-email"
            label="E-mail"
            value={user?.email || ''}
            disabled
          />
          <Button type="submit" disabled={savingProfile}>
            {savingProfile ? 'Salvando...' : 'Salvar Perfil'}
          </Button>
        </form>
      </Card>

      <Card title="Segurança" subtitle="Alteração de senha de acesso">
        <form onSubmit={handleChangePassword}>
          <Input
            id="cfg-curr-pw"
            label="Senha atual"
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            required
          />
          <Input
            id="cfg-new-pw"
            label="Nova senha (mínimo 8 caracteres)"
            type="password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            required
          />
          <Button type="submit" variant="secondary" disabled={savingPassword}>
            {savingPassword ? 'Alterando...' : 'Alterar Senha'}
          </Button>
        </form>
      </Card>

      <Card title="Integração Financeira" subtitle="Provedor de dados de mercado">
        <div className="row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div><strong>Provedor:</strong> {providerStatus?.provider || 'twelve_data'}</div>
            <div className="muted">Sincronização automática configurada a cada 15 minutos (America/Sao_Paulo).</div>
          </div>
          <Badge variant={providerStatus?.available ? 'success' : 'neutral'}>
            {providerStatus?.available ? 'Conectado' : 'Modo Demonstração'}
          </Badge>
        </div>
      </Card>
    </div>
  );
};

export default Configuracoes;
