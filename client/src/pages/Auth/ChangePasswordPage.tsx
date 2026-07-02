import { useState } from "react";
import api from "../../api/client";
import { MainLayout } from "../../components/layout/MainLayout";
import { Card, CardHeader, CardBody } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Alert } from "../../components/ui/Alert";

export function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmNewPassword) {
      setError("As senhas não conferem");
      return;
    }

    if (newPassword.length < 8) {
      setError("A nova senha deve ter no mínimo 8 caracteres");
      return;
    }

    setIsLoading(true);

    try {
      await api.post("/auth/change-password", { currentPassword, newPassword });
      setSuccess("Senha alterada com sucesso!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(axiosError.response?.data?.message || "Erro ao alterar senha");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Alterar senha</h2>

        {error && (
          <div className="mb-4">
            <Alert type="error" message={error} onClose={() => setError("")} />
          </div>
        )}

        {success && (
          <div className="mb-4">
            <Alert type="success" message={success} onClose={() => setSuccess("")} />
          </div>
        )}

        <Card>
          <CardHeader title="Alterar senha" subtitle="Mantenha sua conta segura" />
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                label="Senha atual"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
              />

              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                label="Nova senha"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
              />

              <Input
                id="confirmNewPassword"
                name="confirmNewPassword"
                type="password"
                label="Confirmar nova senha"
                autoComplete="new-password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repita a nova senha"
              />

              <Button type="submit" loading={isLoading} className="w-full">
                {isLoading ? "Alterando..." : "Alterar senha"}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </MainLayout>
  );
}
