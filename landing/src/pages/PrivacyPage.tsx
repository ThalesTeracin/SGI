import { PublicLayout } from "../components/PublicLayout";

export function PrivacyPage() {
  return (
    <PublicLayout>
      <section className="py-16 bg-gray-50 dark:bg-gray-900 min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Política de Privacidade</h1>
            <div className="prose dark:prose-invert text-gray-600 dark:text-gray-300 text-sm space-y-4">
              <p>Última atualização: 01 de julho de 2026</p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">1. Informações que coletamos</h2>
              <p>
                Coletamos informações fornecidas por você no cadastro, como nome, e-mail, nome da empresa, CNPJ e telefone.
                Também coletamos dados de uso da plataforma, logs de acesso e informações técnicas do dispositivo.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">2. Como usamos suas informações</h2>
              <p>
                Utilizamos seus dados para fornecer e melhorar o serviço, processar pagamentos, enviar comunicações
                importantes sobre a conta e oferecer suporte técnico.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">3. Compartilhamento de dados</h2>
              <p>
                Não vendemos seus dados. Compartilhamos informações apenas com prestadores de serviços essenciais,
                como processadores de pagamento (Stripe) e serviços de envio de e-mail, sempre sob contrato de confidencialidade.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">4. Segurança</h2>
              <p>
                Adotamos medidas técnicas e administrativas para proteger seus dados, incluindo criptografia em trânsito (SSL),
                hash de senhas e isolamento de dados entre tenants.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">5. Cookies e tecnologias semelhantes</h2>
              <p>
                Usamos cookies essenciais para autenticação e funcionalidade. Também podemos usar cookies de analytics
                (Google Analytics) caso você autorize. Consulte nossa política de cookies para mais detalhes.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">6. Seus direitos</h2>
              <p>
                Você pode solicitar acesso, correção, exclusão ou portabilidade dos seus dados pessoais. Para exercer seus
                direitos, entre em contato pelo e-mail contato@sgi-inspecoes.com.br.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">7. Retenção de dados</h2>
              <p>
                Mantemos seus dados enquanto sua conta estiver ativa. Após o encerramento, podemos reter dados por período
                necessário para cumprimento de obrigações legais ou resolução de disputas.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">8. Alterações nesta política</h2>
              <p>
                Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você sobre alterações significativas
                por e-mail ou dentro da plataforma.
              </p>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">9. Contato</h2>
              <p>
                Dúvidas sobre privacidade podem ser enviadas para: contato@sgi-inspecoes.com.br
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
