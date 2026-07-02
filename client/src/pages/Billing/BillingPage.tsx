import { useEffect, useState } from "react";
import { MainLayout } from "../../components/layout/MainLayout";
import api from "../../api/client";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { event } from "../../utils/analytics";

interface Plan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  interval: string;
  maxUsers: number;
  maxClients: number;
  maxEquipments: number;
  maxInspectionsPerMonth: number;
  stripePriceId: string | null;
}

interface Subscription {
  status: string;
  planName: string;
  currentPeriodEnd: string;
  limits: {
    maxUsers: number;
    maxClients: number;
    maxEquipments: number;
    maxInspectionsPerMonth: number;
  };
}

export function BillingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, subRes] = await Promise.all([
          api.get("/billing/plans"),
          api.get("/billing/subscription"),
        ]);
        setPlans(plansRes.data.data || []);
        setSubscription(subRes.data.data || null);
      } catch (err: unknown) {
        const axiosError = err as { response?: { data?: { message?: string } } };
        setError(axiosError.response?.data?.message || "Erro ao carregar dados de faturamento");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCheckout = async (planId: string) => {
    setCheckoutLoading(planId);
    setError("");
    event("begin_checkout", { plan_id: planId });
    try {
      const res = await api.post("/billing/checkout", { planId });
      const { url } = res.data.data || {};
      if (url) {
        window.location.href = url;
      } else {
        setError("Não foi possível iniciar o checkout");
      }
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(axiosError.response?.data?.message || "Erro ao iniciar checkout");
    } finally {
      setCheckoutLoading(null);
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Assinatura e Planos</h1>

        {error && (
          <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {subscription && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Sua assinatura</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500 dark:text-gray-400">Plano</p>
                <p className="font-medium text-gray-900 dark:text-gray-100">{subscription.planName}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Status</p>
                <p className="font-medium capitalize text-gray-900 dark:text-gray-100">{subscription.status}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Renovação</p>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <Limit label="Usuários" value={subscription.limits.maxUsers} />
              <Limit label="Clientes" value={subscription.limits.maxClients} />
              <Limit label="Equipamentos" value={subscription.limits.maxEquipments} />
              <Limit label="Inspeções/mês" value={subscription.limits.maxInspectionsPerMonth} />
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card key={plan.id} className="p-6 flex flex-col">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{plan.name}</h3>
              {plan.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{plan.description}</p>
              )}
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-4">
                {plan.price === 0 ? "Grátis" : formatCurrency(plan.price)}
                {plan.price > 0 && (
                  <span className="text-sm font-normal text-gray-500 dark:text-gray-400">/{plan.interval === "year" ? "ano" : "mês"}</span>
                )}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-700 dark:text-gray-300 flex-1">
                <Feature label="Usuários" value={plan.maxUsers} />
                <Feature label="Clientes" value={plan.maxClients} />
                <Feature label="Equipamentos" value={plan.maxEquipments} />
                <Feature label="Inspeções/mês" value={plan.maxInspectionsPerMonth} />
              </ul>
              <Button
                className="mt-6 w-full"
                onClick={() => handleCheckout(plan.id)}
                disabled={checkoutLoading === plan.id || subscription?.planName === plan.name}
              >
                {checkoutLoading === plan.id
                  ? "Processando..."
                  : subscription?.planName === plan.name
                  ? "Plano atual"
                  : plan.price === 0
                  ? "Selecionar"
                  : "Assinar"}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

function Limit({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-gray-50 dark:bg-gray-700/50 p-3">
      <p className="text-gray-500 dark:text-gray-400">{label}</p>
      <p className="font-semibold text-gray-900 dark:text-gray-100">{value === -1 || value >= 999999 ? "Ilimitado" : value}</p>
    </div>
  );
}

function Feature({ label, value }: { label: string; value: number }) {
  return (
    <li className="flex items-center gap-2">
      <span className="text-green-500">✓</span>
      <span>
        {value === -1 || value >= 999999 ? "Ilimitados" : `Até ${value.toLocaleString("pt-BR")}`} {label.toLowerCase()}
      </span>
    </li>
  );
}
