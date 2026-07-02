import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

interface Props {
  children: ReactNode;
}

export function PublicLayout({ children }: Props) {
  const location = useLocation();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "dark" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const navLinks = [
    { label: "Início", to: "/" },
    { label: "Planos", to: "/pricing" },
    { label: "Cadastrar", to: "/signup" },
    { label: "Entrar", to: "https://app.seudominio.com.br/login" },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            SGI
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button
              onClick={toggle}
              className="text-xl p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Alternar tema"
            >
              {dark ? "☀️" : "🌙"}
            </button>
            <Link
              to="/signup"
              className="hidden sm:inline-flex px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              Começar grátis
            </Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-gray-200 dark:border-gray-800 py-12 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-4">SGI</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sistema de Gestão de Inspeções para empresas que valorizam segurança e conformidade.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><Link to="/pricing" className="hover:text-blue-600">Planos</Link></li>
                <li><Link to="/signup" className="hover:text-blue-600">Cadastrar</Link></li>
                <li><Link to="/blog" className="hover:text-blue-600">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><Link to="/terms" className="hover:text-blue-600">Termos de Uso</Link></li>
                <li><Link to="/privacy" className="hover:text-blue-600">Privacidade</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Funcionalidades</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li>Gestão de equipamentos</li>
                <li>Inspeções e laudos</li>
                <li>Portal do cliente</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contato</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">contato@sgi-inspecoes.com.br</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500 dark:text-gray-400">
            © 2026 SGI - Sistema de Gestão de Inspeções. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
