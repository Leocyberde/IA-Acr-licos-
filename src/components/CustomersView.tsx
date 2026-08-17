import React, { useState } from 'react';
import { Users, Plus, Search, Mail, Phone, Calendar, DollarSign, FolderKanban, FileSpreadsheet, ChevronRight } from 'lucide-react';
import { Customer } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';

interface CustomersViewProps {
  customers: Customer[];
  onOpenCustomerModal: (customerToEdit?: Customer) => void;
  onSelectCustomer: (customer: Customer) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onOpenCustomerModal,
  onSelectCustomer,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filtered = customers.filter(c => {
    const matchSearch =
      c.legal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.trade_name && c.trade_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.tax_id && c.tax_id.includes(searchTerm)) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchStatus = statusFilter === 'all' ? true : c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Carteira de Clientes</h1>
          <p className="text-xs text-slate-500">Histórico de orçamentos, faturamento acumulado e perfil comercial</p>
        </div>

        <button
          id="btn-new-customer"
          onClick={() => onOpenCustomerModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          Cadastrar Cliente
        </button>
      </div>

      {/* Filters and search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por razão social, CNPJ ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            Todos ({customers.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            Ativos ({customers.filter(c => c.status === 'active').length})
          </button>
        </div>
      </div>

      {/* Grid of Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((customer) => (
          <div
            key={customer.id}
            onClick={() => onSelectCustomer(customer)}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-tight">
                    {customer.trade_name || customer.legal_name}
                  </h3>
                  {customer.trade_name && (
                    <p className="text-xs text-slate-500 truncate max-w-xs">{customer.legal_name}</p>
                  )}
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  customer.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}>
                  {customer.status === 'active' ? 'Ativo' : 'Inativo'}
                </span>
              </div>

              {/* Tax & Contacts */}
              <div className="mt-3 space-y-1 text-xs text-slate-600">
                {customer.tax_id && (
                  <div className="font-mono text-slate-500">CNPJ: {customer.tax_id}</div>
                )}
                {customer.email && (
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-slate-400" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                )}
                {customer.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{customer.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Metrics summary */}
            <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50/70 -mx-5 -mb-5 p-4 rounded-b-xl grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">Orçamentos</span>
                <span className="font-bold text-slate-800">
                  {customer.metrics?.quote_count || 0} ({customer.metrics?.accepted_quote_count || 0} aprovados)
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 text-[10px] block">Total Faturado</span>
                <span className="font-bold text-emerald-600">
                  {formatCurrency(customer.metrics?.finalized_total || 0)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
