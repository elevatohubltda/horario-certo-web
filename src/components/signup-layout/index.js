import styled from 'styled-components';

// Visual compartilhado do cadastro (/registro) e do convite (/convite/:token)

// Faixa de quem chega pelo link de uma empresa parceira
export const PartnerBanner = styled.div`
    margin: 0 0 1rem;
    padding: 0.75rem 1rem;
    border-radius: var(--ui-radius-sm);
    background: var(--ui-accent-soft);
    border: 1px solid #f6d49a;
    color: var(--ui-accent-ink);
    font-size: 0.85rem;
    line-height: 1.5;

    strong {
        color: #5c3906;
    }
`;

export const Page = styled.main`
    min-height: 100vh;
    width: 100%;
    box-sizing: border-box;
    padding: 2rem 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
`;

export const Shell = styled.section`
    width: min(1080px, 100%);
    min-height: 640px;
    background: #ffffff;
    border: 1px solid var(--ui-border);
    border-radius: 1.25rem;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    display: grid;
    grid-template-columns: 1fr 1fr;

    @media (max-width: 980px) {
        grid-template-columns: 1fr;
        min-height: auto;
    }
`;

export const StoryPanel = styled.div`
    position: relative;
    padding: 2.4rem;
    background: radial-gradient(circle at 70% 80%, rgba(240, 160, 48, 0.32) 0%, rgba(46, 52, 99, 0.35) 32%, rgba(20, 23, 46, 0.96) 72%),
        linear-gradient(145deg, #2e3463 0%, #1e2240 50%, #14172e 100%);
    color: #eaf3f0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;

    @media (max-width: 980px) {
        min-height: 340px;
  }
`;

export const StoryTitle = styled.h2`
    margin: 0;
    font-size: clamp(2rem, 4vw, 2.7rem);
    line-height: 1.1;
    max-width: 280px;
`;

export const StoryDescription = styled.p`
    margin: 1rem 0 0;
    max-width: 360px;
    color: rgba(232, 234, 246, 0.86);
    line-height: 1.5;
`;

export const StepList = styled.div`
    margin-top: 2.2rem;
    display: grid;
    grid-template-columns: repeat(3, minmax(110px, 1fr));
    gap: 0.8rem;

    @media (max-width: 980px) {
        grid-template-columns: 1fr;
    }
`;

export const StepCard = styled.div`
    border-radius: 0.85rem;
    padding: 0.95rem;
    min-height: 96px;
    border: 1px solid ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.4)' : 'rgba(220, 224, 245, 0.16)')};
    background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.92)' : 'rgba(245, 246, 255, 0.12)')};
    color: ${({ $active }) => ($active ? '#1e2240' : 'rgba(240, 242, 252, 0.92)')};
    display: flex;
    flex-direction: column;
    justify-content: space-between;
`;

export const StepBadge = styled.span`
    width: 24px;
    height: 24px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
    font-weight: 700;
    background: ${({ $active }) => ($active ? '#1e2240' : 'rgba(255, 255, 255, 0.2)')};
    color: ${({ $active }) => ($active ? '#e9f4ef' : '#f4fffc')};
`;

export const StepText = styled.span`
    display: block;
    margin-top: 0.75rem;
    font-size: 0.82rem;
    line-height: 1.3;
`;

export const FormPanel = styled.div`
    padding: 3.1rem 2.3rem;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: center;

    @media (max-width: 980px) {
        padding: 2.2rem 1.3rem;
    }
`;

export const FormTitle = styled.h1`
    margin: 0;
    color: var(--ui-text);
    font-size: 1.9rem;
`;

export const FormSubtitle = styled.p`
    margin: 0.6rem 0 1.5rem;
    color: var(--ui-muted);
    font-size: 0.9rem;
`;

export const Form = styled.form`
    margin: 0;
    padding: 0;
    box-shadow: none;
    background: transparent;
    border-radius: 0;
`;

export const Label = styled.label`
    font-size: 0.8rem;
    color: var(--ui-text-secondary);
    margin: 0 0 0.45rem;
    display: block;
`;

export const Input = styled.input`
    height: 2.8rem;
    width: 100%;
    box-sizing: border-box;
    margin: 0 0 0.95rem;
    padding: 0 0.85rem;
    border-radius: 0.6rem;
    border: 1px solid var(--ui-input-border);
    background: #ffffff;
    color: var(--ui-text);
    font-size: 0.9rem;

    &::placeholder {
        color: #9ca3af;
    }

    &:focus {
        outline: none;
        border-color: var(--ui-primary);
        box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.11);
    }
`;

