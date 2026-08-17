import React from 'react';
import { Customer, Quote, Project } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import { Mail, Phone, Calendar, DollarSign, FolderKanban, FileSpreadsheet, Edit3, X } from 'lucide-react';

interface CustomerDetailDrawerProps {
  customer: Customer | null;
  quotes: Quote[];
  projects: Project[];
  onClose: () => void;
  onEditCustomer: (customer: Customer) => void;
  onSelectQuote: (quote: Quote) => void;
}

export const CustomerDetailDrawer: React.FC<CustomerDetailDrawerProps> = ({
  customer,
  quotes,
  projects,
  onClose,
  onEditCustomer,
  onSelectQuote,
}) => {
  if (!customer) return null;

  const customerQuotes = quotes.filter(q => q.customer_id === customer.id);
  const customerProjects = projects.filter(p => p.customer_id === customer.id);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-xl h-full shadow-2xl p-6 overflow-y-auto space-y-6 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                customer.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
              }`}>
                {customer.status === 'active' ? 'Ativo' : 'Inativo'}
              </span>
              {customer.tax_id && (
                <span className="text-xs text-slate-500 font-mono">CNPJ: {customer.tax_id}</span>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{customer.trade_name || customer.legal_name}</h2>
            {customer.trade_name && (
              <p className="text-xs text-slate-500">{customer.legal_name}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditCustomer(customer)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Editar Cliente"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Commercial Highlights */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-100">
            <span className="text-xs text-blue-700 font-semibold block">Total Faturado</span>
            <div className="text-xl font-bold text-blue-950 mt-1">
              {formatCurrency(customer.metrics?.finalized_total || 0)}
            </div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs text-slate-600 font-semibold block">Aprovações de Orçamentos</span>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {customer.metrics?.accepted_quote_count || 0} / {customer.metrics?.quote_count || 0}
            </div>
          </div>
        </div>

        {/* Contact info */}
        <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Contatos & Detalhes</div>
          {customer.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{customer.email}</span>
            </div>
          )}
          {customer.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{customer.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Cliente desde {formatDate(customer.relationship_started_on)}</span>
          </div>
          {customer.commercial_notes && (
            <div className="pt-2 border-t border-slate-200 mt-2 text-slate-600 italic">
              "{customer.commercial_notes}"
            </div>
          )}
        </div>

        {/* Quotes history */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              Histórico de Orçamentos ({customerQuotes.length})
            </h3>
          </div>

          {customerQuotes.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Nenhum orçamento cadastrado para este cliente.</p>
          ) : (
            <div className="space-y-2">
              {customerQuotes.map((q) => (
                <div
                  key={q.id}
                  onClick={() => onSelectQuote(q)}
                  className="p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-slate-900">{q.quote_number}</span>
                    <span className="text-slate-400 block text-[11px]">{formatDate(q.created_at)}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900">{formatCurrency(q.final_total)}</span>
                    <span className={`block text-[10px] font-semibold ${
                      q.status === 'accepted' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {q.status === 'accepted' ? 'Aprovado' : 'Aguardando'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Projects history */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <FolderKanban className="w-4 h-4 text-indigo-600" />
            Projetos Atrelados ({customerProjects.length})
          </h3>

          {customerProjects.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Nenhum projeto específico cadastrado.</p>
          ) : (
            <div className="space-y-2">
              {customerProjects.map((p) => (
                <div key={p.id} className="p-3 bg-white rounded-lg border border-slate-200 text-xs">
                  <div className="font-bold text-slate-900">{p.name}</div>
                  {p.description && <p className="text-slate-500 text-[11px] mt-0.5">{p.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
