import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import styled from 'styled-components';
import { login } from '../services/endpoints/auth';
import { acceptInvite, getInvite } from '../services/endpoints/invite';
import { formatCpfCnpj, formataNumeroTelefone } from '../util/format';
import { isValidCpfOrCnpj, isValidEmail } from '../util/validate';
import { homePath } from '../util/auth';
import { startPanelSession } from '../util/panelSession';
import { recordConsent } from '../components/cookie-consent';
import {
    Actions, Divider, ErrorHint, Form, FormPanel, FormSubtitle, FormTitle, GhostButton, Hint, Input, Label,
    Page, PartnerBanner, PriceSummary, Row, Shell, StepBadge, StepCard, StepList, StepText, StoryDescription,
    StoryPanel, StoryTitle, SubmitButton, TrialBadge
} from '../components/signup-layout';

const SUPPORT_EMAIL = 'elevatohubltda@gmail.com';
const TRIAL_DAYS = 14;

// Mensagem amigável para link que não vale mais
const UNAVAILABLE = {
    EXPIRED: {
        title: 'Este convite expirou',
        text: 'Os convites valem por 7 dias. Peça um novo link para a nossa equipe e conclua o cadastro em poucos minutos.'
    },
    ACCEPTED: {
        title: 'Este convite já foi usado',
        text: 'O cadastro desta empresa já foi concluído. Se foi você, é só entrar com o usuário e a senha que criou.'
    },
    REVOKED: {
        title: 'Este convite foi cancelado',
        text: 'Este link não vale mais. Fale com a nossa equipe para receber um novo convite.'
    },
    NOT_FOUND: {
        title: 'Convite não encontrado',
        text: 'Confira se o link foi copiado inteiro. Se o problema continuar, fale com a nossa equipe.'
    },
    TOO_MANY: {
        title: 'Muitas tentativas',
        text: 'Aguarde alguns minutos e abra o link de novo.'
    },
    ERROR: {
        title: 'Não foi possível abrir o convite',
        text: 'Verifique sua conexão e tente de novo em instantes.'
    }
};

const TermsCheck = styled.label`
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
    margin: 0.25rem 0 0.4rem;
    font-size: 0.82rem;
    line-height: 1.45;
    color: var(--ui-text-secondary);
    cursor: pointer;

    input {
        margin-top: 0.15rem;
        width: 16px;
        height: 16px;
        flex-shrink: 0;
        accent-color: var(--ui-primary);
    }

    a {
        color: var(--ui-text);
        font-weight: 600;
    }
`;

const SummaryLine = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    font-size: 0.84rem;
    color: var(--ui-muted);
    margin-bottom: 0.35rem;

    strong {
        color: var(--ui-text);
    }
`;

const ReadOnlyNote = styled.span`
    display: block;
    font-size: 0.75rem;
    color: var(--ui-muted);
    margin-top: 0.5rem;
`;

const SupportBox = styled.div`
    margin-top: 1.25rem;
    padding: 0.9rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--ui-border);
    background: #f9fafb;
    font-size: 0.86rem;
    color: var(--ui-text-secondary);
    line-height: 1.5;

    a {
        color: var(--ui-text);
        font-weight: 600;
    }
