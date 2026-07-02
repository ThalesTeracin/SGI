import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MainLayout } from "../../components/layout/MainLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import api from "../../api/client";

export function BillingSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<{
    planName: string;
    status: string;
    currentPeriodEnd: string;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const res = await api.get("/billing/subscription");
        setSubscription(res.data.data);
      } catch (err: unknown) {
        const axiosError = err as { response?: { data?: { message?: string } } };
        setError(axiosError.response?.data?.message || "Erro ao carregar assinatura");
      } finally {
        setLoading(false);
      }
    };
    fetchSubscription();
  }, []);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  return (
    <MainLayout>
      <div className="max-w-xl mx-auto py-12">
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">✓</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Pagamento confirmado!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Obrigado por assinar o SGI. Sua assinatura já está ativa e você pode começar a usar todos os recursos do plano.
          </p>

          {sessionId && (
            <p className="text-xs text-gray-500 dark:text-gray-500 mb-6">
              Sessão: {sessionId}
            </p>
          )}

          {loading ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : error ? (
            <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 mb-6">
              {error}
            </div>
          ) : subscription ? (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6 text-left">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Plano</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{subscription.planName}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Status</p>
                  <p className="font-semibold text-green-600 dark:text-green-400 capitalize">{subscription.status}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500 dark:text-gray-400">Próxima renovação</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{formatDate(subscription.currentPeriodEnd)}</p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/dashboard">
              <Button>Ir para o dashboard</Button>
            </Link>
            <Link to="/billing">
              <Button variant="secondary">Ver detalhes da assinatura</Button>
            </Link>
          </div>
        </Card>
      </div>
    </MainLayout>
  );
}
