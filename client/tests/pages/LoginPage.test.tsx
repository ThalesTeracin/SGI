import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { LoginPage } from "../../src/pages/Login/LoginPage";

const mockLogin = vi.fn();
const mockNavigate = vi.fn();

vi.mock("../../src/contexts/AuthContext", () => ({
  useAuth: () => ({
    login: mockLogin,
    isAuthenticated: false,
    isLoading: false,
    user: null,
    logout: vi.fn(),
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderPage() {
  return render(
    <BrowserRouter>
      <LoginPage />
    </BrowserRouter>
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    mockLogin.mockReset();
    mockNavigate.mockReset();
  });

  it("should render the login form", () => {
    renderPage();
    expect(screen.getByText("SGI")).toBeTruthy();
    expect(screen.getByText("Sistema de Gestão de Inspeções")).toBeTruthy();
    expect(screen.getByLabelText("E-mail")).toBeTruthy();
    expect(screen.getByLabelText("Senha")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });

  it("should have email and password inputs", () => {
    renderPage();
    const emailInput = screen.getByLabelText("E-mail") as HTMLInputElement;
    const passwordInput = screen.getByLabelText("Senha") as HTMLInputElement;
    expect(emailInput.type).toBe("email");
    expect(passwordInput.type).toBe("password");
  });

  it("should show forgot password link", () => {
    renderPage();
    const link = screen.getByText("Esqueci minha senha");
    expect(link).toBeTruthy();
    expect(link.getAttribute("href")).toBe("/forgot-password");
  });

  it("should show demo credentials section", () => {
    renderPage();
    expect(screen.getByText("Credenciais de demonstração:")).toBeTruthy();
  });

  it("should call login on form submit", async () => {
    mockLogin.mockResolvedValueOnce(undefined);
    renderPage();

    const emailInput = screen.getByLabelText("E-mail");
    const passwordInput = screen.getByLabelText("Senha");
    const submitButton = screen.getByRole("button", { name: "Entrar" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("test@example.com", "password123");
    });
  });

  it("should show loading state during login", async () => {
    mockLogin.mockImplementation(() => new Promise(() => {}));
    renderPage();

    const emailInput = screen.getByLabelText("E-mail");
    const passwordInput = screen.getByLabelText("Senha");
    const submitButton = screen.getByRole("button", { name: "Entrar" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Entrando..." })).toBeTruthy();
    });
  });

  it("should show error on login failure", async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { message: "Credenciais inválidas" } },
    });
    renderPage();

    const emailInput = screen.getByLabelText("E-mail");
    const passwordInput = screen.getByLabelText("Senha");
    const submitButton = screen.getByRole("button", { name: "Entrar" });

    fireEvent.change(emailInput, { target: { value: "wrong@email.com" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpass" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeTruthy();
      expect(screen.getByText("Credenciais inválidas")).toBeTruthy();
    });
  });

  it("should disable button while loading", async () => {
    mockLogin.mockImplementation(() => new Promise(() => {}));
    renderPage();

    const submitButton = screen.getByRole("button", { name: "Entrar" }) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(false);

    const emailInput = screen.getByLabelText("E-mail");
    const passwordInput = screen.getByLabelText("Senha");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      const btn = screen.getByRole("button", { name: "Entrando..." }) as HTMLButtonElement;
      expect(btn.disabled).toBe(true);
    });
  });

  it("should have required attribute on email input", () => {
    renderPage();
    const emailInput = screen.getByLabelText("E-mail") as HTMLInputElement;
    expect(emailInput.required).toBe(true);
  });

  it("should have required attribute on password input", () => {
    renderPage();
    const passwordInput = screen.getByLabelText("Senha") as HTMLInputElement;
    expect(passwordInput.required).toBe(true);
  });
});
