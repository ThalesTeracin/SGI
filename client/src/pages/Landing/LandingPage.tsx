import { Link } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";

const FEATURES = [
  {
    icon: "⚙️",
    title: "Gestão de Equipamentos",
    description: "Cadastre e acompanhe todos os equipamentos da sua empresa e dos seus clientes em um só lugar.",
  },
  {
    icon: "📋",
    title: "Inspeções e Laudos",
    description: "Crie inspeções com checklists, medições, irregularidades e parecer técnico. Gere laudos em PDF.",
  },
  {
    icon: "👥",
    title: "Portal do Cliente",
    description: "Dê acesso aos seus clientes para acompanharem equipamentos e inspeções de forma simples.",
  },
  {
    icon: "📊",
    title: "Dashboard e Relatórios",
    description: "Visualize indicadores em tempo real e exporte dados para planilhas.",
  },
  {
    icon: "🔒",
    title: "Multi-tenant Seguro",
    description: "Cada empresa tem seus dados isolados, com controle de usuários e permissões.",
  },
  {
    icon: "🌙",
    title: "Dark Mode",
    description: "Interface moderna com tema claro e escuro para maior conforto visual.",
  },
];

const TESTIMONIALS = [
  {
    name: "Carlos Silva",
    role: "Diretor InspeTech",
    text: "O SGI reduziu em 60% o tempo que gastávamos organizando inspeções e laudos.",
  },
  {
    name: "Ana Pereira",
    role: "Engenheira de Segurança",
    text: "Finalmente consigo dar visibilidade aos clientes sem enviar dezenas de e-mails.",
  },
];

export function LandingPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-900 dark:to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
                Gestão de Inspeções <br />
                <span className="text-blue-200">simples e completa</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8 max-w-lg">
                Controle equipamentos, inspeções, laudos e clientes em uma plataforma moderna multi-tenant. 
                Ideal para empresas de inspeção industrial.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/signup"
                  className="inline-flex justify-center items-center px-8 py-3 text-base font-medium text-blue-700 bg-white hover:bg-blue-50 rounded-md transition-colors"
                >
                  Teste grátis
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex justify-center items-center px-8 py-3 text-base font-medium text-white border-2 border-white hover:bg-white/10 rounded-md transition-colors"
                >
                  Ver planos
                </Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="space-y-4">
                  <div className="h-3 bg-white/20 rounded w-3/4"></div>
                  <div className="h-3 bg-white/20 rounded w-1/2"></div>
                  <div className="h-3 bg-white/20 rounded w-5/6"></div>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="bg-white/10 rounded-lg p-4">
                      <p className="text-2xl font-bold">127</p>
                      <p className="text-sm text-blue-200">Equipamentos</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-4">
                      <p className="text-2xl font-bold">48</p>
                      <p className="text-sm text-blue-200">Inspeções</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Tudo que você precisa para gerenciar inspeções
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Do cadastro de equipamentos até o laudo final, o SGI acompanha todo o ciclo de inspeção.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm"
              >
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            O que dizem nossos clientes
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600"
              >
                <p className="text-gray-700 dark:text-gray-300 mb-4 italic">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{t.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-600 dark:bg-blue-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Pronto para organizar suas inspeções?</h2>
          <p className="text-lg text-blue-100 mb-8">
            Comece com o plano Gratuito. Não precisa de cartão de crédito.
          </p>
          <Link
            to="/signup"
            className="inline-flex justify-center items-center px-8 py-3 text-base font-medium text-blue-700 bg-white hover:bg-blue-50 rounded-md transition-colors"
          >
            Criar conta grátis
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
