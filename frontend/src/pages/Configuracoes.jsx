import React from "react";
import { Card } from "../components";

const Configuracoes = () => {
  return (
    <main className="main-content">
      <h2 className="mb-4">Configurações</h2>
      <Card>
        <h3 className="card-title">Preferências</h3>
        <div className="form-group">
          <Input type="checkbox" id="notificacoes" disabled />
          <label htmlFor="notificacoes">Receber notificações de variação</label>
        </div>
        <div className="form-group">
          <Input placeholder="Chave da API" label="Chave Twelve Data" type="text" disabled />
          <small className="text-text-muted">Não foi possível carregar. Verifique o .env.</small>
        </div>
        <div className="form-group">
          <Input placeholder="Atualização automática" label="Intervalo (minutos)" type="number" defaultValue={15} disabled />
        </div>
        <Button variant="secondary" disabled>Salvar alterações</Button>
      </Card>
    </main>
  );
};

export default Configuracoes;

