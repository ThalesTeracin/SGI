import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";
import api from "../../api/client";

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

export function PricingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/public/plans")
      .then((res) => setPlans(res.data.data || []))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  const handleSelectPlan = (planCode: string) => {
    navigate(`/signup?plan=${planCode}`);
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Planos simples e transparentes
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Escolha o plano ideal para o tamanho da sua operação. Altere ou cancele quando quiser.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl p-8 border flex flex-col ${
                  plan.code === "pro"
                    ? "border-blue-500 shadow-lg shadow-blue-500/10"
                    : "border-gray-200 dark:border-gray-700"
                }`}
              >
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                {plan.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{plan.description}</p>
                )}
                <div className="mt-6">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">
                    {plan.price === 0 ? "Grátis" : formatCurrency(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-gray-500 dark:text-gray-400 text-sm">/{plan.interval === "year" ? "ano" : "mês"}</span>
                  )}
                </div>
                <ul className="mt-8 space-y-4 text-sm text-gray-600 dark:text-gray-300 flex-1">
                  <Feature label="Usuários" value={plan.maxUsers} />
                  <Feature label="Clientes" value={plan.maxClients} />
                  <Feature label="Equipamentos" value={plan.maxEquipments} />
                  <Feature label="Inspeções/mês" value={plan.maxInspectionsPerMonth} />
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Suporte por e-mail</span>
                  </li>
                  {plan.code !== "free" && (
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <span>Portal do cliente ilimitado</span>
                    </li>
                  )}
                </ul>
                <button
                  onClick={() => handleSelectPlan(plan.code)}
                  className={`mt-8 w-full py-3 rounded-lg font-medium transition-colors ${
                    plan.code === "pro"
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white"
                  }`}
                >
                  {plan.price === 0 ? "Começar grátis" : "Escolher plano"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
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
