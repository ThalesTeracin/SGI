import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";
import api from "../../api/client";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";

export function SignupPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const planParam = searchParams.get("plan") || "free";

  const [form, setForm] = useState({
    companyName: "",
    companyEmail: "",
    cnpj: "",
    phone: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    confirmPassword: "",
    planCode: planParam,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm((f) => ({ ...f, planCode: planParam }));
  }, [planParam]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.adminPassword !== form.confirmPassword) {
      setError("As senhas não conferem");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        companyName: form.companyName,
        companyEmail: form.companyEmail,
        cnpj: form.cnpj || undefined,
        phone: form.phone || undefined,
        adminName: form.adminName,
        adminEmail: form.adminEmail,
        adminPassword: form.adminPassword,
        planCode: form.planCode,
      };
      const res = await api.post("/public/signup", payload);
      const { accessToken, refreshToken, user, checkoutUrl } = res.data.data;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("user", JSON.stringify(user));

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }

      navigate("/signup/success");
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(axiosError.response?.data?.message || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="py-16 bg-gray-50 dark:bg-gray-900 min-h-[70vh]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Criar conta no SGI</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Comece gratuitamente e evolua conforme sua necessidade.
              </p>
            </div>

            {error && (
              <div className="mb-6 rounded-md bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plano</label>
                <select
                  name="planCode"
                  value={form.planCode}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-white"
                >
                  <option value="free">Gratuito</option>
                  <option value="pro">Profissional</option>
                  <option value="enterprise">Empresarial</option>
                </select>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Dados da empresa</h3>
                <div className="space-y-4">
                  <Input
                    label="Nome da empresa *"
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="E-mail da empresa *"
                    type="email"
                    name="companyEmail"
                    value={form.companyEmail}
                    onChange={handleChange}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} />
                    <Input label="Telefone" name="phone" value={form.phone} onChange={handleChange} />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Dados do administrador</h3>
                <div className="space-y-4">
                  <Input
                    label="Nome completo *"
                    name="adminName"
                    value={form.adminName}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="E-mail *"
                    type="email"
                    name="adminEmail"
                    value={form.adminEmail}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Senha *"
                    type="password"
                    name="adminPassword"
                    value={form.adminPassword}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Confirmar senha *"
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Criando conta..." : "Criar conta grátis"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
              Já tem conta?{" "}
              <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