`;

const money = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Respostas de erro chegam como texto ou como { reason, message }
const responseMessage = (err, fallback) => {
    const data = err?.response?.data;
    if (typeof data === 'string' && data) return data;
    return data?.message || fallback;
};

const unavailableReason = (err) => {
    const status = err?.response?.status;
    if (status === 410) return err.response.data?.reason || 'NOT_FOUND';
    if (status === 404) return 'NOT_FOUND';
    if (status === 429) return 'TOO_MANY';
    return 'ERROR';
};

function priceSummary(invite) {
    const extrasTotal = invite.extras.reduce((sum, e) => sum + Number(e.price), 0);
    const subtotal = Number(invite.planPrice) + extrasTotal;
    const discount = invite.discount;
    let off = 0;
    if (discount?.discountType === 'PERCENTAGE') off = subtotal * (Number(discount.discountValue) / 100);
    if (discount?.discountType === 'FIXED') off = Math.min(Number(discount.discountValue), subtotal);
    return { subtotal, off, total: Math.max(0, subtotal - off), firstMonthFree: discount?.discountType === 'FIRST_MONTH_FREE' };
}

function Invite() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [isMobileViewport, setIsMobileViewport] = useState(window.innerWidth <= 768);

    const [invite, setInvite] = useState(null);
    const [unavailable, setUnavailable] = useState(null);
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);

    const [companyData, setCompanyData] = useState({ companyName: '', whatsapp: '', instagram: '', url: '', email: '' });
    const [access, setAccess] = useState({ cpfCnpj: '', username: '', password: '', confirm: '', acceptTerms: false });
    const [emailError, setEmailError] = useState('');
    const [cpfCnpjError, setCpfCnpjError] = useState('');

    useEffect(() => {
        getInvite(token)
            .then((res) => {
                const data = res.data;
                setInvite(data);
                setCompanyData({
                    companyName: data.companyName || '',
                    whatsapp: data.whatsapp || '',
                    instagram: data.instagram || '',
                    url: data.url || '',
                    email: data.email || ''
                });
            })
            .catch((err) => setUnavailable(unavailableReason(err)));
    }, [token]);

    useEffect(() => {
        const handleResize = () => setIsMobileViewport(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const trialEndDate = (() => {
        const d = new Date();
        d.setDate(d.getDate() + TRIAL_DAYS);
        return d.toLocaleDateString('pt-BR');
    })();

    const handleNext = () => {
        if (!companyData.companyName.trim() || !companyData.url) {
            toast.error('Preencha o nome e o link da empresa');
            return;
        }
        if (companyData.whatsapp.replace(/\D/g, '').length < 10) {
            toast.error('Informe um WhatsApp válido com DDD');
            return;
        }
        if (!isValidEmail(companyData.email)) {
            setEmailError('Informe um e-mail válido');
            toast.error('Informe um e-mail válido');
            return;
        }
        setEmailError('');
        setStep(1);
    };

    const handleSubmit = async () => {
        if (!isValidCpfOrCnpj(access.cpfCnpj)) {
            setCpfCnpjError('CPF ou CNPJ inválido');
            toast.error('Informe um CPF ou CNPJ válido');
            return;
        }
        if (!access.username || !access.password || access.password !== access.confirm) {
            toast.error('Preencha usuário e senha corretamente!');
            return;
        }
        if (!access.acceptTerms) {
            toast.error('Para continuar, aceite os Termos de Uso e a Política de Privacidade');
            return;
        }

        setLoading(true);
        try {
            const res = await acceptInvite(token, {
                ...companyData,
                whatsapp: companyData.whatsapp.replace(/\D/g, ''),
                cpfCnpj: access.cpfCnpj,
                username: access.username,
                password: access.password,
                acceptTerms: true
            });
            recordConsent();

            // Login automático com o usuário e a senha que o cliente acabou de criar
            try {
                const loginRes = await login({ username: res.data.username, password: access.password });
                await startPanelSession(loginRes.data);
                navigate(homePath(), { replace: true });
            } catch {
                toast.success('Cadastro concluído! Entre com seu usuário e senha.');
                navigate('/login', { replace: true });
            }
        } catch (err) {
            if (err?.response?.status === 410) {
                setUnavailable(unavailableReason(err));
            } else {
                toast.error(responseMessage(err, 'Não foi possível concluir o cadastro. Tente novamente.'));
            }
        } finally {
            setLoading(false);
        }
    };

    const summary = invite ? priceSummary(invite) : null;
    const unavailableInfo = unavailable ? UNAVAILABLE[unavailable] || UNAVAILABLE.NOT_FOUND : null;

    return (
        <Page>
            <Shell>
                <StoryPanel>
                    <StoryTitle>Seu cadastro está quase pronto</StoryTitle>
                    <StoryDescription>
                        Nossa equipe já preencheu os dados do seu estabelecimento. Confira, informe seu CPF ou CNPJ e crie seu acesso.
                    </StoryDescription>

                    <StepList>
                        <StepCard $active={step === 0}>
                            <StepBadge $active={step === 0}>1</StepBadge>
                            <StepText>Confira os dados da empresa</StepText>
                        </StepCard>
                        <StepCard $active={step === 1}>
                            <StepBadge $active={step === 1}>2</StepBadge>
                            <StepText>Informe CPF/CNPJ e crie seu acesso</StepText>
                        </StepCard>
                        <StepCard $active={false}>
                            <StepBadge $active={false}>3</StepBadge>
                            <StepText>Comece a usar seu painel</StepText>
                        </StepCard>
                    </StepList>
                </StoryPanel>

                <FormPanel>
                    {unavailableInfo && (
                        <>
                            <FormTitle>{unavailableInfo.title}</FormTitle>
                            <FormSubtitle>{unavailableInfo.text}</FormSubtitle>
                            <SupportBox>
                                Precisa de ajuda? Escreva para{' '}
                                <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
                            </SupportBox>
                            <Divider />
                            <Actions $step={1}>
                                <GhostButton type="button" onClick={() => navigate('/')}>Conhecer o Horário Certo</GhostButton>
                                <SubmitButton type="button" onClick={() => navigate('/login')}>Fazer login</SubmitButton>
                            </Actions>
                        </>
                    )}

                    {!unavailableInfo && !invite && <FormSubtitle>Carregando seu convite...</FormSubtitle>}

                    {!unavailableInfo && invite && (
                        <>
                            <FormTitle>Concluir cadastro</FormTitle>
                            <FormSubtitle>
                                Convite válido até {new Date(invite.expiresAt).toLocaleDateString('pt-BR')}.
                            </FormSubtitle>

                            {invite.discount && (
                                <PartnerBanner>
                                    {invite.discount.partnerName ? <><strong>Indicação de {invite.discount.partnerName}.</strong> </> : null}
                                    Cupom <strong>{invite.discount.code}</strong> aplicado: {invite.discount.displayText}.
                                </PartnerBanner>
                            )}
                            {invite.discountProblem && <PartnerBanner>{invite.discountProblem}</PartnerBanner>}

                            <Form onSubmit={(e) => e.preventDefault()}>
                                {step === 0 && (
                                    <>
                                        <Label htmlFor="invite-company-name">Nome da empresa</Label>
                                        <Input
                                            id="invite-company-name"
                                            value={companyData.companyName}
                                            onChange={(e) => setCompanyData((prev) => ({ ...prev, companyName: e.target.value }))}
                                        />

                                        <Row>
                                            <div>
                                                <Label htmlFor="invite-whatsapp">Whatsapp</Label>
                                                <Input
                                                    id="invite-whatsapp"
                                                    placeholder="(00) 00000-0000"
                                                    value={formataNumeroTelefone(companyData.whatsapp)}
                                                    onChange={(e) => setCompanyData((prev) => ({ ...prev, whatsapp: e.target.value }))}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="invite-instagram">Instagram</Label>
                                                <Input
                                                    id="invite-instagram"
                                                    placeholder="usuario"
                                                    value={companyData.instagram}
                                                    onChange={(e) => {
                                                        const value = e.target.value.toLowerCase()
                                                            .replace(/[^a-z0-9._]/g, '').replace(/\.{2,}/g, '.')
                                                            .replace(/^\./, '').slice(0, 30);
                                                        setCompanyData((prev) => ({ ...prev, instagram: value }));
                                                    }}
                                                />
                                            </div>
                                        </Row>

                                        <Label htmlFor="invite-url">Link da empresa</Label>
                                        <Input
                                            id="invite-url"
                                            value={companyData.url}
                                            onChange={(e) => {
                                                const value = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
                                                setCompanyData((prev) => ({ ...prev, url: value }));
                                            }}
                                        />
                                        <Hint>horariocerto.elevatohub.com.br/{companyData.url}</Hint>

                                        <Label htmlFor="invite-email">E-mail para cobrança</Label>
                                        <Input
                                            id="invite-email"
                                            type="email"
                                            value={companyData.email}
                                            onChange={(e) => {
                                                setEmailError('');
                                                setCompanyData((prev) => ({ ...prev, email: e.target.value }));
                                            }}
                                            style={emailError ? { borderColor: '#ef4444' } : {}}
                                        />
                                        {emailError && <ErrorHint>{emailError}</ErrorHint>}

                                        <PriceSummary>
                                            <TrialBadge>🎁 {TRIAL_DAYS} dias grátis a partir de hoje</TrialBadge>
                                            <SummaryLine>
                                                <span>Plano <strong>{invite.plan}</strong></span>
                                                <span>{money(invite.planPrice)}/mês</span>
                                            </SummaryLine>
                                            {invite.extras.map((extra) => (
                                                <SummaryLine key={extra.name}>
                                                    <span>{extra.name}</span>
                                                    <span>+ {money(extra.price)}/mês</span>
                                                </SummaryLine>
                                            ))}
                                            {summary.off > 0 && (
                                                <SummaryLine>
                                                    <span>Desconto ({invite.discount.code})</span>
                                                    <span>− {money(summary.off)}</span>
                                                </SummaryLine>
                                            )}
                                            <SummaryLine style={{ borderTop: '1px solid var(--ui-border)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                                                <span>
                                                    {summary.firstMonthFree ? 'Total mensal a partir da 2ª mensalidade' : 'Total mensal após o teste'}
                                                </span>
                                                <strong>{money(summary.total)}</strong>
                                            </SummaryLine>
                                            <ReadOnlyNote>
                                                {summary.firstMonthFree
                                                    ? <>Primeira mensalidade grátis; o primeiro pagamento fica para um mês depois de {trialEndDate}. </>
                                                    : <>Primeiro pagamento em {trialEndDate}. </>}
                                                O plano foi combinado com a nossa equipe; para trocar, fale com o suporte ou altere depois no painel.
                                            </ReadOnlyNote>
                                        </PriceSummary>
                                    </>
                                )}

                                {step === 1 && (
                                    <>
                                        <Label htmlFor="invite-cpfcnpj">CPF / CNPJ</Label>
                                        <Input
                                            id="invite-cpfcnpj"
                                            placeholder="000.000.000-00 ou 00.000.000/0001-00"
                                            autoComplete="off"
                                            value={formatCpfCnpj(access.cpfCnpj)}
                                            onChange={(e) => {
                                                setCpfCnpjError('');
                                                const digits = e.target.value.replace(/\D/g, '').slice(0, 14);
                                                setAccess((prev) => ({ ...prev, cpfCnpj: digits }));
                                            }}
                                            onBlur={() => {
                                                if (access.cpfCnpj && !isValidCpfOrCnpj(access.cpfCnpj)) setCpfCnpjError('CPF ou CNPJ inválido');
                                            }}
                                            style={cpfCnpjError ? { borderColor: '#ef4444' } : {}}
                                        />
                                        {cpfCnpjError && <ErrorHint>{cpfCnpjError}</ErrorHint>}

                                        <Label htmlFor="invite-username">Usuário</Label>
                                        <Input
                                            id="invite-username"
                                            placeholder="ex: studiobella"
                                            autoComplete="username"
                                            value={access.username}
                                            onChange={(e) => {
                                                const value = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
                                                setAccess((prev) => ({ ...prev, username: value }));
                                            }}
                                        />

                                        <Label htmlFor="invite-password">Senha</Label>
                                        <Input
                                            id="invite-password"
                                            type="password"
                                            autoComplete="new-password"
                                            placeholder="Digite uma senha segura"
                                            value={access.password}
                                            onChange={(e) => setAccess((prev) => ({ ...prev, password: e.target.value }))}
                                        />

                                        <Label htmlFor="invite-password-confirm">Confirmar senha</Label>
                                        <Input
                                            id="invite-password-confirm"
                                            type="password"
                                            autoComplete="new-password"
                                            placeholder="Repita sua senha"
                                            value={access.confirm}
                                            onChange={(e) => setAccess((prev) => ({ ...prev, confirm: e.target.value }))}
                                        />

                                        <TermsCheck>
                                            <input
                                                type="checkbox"
                                                checked={access.acceptTerms}
                                                onChange={(e) => setAccess((prev) => ({ ...prev, acceptTerms: e.target.checked }))}
                                            />
                                            <span>
                                                Li e aceito os{' '}
                                                <a href="/termos-de-uso" target="_blank" rel="noopener noreferrer">Termos de Uso e a Política de Privacidade</a>.
                                            </span>
                                        </TermsCheck>
                                    </>
                                )}

                                <Divider />

                                <Actions $step={step}>
                                    {step > 0 && !loading && (
                                        <GhostButton type="button" onClick={() => setStep(0)}>Voltar</GhostButton>
                                    )}
                                    <SubmitButton
                                        type="button"
                                        disabled={loading}
                                        onClick={step === 0 ? handleNext : handleSubmit}
                                    >
                                        {loading ? 'Processando...' : step === 0 ? 'Avançar' : 'Concluir cadastro'}
                                    </SubmitButton>
                                </Actions>
                            </Form>
                        </>
                    )}
                </FormPanel>
            </Shell>

            <ToastContainer
                position={isMobileViewport ? 'bottom-center' : 'top-right'}
                autoClose={3000}
                style={isMobileViewport ? { margin: '0 5% 1rem 5%', width: '90%' } : undefined}
            />
        </Page>
    );
}

export default Invite;
