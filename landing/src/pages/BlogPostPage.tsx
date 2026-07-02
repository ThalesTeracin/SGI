import { useParams, Link, Navigate } from "react-router-dom";
import { PublicLayout } from "../components/PublicLayout";

const POSTS: Record<string, { title: string; date: string; category: string; content: string }> = {
  "como-gestionar-inspecoes-industriais": {
    title: "Como gerenciar inspeções industriais de forma eficiente",
    date: "2026-06-15",
    category: "Gestão",
    content: `
      <p>A gestão de inspeções industriais é um processo crítico para garantir a segurança, a conformidade regulatória e a longevidade dos equipamentos. Empresas que ainda dependem de planilhas e papel enfrentam desafios como perda de dados, dificuldade de rastreamento e retrabalho.</p>
      <h2>1. Centralize o cadastro de equipamentos</h2>
      <p>Tenha um único local com informações técnicas, histórico de inspeções, documentos e localização de cada equipamento. Isso agiliza consultas e reduz erros.</p>
      <h2>2. Padronize os checklists</h2>
      <p>Crie checklists específicos por tipo de equipamento e norma aplicável. A padronização garante que nenhum item importante seja esquecido durante a inspeção.</p>
      <h2>3. Automatize lembretes e escalonamento</h2>
      <p>Use um sistema que avise sobre inspeções próximas do vencimento e permita atribuir responsáveis automaticamente.</p>
      <h2>4. Digitalize laudos e pareceres</h2>
      <p>Laudos em PDF com assinatura digital facilitam o arquivamento, o compartilhamento com clientes e a auditoria.</p>
      <h2>5. Dê visibilidade aos clientes</h2>
      <p>Um portal do cliente permite que seus clientes acompanhem equipamentos e inspeções, reduzindo chamados e aumentando a transparência.</p>
      <p>Com o <strong>SGI</strong>, você pode implementar todos esses passos em uma única plataforma moderna e multi-tenant.</p>
    `,
  },
  "normas-seguranca-inspecoes": {
    title: "Normas de segurança para inspeções de equipamentos",
    date: "2026-06-22",
    category: "Segurança",
    content: `
      <p>A segurança em inspeções industriais envolve o cumprimento de diversas normas técnicas. Conhecer as principais delas é essencial para evitar acidentes e garantir a conformidade.</p>
      <h2>NR-13 — Caldeiras, Vasos de Pressão e Tubulações</h2>
      <p>Estabelece requisitos para inspeção, manutenção e operação segura de caldeiras, vasos de pressão e tubulações.</p>
      <h2>NR-12 — Máquinas e Equipamentos</h2>
      <p>Define medidas de proteção coletiva e individual para operação e manutenção de máquinas.</p>
      <h2>NR-35 — Trabalho em Altura</h2>
      <p>Aplicável quando a inspeção exige acesso em altura, estabelecendo requisitos de segurança.</p>
      <p>Manter um histórico completo de inspeções no SGI ajuda a demonstrar conformidade em auditorias e processos.</p>
    `,
  },
  "beneficios-saas-inspecoes": {
    title: "Por que usar um software SaaS para gestão de inspeções?",
    date: "2026-06-29",
    category: "Tecnologia",
    content: `
      <p>A transformação digital chegou também à gestão de inspeções industriais. Sistemas SaaS oferecem vantagens claras sobre soluções tradicionais instaladas localmente.</p>
      <h2>Acesso de qualquer lugar</h2>
      <p>Como o sistema fica na nuvem, técnicos e gestores podem acessar informações de qualquer dispositivo com internet.</p>
      <h2>Atualizações automáticas</h2>
      <p>Novas funcionalidades e correções de segurança são aplicadas automaticamente, sem necessidade de instalação manual.</p>
      <h2>Escalabilidade</h2>
      <p>É fácil migrar para planos maiores conforme sua empresa cresce, sem investir em infraestrutura própria.</p>
      <h2>Segurança e backup</h2>
      <p>Fornecedores de SaaS investem em segurança, criptografia e backups automáticos, reduzindo riscos de perda de dados.</p>
      <p>O <strong>SGI</strong> foi desenvolvido especialmente para empresas de inspeção, com funcionalidades como multi-tenant, portal do cliente e geração de laudos.</p>
    `,
  },
};

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? POSTS[slug] : undefined;

  if (!post) return <Navigate to="/blog" replace />;

  return (
    <PublicLayout>
      <section className="py-20 bg-gray-50 dark:bg-gray-900 min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/blog" className="text-blue-600 hover:text-blue-500 text-sm font-medium mb-6 inline-block">
            ← Voltar para o blog
          </Link>
          <article className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-4">
              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                {post.category}
              </span>
              <span>{new Date(post.date).toLocaleDateString("pt-BR")}</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">{post.title}</h1>
            <div
              className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 text-sm space-y-4"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>
        </div>
      </section>
    </PublicLayout>
  );
}
