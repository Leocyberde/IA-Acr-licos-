import React, { useState } from 'react';
import { Layers, Plus, Search, CheckCircle2, XCircle, Tag, Sliders, Shield } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency } from '../lib/utils';

interface ProductsViewProps {
  products: Product[];
  onOpenProductModal: (productToEdit?: Product) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onOpenProductModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.default_material && p.default_material.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Catálogo de Chapas e Acrílicos</h1>
          <p className="text-xs text-slate-500">Parâmetros de corte laser, custo por m² de chapas 2x1m e acabamentos</p>
        </div>

        <button
          id="btn-new-product"
          onClick={() => onOpenProductModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          Novo Material / Chapa
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por SKU ou tipo de acrílico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white"
          />
        </div>
      </div>

      {/* Table of Products */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Material / Descrição</th>
                <th className="py-3 px-4">Espessura</th>
                <th className="py-3 px-4">Acabamento Padrão</th>
                <th className="py-3 px-4">Complexidade</th>
                <th className="py-3 px-4">Custo Base (m²)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-xs text-blue-700">{product.sku}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{product.name}</div>
                    {product.description && (
                      <div className="text-xs text-slate-500 max-w-sm truncate">{product.description}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    {product.default_thickness_mm ? `${product.default_thickness_mm} mm` : '-'}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">{product.default_finish || 'Padrão Laser'}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                      product.default_complexity === 'Alta'
                        ? 'bg-rose-100 text-rose-800'
                        : product.default_complexity === 'Média'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {product.default_complexity || 'Média'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {formatCurrency(product.default_unit_cost)}
                  </td>
                  <td className="py-3.5 px-4">
                    {product.is_active ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                        <XCircle className="w-3.5 h-3.5" /> Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onOpenProductModal(product)}
                      className="text-xs px-2.5 py-1 rounded-lg font-medium text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-all"
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
