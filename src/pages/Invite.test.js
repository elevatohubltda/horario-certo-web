import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Invite from "./Invite";
import { acceptInvite, getInvite } from "../services/endpoints/invite";
import { login } from "../services/endpoints/auth";
import { startPanelSession } from "../util/panelSession";

jest.mock("../services/endpoints/invite", () => ({ getInvite: jest.fn(), acceptInvite: jest.fn() }));
jest.mock("../services/endpoints/auth", () => ({ login: jest.fn() }));
jest.mock("../util/panelSession", () => ({ startPanelSession: jest.fn() }));

const INVITE = {
  companyName: "Studio Bella",
  whatsapp: "37999998888",
  instagram: "studiobella",
  url: "studiobella",
  email: "contato@bella.com",
  plan: "SOLO",
  planPrice: 79.9,
  founder: false,
  extras: [],
  discount: null,
  discountProblem: null,
  expiresAt: "2026-12-07T10:00:00",
};

const openInvite = () =>
  render(
    <MemoryRouter initialEntries={["/convite/abc123"]}>
      <Routes>
        <Route path="/convite/:token" element={<Invite />} />
        <Route path="/dashboard" element={<div>painel do dono</div>} />
      </Routes>
    </MemoryRouter>
  );

const goToAccessStep = async () => {
  expect(await screen.findByDisplayValue("Studio Bella")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Avançar" }));
};

const fillAccess = (cpf) => {
  fireEvent.change(screen.getByLabelText("CPF / CNPJ"), { target: { value: cpf } });
  fireEvent.change(screen.getByLabelText("Usuário"), { target: { value: "bella" } });
  fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "segredo123" } });
  fireEvent.change(screen.getByLabelText("Confirmar senha"), { target: { value: "segredo123" } });
  fireEvent.click(screen.getByRole("checkbox"));
};

describe("cadastro pelo convite", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getInvite.mockResolvedValue({ data: INVITE });
  });

  it("mostra os dados da empresa já preenchidos e o plano combinado", async () => {
    openInvite();

    expect(await screen.findByDisplayValue("Studio Bella")).toBeInTheDocument();
    expect(screen.getByDisplayValue("contato@bella.com")).toBeInTheDocument();
    expect(screen.getByText("SOLO")).toBeInTheDocument();
    expect(getInvite).toHaveBeenCalledWith("abc123");
  });

  it("link expirado mostra uma mensagem amigável com o contato do suporte", async () => {
    getInvite.mockRejectedValue({ response: { status: 410, data: { reason: "EXPIRED", message: "Este convite expirou." } } });

    openInvite();

    expect(await screen.findByText("Este convite expirou")).toBeInTheDocument();
    expect(screen.getByText("elevatohubltda@gmail.com")).toBeInTheDocument();
  });

  it("link já usado avisa que o cadastro foi concluído", async () => {
    getInvite.mockRejectedValue({ response: { status: 410, data: { reason: "ACCEPTED" } } });

    openInvite();

    expect(await screen.findByText("Este convite já foi usado")).toBeInTheDocument();
  });

  it("CPF com dígito verificador errado não é enviado", async () => {
    openInvite();
    await goToAccessStep();
    fillAccess("529.982.247-24");

    fireEvent.click(screen.getByRole("button", { name: "Concluir cadastro" }));

    await waitFor(() => expect(acceptInvite).not.toHaveBeenCalled());
  });

  it("conclui o cadastro, entra automaticamente e vai para o painel", async () => {
    acceptInvite.mockResolvedValue({ data: { username: "bella", companyUrl: "studiobella" } });
    login.mockResolvedValue({ data: { expirationDate: "10:00:00 30/11/2026", companyUrl: "studiobella", role: "USER" } });

    openInvite();
    await goToAccessStep();
    fillAccess("529.982.247-25");
    fireEvent.click(screen.getByRole("button", { name: "Concluir cadastro" }));

    expect(await screen.findByText("painel do dono")).toBeInTheDocument();
    expect(acceptInvite).toHaveBeenCalledWith("abc123", expect.objectContaining({
      cpfCnpj: "52998224725",
      username: "bella",
      url: "studiobella",
      acceptTerms: true,
    }));
    expect(login).toHaveBeenCalledWith({ username: "bella", password: "segredo123" });
    expect(startPanelSession).toHaveBeenCalled();
  });
});
