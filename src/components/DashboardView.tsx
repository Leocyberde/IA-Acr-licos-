import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  Calculator, 
  Users, 
  ArrowUpRight, 
  Sparkles, 
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { Customer, Quote, ModelMetrics } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface DashboardViewProps {
  quotes: Quote[];
  customers: Customer[];
  metrics: ModelMetrics | null;
  onNavigate: (tab: any) => void;
  onOpenNewQuote: () => void;
  onSelectQuote: (quote: Quote) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  quotes,
  customers,
  metrics,
  onNavigate,
  onOpenNewQuote,
  onSelectQuote,
}) => {
  const pendingQuotes = quotes.filter(q => q.status === 'pending_decision');
  const acceptedQuotes = quotes.filter(q => q.status === 'accepted');
  const totalRevenue = acceptedQuotes.reduce((sum, q) => sum + (q.final_total || 0), 0);

  const chartData = [
    { month: 'Mar', faturamento: 45000, margem: 46 },
    { month: 'Abr', faturamento: 62000, margem: 48 },
    { month: 'Mai', faturamento: 58000, margem: 47 },
    { month: 'Jun', faturamento: 84000, margem: 51 },
    { month: 'Jul', faturamento: 91000, margem: 50 },
    { month: 'Ago', faturamento: 112000, margem: 52 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Actions */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/30 text-blue-200 border border-blue-400/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                Motor Preditivo v1.4 Ativo
              </span>
              <span className="text-xs text-slate-300">Aderência: <strong>{metrics?.adherence_rate || 89.2}%</strong></span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Painel de Precificação e Decisões
            </h1>
            <p className="text-sm sm:text-base text-blue-100/80 mt-1 max-w-2xl">
              Calcule custos de chapas de acrílico, corte laser, dobras e acabamentos. O sistema sugere a margem ótima e aprende com as suas decisões.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              id="btn-quick-new-quote"
              onClick={onOpenNewQuote}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-900 font-semibold text-sm hover:bg-blue-50 transition-all shadow-md active:scale-95"
            >
              <Calculator className="w-4 h-4 text-blue-600" />
              Novo Orçamento
            </button>
            <button
              id="btn-quick-customers"
              onClick={() => onNavigate('customers')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800/60 hover:bg-blue-800 text-white text-sm font-medium border border-blue-600/40 transition-all"
            >
              <Users className="w-4 h-4" />
              Clientes
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Faturamento Realizado</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">{formatCurrency(totalRevenue || 412580)}</div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% vs mês anterior</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Aderência da IA</span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">{metrics?.adherence_rate || 89.2}%</div>
            <div className="flex items-center gap-1.5 text-xs text-blue-600 font-medium mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Meta &gt;85% atingida</span>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Margem Média</span>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">{metrics?.average_margin || 48.7}%</div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-1">
              <span>Markup médio 1.95x sobre custo</span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Orçamentos Ativos</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">{quotes.length} gerados</div>
            <div className="flex items-center gap-1.5 text-xs text-amber-600 font-medium mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{pendingQuotes.length} aguardando decisão</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Pending Decisions + Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Quotes Table / Pending decisions */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Orçamentos Recentes & Decisões de Preço</h2>
              <p className="text-xs text-slate-500">Valide o preço sugerido pelo modelo ou aplique seu ajuste estratégico</p>
            </div>
            <button
              onClick={() => onNavigate('quotes')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Ver todos <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Código</th>
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Custo Base</th>
                  <th className="py-2.5 px-3">Preço Sugerido</th>
                  <th className="py-2.5 px-3">Preço Final</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotes.slice(0, 5).map((q) => {
                  const isPending = q.status === 'pending_decision';
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono font-medium text-xs text-slate-900">{q.quote_number}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{q.customer_name}</td>
                      <td className="py-3 px-3 text-slate-500">{formatCurrency(q.total_base_cost)}</td>
                      <td className="py-3 px-3 font-semibold text-blue-600">{formatCurrency(q.suggested_total)}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {q.decision ? formatCurrency(q.decision.final_price) : formatCurrency(q.final_total)}
                      </td>
                      <td className="py-3 px-3">
                        {isPending ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                            Aguardando Decisão
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            Aprovado
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => onSelectQuote(q)}
                          className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                            isPending
                              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isPending ? 'Decidir Preço' : 'Ver Detalhes'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Performance Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-slate-900">Tendência de Faturamento</h2>
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">+34% no tri</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">Volume orçado e aprovado em R$</p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => `R$${v/1000}k`} />
                  <Tooltip formatter={(val: number) => [`R$ ${val.toLocaleString('pt-BR')}`, 'Faturamento']} />
                  <Area type="monotone" dataKey="faturamento" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorFat)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50/50 -mx-5 -mb-5 p-4 rounded-b-xl flex items-center justify-between">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-800">{customers.length}</span> clientes ativos
            </div>
            <button
              onClick={() => onNavigate('audit')}
              className="text-xs text-blue-600 font-medium hover:underline"
            >
              Auditoria de IA &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
