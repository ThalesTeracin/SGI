import { PublicLayout } from "../components/PublicLayout";

export function TermsPage() {
  return (
    <PublicLayout>
      <section className="py-16 bg-gray-50 dark:bg-gray-900 min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Termos de Uso</h1>
            <div className="prose dark:prose-invert text-gray-600 dark:text-gray-300 text-sm space-y-4">
              <p>Última atualização: 01 de julho de 2026</p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">1. Aceitação dos termos</h2>
              <p>
                Ao acessar e usar o SGI — Sistema de Gestão de Inspeções, você concorda em cumprir estes Termos de Uso.
                Se não concordar com qualquer parte destes termos, não utilize o serviço.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">2. Descrição do serviço</h2>
              <p>
                O SGI é uma plataforma SaaS multi-tenant para gestão de equipamentos, inspeções, laudos e clientes,
                voltada para empresas de inspeção industrial.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">3. Cadastro e conta</h2>
              <p>
                Para usar o SGI, você deve criar uma conta fornecendo informações verdadeiras, completas e atualizadas.
                Você é responsável por manter a confidencialidade de sua senha e por todas as atividades realizadas em sua conta.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">4. Planos e pagamentos</h2>
              <p>
                Oferecemos planos gratuitos e pagos. Os planos pagos são processados via Stripe e sujeitos às políticas de pagamento e cancelamento.
                Podemos alterar os preços com aviso prévio de 30 dias.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">5. Uso permitido</h2>
              <p>
                Você se compromete a usar o SGI de forma lícita, não praticar atividades fraudulentas, não tentar acessar
                áreas restritas do sistema e não prejudicar a disponibilidade ou segurança da plataforma.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">6. Propriedade intelectual</h2>
              <p>
                O SGI, seu nome, logotipo e código são de propriedade exclusiva da empresa responsável. Você recebe uma
                licença limitada, não exclusiva e revogável para usar o serviço conforme estes termos.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">7. Limitação de responsabilidade</h2>
              <p>
                O SGI é fornecido "como está". Não nos responsabilizamos por perdas indiretas, lucros cessantes ou danos
                decorrentes do uso ou impossibilidade de uso do serviço.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">8. Modificações</h2>
              <p>
                Podemos atualizar estes Termos de Uso periodicamente. Alterações significativas serão comunicadas por e-mail
                ou dentro da plataforma.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">9. Contato</h2>
              <p>
                Dúvidas sobre estes termos podem ser enviadas para: contato@sgi-inspecoes.com.br
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
