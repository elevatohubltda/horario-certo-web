import Cookies from 'js-cookie';
import { format, parse } from 'date-fns';
import { getFeaturesByCompany } from '../services/endpoints/plans';
import { isMobileApp } from '../services/api';
import { markPanelSession, setSecureCookie } from './auth';

// Guarda no navegador o que o painel precisa depois do POST /auth (usado pelo Login e pelo aceite do convite)
export async function startPanelSession(data) {
    const expirationDate = parse(data.expirationDate, 'HH:mm:ss dd/MM/yyyy', new Date());
    const companyUrl = data.companyUrl;

    // Os cookies da sessão vencem junto com o token (60 min no navegador, 7 dias no app).
    const cookieExpiry = expirationDate;
    // No navegador o token já chegou como cookie httpOnly (Set-Cookie do
    // backend) — só o app mobile precisa do cookie legível por JS, pois
    // monta o header Authorization manualmente.
    if (isMobileApp()) {
        setSecureCookie("token", data.token, { expires: cookieExpiry });
    }
    setSecureCookie("expirationDate", format(expirationDate, "yyyy-MM-dd'T'HH:mm:ss"), { expires: cookieExpiry });
    setSecureCookie("userRole", data.role || "USER", { expires: cookieExpiry });
    if (data.professionalId) {
        setSecureCookie("professionalId", String(data.professionalId), { expires: cookieExpiry });
    } else {
        Cookies.remove("professionalId");
    }

    if (companyUrl) {
        setSecureCookie("companyUrl", companyUrl, { expires: cookieExpiry });
        try {
            const featuresRes = await getFeaturesByCompany(companyUrl);
            if (featuresRes.status === 200) {
                setSecureCookie("companyFeatures", JSON.stringify(featuresRes.data), { expires: cookieExpiry });
            }
        } catch {
            setSecureCookie("companyFeatures", "[]", { expires: cookieExpiry });
        }
    }

    markPanelSession();
}