export const Row = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem;

    @media (max-width: 520px) {
        grid-template-columns: 1fr;
    }
`;

export const Hint = styled.span`
    font-size: 0.76rem;
    color: var(--ui-muted);
    margin-top: -0.45rem;
    margin-bottom: 0.9rem;
    display: block;
`;

export const Divider = styled.div`
    margin: 1.15rem 0;
    border-top: 1px solid var(--ui-border);
`;

export const Actions = styled.div`
    display: flex;
    justify-content: ${({ $step }) => ($step > 0 ? 'space-between' : 'flex-end')};
    align-items: center;
    gap: 0.8rem;
`;

export const GhostButton = styled.button`
    border: none;
    background: transparent;
    color: var(--ui-muted);
    cursor: pointer;
    font-size: 0.88rem;
    font-weight: 600;

    &:hover {
        color: var(--ui-text);
    }
`;

export const SubmitButton = styled.button`
    border: none;
    min-width: 130px;
    height: 2.9rem;
    border-radius: 999px;
    background: var(--ui-primary);
    color: #ffffff;
    font-weight: 600;
    cursor: pointer;

    &:hover {
        background: var(--ui-primary-hover);
    }

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;

export const FooterText = styled.p`
    margin: 1.2rem 0 0;
    color: var(--ui-muted);
    font-size: 0.82rem;
    text-align: center;
`;

export const FooterLink = styled.button`
    border: none;
    background: transparent;
    color: var(--ui-text);
    padding: 0;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }
`;

export const PlanCard = styled.div`
    border: 1px solid ${({ $selected }) => ($selected ? 'var(--ui-primary)' : 'var(--ui-input-border)')};
    border-radius: 0.75rem;
    padding: 0.9rem 1rem;
    background: ${({ $selected }) => ($selected ? 'rgba(17, 24, 39, 0.05)' : '#ffffff')};
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
`;

export const FeatureCheckbox = styled.label`
    display: grid;
    grid-template-columns: 18px 1fr auto;
    align-items: center;
    gap: 0.65rem;
    padding: 0.8rem 1rem;
    border-radius: 0.65rem;
    border: 1px solid ${({ $checked }) => ($checked ? 'rgba(17, 24, 39, 0.27)' : 'var(--ui-border)')};
    background: ${({ $checked }) => ($checked ? 'rgba(17, 24, 39, 0.04)' : '#ffffff')};
    cursor: pointer;
    margin-bottom: 0.45rem;
    color: var(--ui-text-secondary);
    font-size: 0.85rem;
    transition: border-color 0.15s, background 0.15s;

    &:hover {
        border-color: rgba(17, 24, 39, 0.18);
    }

    input {
        appearance: none;
        -webkit-appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 5px;
        border: 1.5px solid ${({ $checked }) => ($checked ? 'var(--ui-primary)' : 'var(--ui-input-border)')};
        background: ${({ $checked }) => ($checked ? 'var(--ui-primary)' : 'transparent')};
        cursor: pointer;
        flex-shrink: 0;
        position: relative;
        transition: background 0.15s, border-color 0.15s;

        &::after {
            content: '';
            display: ${({ $checked }) => ($checked ? 'block' : 'none')};
            position: absolute;
            left: 4px;
            top: 1px;
            width: 5px;
            height: 9px;
            border: 2px solid #ffffff;
            border-top: none;
            border-left: none;
            transform: rotate(45deg);
        }
    }
`;

export const PriceSummary = styled.div`
    margin-top: 1rem;
    padding: 1rem;
    border-radius: 0.75rem;
    background: rgba(17, 24, 39, 0.04);
    border: 1px solid rgba(17, 24, 39, 0.15);
`;

export const ErrorHint = styled.span`
    font-size: 0.76rem;
    color: #ef4444;
    margin-top: -0.45rem;
    margin-bottom: 0.9rem;
    display: block;
`;

export const TrialBadge = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    background: rgba(17, 24, 39, 0.09);
    color: var(--ui-primary);
    border-radius: 999px;
    padding: 0.3rem 0.75rem;
    font-size: 0.8rem;
    font-weight: 600;
    margin-bottom: 0.6rem;
`;
