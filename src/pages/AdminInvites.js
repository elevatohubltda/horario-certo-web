import React, { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import { Ban, Copy, History, MessageCircle, Plus, RefreshCw } from "lucide-react";
import {
  AdminLayout,
  Badge,
  Button,
  Field,
  FieldHint,
  Input,
  Message,
  Modal,
  Muted,
  Notice,
  Select,
  Table,
  TableCard,
  errorMessage,
  formatDate,
  formatMoney,
} from "../components/admin";
import {
  createSignupInvite,
  getSignupInvites,
  resendSignupInvite,
  revokeSignupInvite,
  sendSignupInviteWhatsApp,
} from "../services/endpoints/admin";
import { getPublicSubscriptionPlans } from "../services/endpoints/payment";
import { formataNumeroTelefone } from "../util/format";
import { isValidEmail } from "../util/validate";

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  color: #374151;
  cursor: pointer;
`;

const RowActions = styled.div`
  display: flex;
  gap: 0.4rem;
  justify-content: flex-end;
  flex-wrap: wrap;
`;

const LinkBox = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;

  input {
    flex: 1;
    font-family: monospace;
    font-size: 0.8rem;
  }

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const EventList = styled.ul`
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.85rem;
  line-height: 1.7;
  color: var(--ui-text-secondary);
`;

const EMPTY_FORM = {
  companyName: "",
  whatsapp: "",
  instagram: "",
  url: "",
  email: "",
  plan: "",
  extras: [],
  discountCode: "",
};

const STATUS = {
  PENDING: { label: "Pendente", tone: "yellow" },
  ACCEPTED: { label: "Aceito", tone: "green" },
  EXPIRED: { label: "Expirado", tone: "gray" },
  REVOKED: { label: "Revogado", tone: "red" },
};

const EVENT_LABELS = {
  CREATED: "Convite criado",
  LINK_REGENERATED: "Novo link gerado (o anterior deixou de valer)",
  SENT_WHATSAPP: "Enviado pelo WhatsApp",
  REVOKED: "Convite revogado",
  ACCEPTED: "Cadastro concluído pelo cliente",
};

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "-";

function AdminInvites() {
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [plans, setPlans] = useState([]);
  const [extraFeatures, setExtraFeatures] = useState([]);

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  // Link recém-gerado: { invite, token, link }. Só existe agora; o servidor guarda apenas o hash.
  const [generated, setGenerated] = useState(null);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSignupInvites();
      setInvites(res.data || []);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Não foi possível carregar os convites."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    getPublicSubscriptionPlans()
      .then((res) => {
        setPlans(res.data.plans ?? []);
        setExtraFeatures(res.data.extraFeatures ?? []);
      })
      .catch(() => toast.error("Não foi possível carregar os planos."));
  }, [load]);

  const openNew = () => setForm({ ...EMPTY_FORM, plan: plans[0]?.name || "" });

  const toggleExtra = (name) =>
    setForm((prev) => ({
      ...prev,
      extras: prev.extras.includes(name) ? prev.extras.filter((e) => e !== name) : [...prev.extras, name],
    }));

  const handleCreate = async () => {
    if (!form.companyName.trim() || !form.url) return toast.error("Preencha o nome e o link da empresa.");
    if (form.whatsapp.replace(/\D/g, "").length < 10) return toast.error("Informe o WhatsApp com DDD.");
    if (!isValidEmail(form.email.trim())) return toast.error("Informe um e-mail de cobrança válido.");
    if (!form.plan) return toast.error("Escolha o plano.");

    setSaving(true);
    try {
      const res = await createSignupInvite({
        ...form,
        whatsapp: form.whatsapp.replace(/\D/g, ""),
        email: form.email.trim(),
        discountCode: form.discountCode.trim() || null,
      });
      setForm(null);
      setGenerated(res.data);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível criar o convite."));
    } finally {
      setSaving(false);
    }
  };

  const handleResend = async (invite) => {
    if (!window.confirm(`Gerar um novo link para ${invite.companyName}? O link anterior deixa de funcionar.`)) return;
    try {
      const res = await resendSignupInvite(invite.id);
      setGenerated(res.data);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível gerar um novo link."));
    }
  };

  const handleRevoke = async (invite) => {
    if (!window.confirm(`Revogar o convite de ${invite.companyName}? O link deixa de funcionar.`)) return;
    try {
      await revokeSignupInvite(invite.id);
      toast.success("Convite revogado.");
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível revogar o convite."));
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generated.link);
      toast.success("Link copiado.");
    } catch {
      toast.error("Não foi possível copiar. Selecione o link e copie manualmente.");
    }
  };

  const handleSendWhatsApp = async () => {
    setSending(true);
    try {
      await sendSignupInviteWhatsApp(generated.invite.id, generated.token);
      toast.success(`Convite enviado para ${formataNumeroTelefone(generated.invite.whatsapp || "")}.`);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível enviar pelo WhatsApp."));
    } finally {
      setSending(false);
    }
  };

  const selectedPlan = plans.find((p) => p.name === form?.plan);

  return (
    <AdminLayout
      title="Convites de cadastro"
      subtitle="Crie a conta de um novo cliente com os dados da empresa já preenchidos. O cliente confirma, informa CPF/CNPJ e cria a própria senha."
      actions={
        <Button onClick={openNew}>
          <Plus size={16} /> Novo convite
        </Button>
      }
    >
      {loading && <Message>Carregando...</Message>}
      {!loading && error && <Message>{error}</Message>}
      {!loading && !error && invites.length === 0 && <Message>Nenhum convite criado ainda.</Message>}

      {!loading && !error && invites.length > 0 && (
        <TableCard>
          <Table $minWidth="980px">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Plano</th>
                <th>Status</th>
                <th>Criado</th>
                <th>Validade</th>
                <th>Enviado</th>
                <th>Aceito</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {invites.map((invite) => {
                const status = STATUS[invite.status] || STATUS.PENDING;
                const canResend = invite.status === "PENDING" || invite.status === "EXPIRED";
                return (
                  <tr key={invite.id}>
                    <td>
                      <strong>{invite.companyName}</strong>
                      <Muted>/{invite.url}</Muted>
                    </td>
                    <td>
                      {invite.plan}
                      {invite.discountCode && <Muted>Cupom {invite.discountCode}</Muted>}
                    </td>
                    <td>
                      <Badge $tone={status.tone}>{status.label}</Badge>
                    </td>
                    <td>
                      {formatDate(invite.createdAt)}
                      <Muted>por {invite.createdBy}</Muted>
                    </td>
                    <td>{invite.status === "ACCEPTED" ? "-" : formatDate(invite.expiresAt)}</td>
                    <td>{formatDate(invite.sentAt)}</td>
                    <td>{formatDate(invite.acceptedAt)}</td>
                    <td>
                      <RowActions>
                        <Button $variant="outline" onClick={() => setHistory(invite)} aria-label={`Histórico de ${invite.companyName}`}>
                          <History size={14} />
                        </Button>
                        {canResend && (
                          <Button $variant="outline" onClick={() => handleResend(invite)}>
                            <RefreshCw size={14} /> Reenviar
                          </Button>
                        )}
                        {canResend && (
                          <Button $variant="outline" onClick={() => handleRevoke(invite)}>
                            <Ban size={14} /> Revogar
                          </Button>
                        )}
                      </RowActions>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableCard>
      )}

      <Modal
        open={Boolean(form)}
        title="Novo convite"
        onClose={() => !saving && setForm(null)}
        footer={
          <>
            <Button $variant="outline" onClick={() => setForm(null)} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? "Criando..." : "Criar convite"}
            </Button>
          </>
        }
      >
        {form && (
          <>
            <Notice>CPF/CNPJ e senha não são pedidos aqui: o próprio cliente informa ao abrir o link.</Notice>
            <Field>
              Nome da empresa
              <Input
                value={form.companyName}
                placeholder="ex: Studio Beleza"
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </Field>
            <FormRow>
              <Field>
                WhatsApp
                <Input
                  value={formataNumeroTelefone(form.whatsapp)}
                  placeholder="(00) 00000-0000"
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                />
              </Field>
              <Field>
                Instagram (opcional)
                <Input
                  value={form.instagram}
                  placeholder="usuario"
                  onChange={(e) =>
                    setForm({ ...form, instagram: e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 30) })
                  }
                />
              </Field>
            </FormRow>
            <Field>
              Link da empresa
              <Input
                value={form.url}
                placeholder="nomedaempresa"
                onChange={(e) => setForm({ ...form, url: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "") })}
              />
              <FieldHint>horariocerto.elevatohub.com.br/{form.url}</FieldHint>
            </Field>
            <Field>
              E-mail de cobrança
              <Input
                type="email"
                value={form.email}
                placeholder="contato@empresa.com"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field>
              Plano
              <Select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.name}>
                    {plan.name} ({formatMoney(plan.price)}/mês)
                  </option>
                ))}
              </Select>
              {selectedPlan?.founder && <FieldHint>No plano Fundador o WhatsApp já funciona durante o teste grátis.</FieldHint>}
            </Field>
            {extraFeatures.length > 0 && (
              <Field as="div">
                Recursos adicionais (opcional)
                {extraFeatures.map((feature) => (
                  <CheckboxLabel key={feature.id}>
                    <input
                      type="checkbox"
                      checked={form.extras.includes(feature.name)}
                      onChange={() => toggleExtra(feature.name)}
                    />
                    {feature.name} (+ {formatMoney(feature.price)}/mês)
                  </CheckboxLabel>
                ))}
              </Field>
            )}
            <Field>
              Código de desconto (opcional)
              <Input
                value={form.discountCode}
                placeholder="ex: BLACKFRIDAY"
                maxLength={50}
                onChange={(e) => setForm({ ...form, discountCode: e.target.value.toUpperCase() })}
              />
            </Field>
          </>
        )}
      </Modal>

      <Modal
        open={Boolean(generated)}
        title="Link do convite"
        onClose={() => setGenerated(null)}
        footer={
          <Button $variant="outline" onClick={() => setGenerated(null)}>
            Fechar
          </Button>
        }
      >
        {generated && (
          <>
            <Muted>
              Convite de <strong>{generated.invite.companyName}</strong>, válido até{" "}
              {formatDateTime(generated.invite.expiresAt)} e de uso único.
            </Muted>
            <LinkBox>
              <Input readOnly value={generated.link} onFocus={(e) => e.target.select()} />
              <Button $variant="outline" onClick={handleCopy}>
                <Copy size={14} /> Copiar
              </Button>
              <Button onClick={handleSendWhatsApp} disabled={sending || !generated.invite.whatsapp}>
                <MessageCircle size={14} /> {sending ? "Enviando..." : "Enviar no WhatsApp"}
              </Button>
            </LinkBox>
            <Notice>
              Por segurança o link só aparece agora. Se ele se perder, use "Reenviar" na lista para gerar outro (o anterior
              deixa de valer).
            </Notice>
          </>
        )}
      </Modal>

      <Modal
        open={Boolean(history)}
        title={history ? `Histórico: ${history.companyName}` : ""}
        onClose={() => setHistory(null)}
        footer={
          <Button $variant="outline" onClick={() => setHistory(null)}>
            Fechar
          </Button>
        }
      >
        {history && (
          <>
            <Muted>
              {history.email} · {formataNumeroTelefone(history.whatsapp || "")}
              {history.extras?.length > 0 && <> · Extras: {history.extras.join(", ")}</>}
            </Muted>
            {history.events?.length ? (
              <EventList>
                {history.events.map((event, i) => (
                  <li key={i}>
                    {formatDateTime(event.createdAt)}: {EVENT_LABELS[event.event] || event.event}
                    {event.actor && <> ({event.actor})</>}
                    {event.ip && <> · IP {event.ip}</>}
                  </li>
                ))}
              </EventList>
            ) : (
              <Muted>Sem registros.</Muted>
            )}
          </>
        )}
      </Modal>
    </AdminLayout>
  );
}

export default AdminInvites;
