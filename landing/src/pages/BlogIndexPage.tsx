import { Link } from "react-router-dom";
import { PublicLayout } from "../components/PublicLayout";

const POSTS = [
  {
    slug: "como-gestionar-inspecoes-industriais",
    title: "Como gerenciar inspeções industriais de forma eficiente",
    excerpt: "Descubra as melhores práticas para organizar equipamentos, inspeções e laudos na sua empresa.",
    date: "2026-06-15",
    category: "Gestão",
  },
  {
    slug: "normas-seguranca-inspecoes",
    title: "Normas de segurança para inspeções de equipamentos",
    excerpt: "Entenda as principais normas e regulamentações que devem ser seguidas durante inspeções industriais.",
    date: "2026-06-22",
    category: "Segurança",
  },
  {
    slug: "beneficios-saas-inspecoes",
    title: "Por que usar um software SaaS para gestão de inspeções?",
    excerpt: "Veja como a digitalização pode reduzir custos, aumentar a produtividade e melhorar a conformidade.",
    date: "2026-06-29",
    category: "Tecnologia",
  },
];

export function BlogIndexPage() {
  return (
    <PublicLayout>
      <section className="py-20 bg-gray-50 dark:bg-gray-900 min-h-[70vh]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Blog</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Conteúdo sobre gestão de inspeções, segurança industrial e tecnologia.
            </p>
          </div>
          <div className="space-y-6">
            {POSTS.map((post) => (
              <article
                key={post.slug}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                    {post.category}
                  </span>
                  <span>{new Date(post.date).toLocaleDateString("pt-BR")}</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  <Link to={`/blog/${post.slug}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                    {post.title}
                  </Link>
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-blue-600 hover:text-blue-500 font-medium text-sm"
                >
                  Ler mais →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
