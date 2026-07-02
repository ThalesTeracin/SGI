import { Link } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Button } from "../../components/ui/Button";

export function SignupSuccessPage() {
  return (
    <PublicLayout>
      <section className="py-20 bg-gray-50 dark:bg-gray-900 min-h-[70vh] flex items-center">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">✓</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Conta criada com sucesso!
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Sua empresa foi cadastrada no plano selecionado. Enviamos um e-mail de boas-vindas 
              (simulado em desenvolvimento) e você já pode acessar o sistema.
            </p>
            <Link to="/dashboard">
              <Button className="w-full">Acessar o dashboard</Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
