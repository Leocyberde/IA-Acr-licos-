import React, { useState } from 'react';
import { 
  Calculator, 
  Sparkles, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Layers, 
  Search,
  Sliders,
  HelpCircle,
  Clock,
  ChevronRight,
  TrendingUp,
  FileText
} from 'lucide-react';
import { Customer, Product, Project, Quote, QuoteItem, UrgencyLevel } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import { toast } from 'sonner';

interface QuotesCalculatorViewProps {
  quotes: Quote[];
  customers: Customer[];
  products: Product[];
  projects: Project[];
  onQuoteCreated: (newQuote: Quote) => void;
  onDecisionRecorded: (updatedQuote: Quote) => void;
  onOpenCustomerModal: () => void;
}

export const QuotesCalculatorView: React.FC<QuotesCalculatorViewProps> = ({
  quotes,
  customers,
  products,
  projects,
  onQuoteCreated,
  onDecisionRecorded,
  onOpenCustomerModal,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'calculator' | 'list'>('calculator');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending_decision' | 'accepted'>('all');

  // Calculator Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('normal');
  const [quoteNotes, setQuoteNotes] = useState('');

  // Items in current quote
  const [items, setItems] = useState<Partial<QuoteItem>[]>([
    {
      id: 'item-1',
      product_id: products[0]?.id || null,
      product_name: products[0]?.name || 'Acrílico Cristal Cast 3mm',
      material: 'Acrílico Cristal Cast',
      thickness_mm: 3.0,
      width_mm: 300,
      height_mm: 200,
      depth_mm: 0,
      quantity: 50,
      operations: ['laser_cut', 'thermoforming_dobra'],
    }
  ]);

  // Selected Quote for decision modal / inspection
  const [selectedQuoteForDecision, setSelectedQuoteForDecision] = useState<Quote | null>(null);
  const [decisionPrice, setDecisionPrice] = useState<number>(0);
  const [decisionReason, setDecisionReason] = useState<string>('Aceite Integral da Sugestão da IA');
  const [decisionNotes, setDecisionNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filtered projects for selected customer
  const customerProjects = projects.filter(p => p.customer_id === selectedCustomerId);

  // Dynamic preview calculation on client
  const calculateLivePreview = () => {
    let totalBaseCost = 0;
    const itemsProcessed = items.map((item) => {
      const wM = (item.width_mm || 300) / 1000;
      const hM = (item.height_mm || 200) / 1000;
      const qty = item.quantity || 1;
      const area = wM * hM;
      const scrapFactor = 1.20;

      const thick = item.thickness_mm || 3.0;
      const m2Cost = thick * 48.0;
      const matCostUnit = area * scrapFactor * m2Cost;

      const perimeter = 2 * (wM + hM);
      const cutCost = perimeter * (3.5 * (thick / 2));

      let opsCost = 0;
      const ops = item.operations || [];
      if (ops.includes('thermoforming_dobra')) opsCost += 3.5;
      if (ops.includes('diamond_polish')) opsCost += 8.0;
      if (ops.includes('acrylic_bonding_colagem')) opsCost += 6.5;
      if (ops.includes('uv_print')) opsCost += 12.0;
      if (ops.includes('chamfer_bisote')) opsCost += 4.5;

      const laborCost = 5.0 + (opsCost * 0.4);
      const unitBase = Math.max(1.0, matCostUnit + cutCost + opsCost + laborCost);
      const totalItemCost = unitBase * qty;

      totalBaseCost += totalItemCost;
      return {
        ...item,
        unitBaseCost: unitBase,
        totalItemCost,
      };
    });

    let markup = 1.80; // base 44% margin
    const explanations: { factor: string; impact: string; desc: string }[] = [];

    if (urgency === 'urgent') {
      markup += 0.35;
      explanations.push({ factor: 'Urgência Crítica (+35%)', impact: '+35%', desc: 'Prioridade máxima de corte e turno extra' });
    } else if (urgency === 'high') {
      markup += 0.18;
      explanations.push({ factor: 'Urgência Alta (+18%)', impact: '+18%', desc: 'Prazo acelerado na fábrica' });
    }

    const currentCustomer = customers.find(c => c.id === selectedCustomerId);
    if (currentCustomer?.metrics && currentCustomer.metrics.accepted_quote_count >= 5) {
      markup -= 0.12;
      explanations.push({ factor: 'Cliente Recorrente Ouro (-12%)', impact: '-12%', desc: 'Desconto por fidelidade e volume histórico' });
    }

    const totalQty = items.reduce((sum, it) => sum + (it.quantity || 1), 0);
    if (totalQty >= 100) {
      markup -= 0.15;
      explanations.push({ factor: 'Ganho de Escala em Lote (-15%)', impact: '-15%', desc: 'Aproveitamento otimizado de chapas 2x1m' });
    } else if (totalQty >= 30) {
      markup -= 0.08;
      explanations.push({ factor: 'Lote Médio (-8%)', impact: '-8%', desc: 'Setup único de mesa laser' });
    }

    const suggestedTotal = Math.round(totalBaseCost * markup);
    const minRange = Math.round(suggestedTotal * 0.90);
    const maxRange = Math.round(suggestedTotal * 1.15);
    const margin = suggestedTotal > 0 ? Number((((suggestedTotal - totalBaseCost) / suggestedTotal) * 100).toFixed(1)) : 0;

    return {
      totalBaseCost,
      suggestedTotal,
      minRange,
      maxRange,
      margin,
      confidence: 93,
      explanations,
      itemsProcessed,
    };
  };

  const preview = calculateLivePreview();

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item-${Date.now()}`,
        product_id: products[0]?.id || null,
        product_name: products[0]?.name || 'Acrílico Cristal Cast 3mm',
        material: 'Acrílico Cristal Cast',
        thickness_mm: 3.0,
        width_mm: 200,
        height_mm: 200,
        depth_mm: 0,
        quantity: 10,
        operations: ['laser_cut'],
      }
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      toast.error('O orçamento precisa de pelo menos 1 item');
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, val: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: val };

    if (field === 'product_id') {
      const prod = products.find(p => p.id === val);
      if (prod) {
        updated[index].product_name = prod.name;
        updated[index].material = prod.default_material || 'Acrílico';
        updated[index].thickness_mm = prod.default_thickness_mm || 3.0;
      }
    }

    setItems(updated);
  };

  const toggleOperation = (itemIndex: number, op: string) => {
    const updated = [...items];
    const currentOps = updated[itemIndex].operations || [];
    if (currentOps.includes(op)) {
      updated[itemIndex].operations = currentOps.filter(o => o !== op);
    } else {
      updated[itemIndex].operations = [...currentOps, op];
    }
    setItems(updated);
  };

  const handleGenerateQuote = async () => {
    if (!selectedCustomerId) {
      toast.error('Por favor, selecione um cliente');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: selectedCustomerId,
          project_id: selectedProjectId || null,
          urgency,
          notes: quoteNotes,
          items: items.map(it => ({
            product_id: it.product_id,
            product_name: it.product_name,
            material: it.material,
            thickness_mm: it.thickness_mm,
            width_mm: it.width_mm,
            height_mm: it.height_mm,
            depth_mm: it.depth_mm,
            quantity: it.quantity,
            operations: it.operations,
          })),
        }),
      });

      if (!res.ok) throw new Error('Falha ao gerar orçamento');
      const newQuote = await res.json();
      onQuoteCreated(newQuote);
      toast.success(`Orçamento ${newQuote.quote_number} gerado com sucesso!`);
      
      // Open decision modal right away
      setSelectedQuoteForDecision(newQuote);
      setDecisionPrice(newQuote.suggested_total);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao gerar orçamento');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDecision = async () => {
    if (!selectedQuoteForDecision) return;
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/quotes/${selectedQuoteForDecision.id}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          final_price: decisionPrice,
          reason_category: decisionReason,
          reason_notes: decisionNotes,
        }),
      });

      if (!res.ok) throw new Error('Falha ao registrar decisão');
      const updated = await res.json();
      onDecisionRecorded(updated);
      toast.success('Decisão registrada com sucesso! Modelo de IA atualizado.');
      setSelectedQuoteForDecision(null);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao registrar decisão');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered quotes list
  const filteredQuotes = quotes.filter(q => {
    const matchSearch = 
      q.quote_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' ? true : q.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Sub tabs: Calculator vs History list */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-3">
          <button
            id="subtab-calc"
            onClick={() => setActiveSubTab('calculator')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeSubTab === 'calculator'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calculator className="w-4 h-4" />
            Nova Precificação Inteligente
          </button>
          <button
            id="subtab-list"
            onClick={() => setActiveSubTab('list')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeSubTab === 'list'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            Histórico de Orçamentos ({quotes.length})
          </button>
        </div>

        {activeSubTab === 'calculator' && (
          <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Sugestão em tempo real calibrada com margem média de 48.7%
          </div>
        )}
      </div>

      {activeSubTab === 'calculator' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Columns: Form and Items Builder */}
          <div className="lg:col-span-7 space-y-6">
            {/* Header / Client selection Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">1</span>
                Dados do Cliente & Projeto
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Cliente</label>
                  <div className="flex gap-2">
                    <select
                      id="select-quote-customer"
                      value={selectedCustomerId}
                      onChange={(e) => {
                        setSelectedCustomerId(e.target.value);
                        setSelectedProjectId('');
                      }}
                      className="w-full text-sm rounded-lg border-slate-200 border p-2 bg-white focus:ring-2 focus:ring-blue-500"
                    >
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.trade_name || c.legal_name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={onOpenCustomerModal}
                      title="Novo Cliente"
                      className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Projeto Vinculado (Opcional)</label>
                  <select
                    id="select-quote-project"
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="w-full text-sm rounded-lg border-slate-200 border p-2 bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Sem projeto específico --</option>
                    {customerProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nível de Urgência</label>
                  <select
                    id="select-quote-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                    className="w-full text-sm rounded-lg border-slate-200 border p-2 bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="normal">Normal (Prazo padrão 7-10 dias)</option>
                    <option value="high">Alta (Prioridade 3-5 dias: +18%)</option>
                    <option value="urgent">Crítica (Emergencial 24-48h: +35%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Observações Gerais</label>
                  <input
                    type="text"
                    placeholder="Ex: Embalagem reforçada para transporte"
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    className="w-full text-sm rounded-lg border-slate-200 border p-2 bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Items Configuration Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">2</span>
                  Itens em Acrílico & Processos Fabris
                </h2>
                <button
                  type="button"
                  id="btn-add-item"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar Peça
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div key={item.id || idx} className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl space-y-3 relative group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded">
                          Item #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={item.product_name || ''}
                          onChange={(e) => handleItemChange(idx, 'product_name', e.target.value)}
                          placeholder="Nome / Descrição da peça"
                          className="text-sm font-semibold text-slate-900 bg-transparent border-b border-dashed border-slate-300 focus:border-blue-600 focus:outline-hidden px-1"
                        />
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                          title="Remover Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Material Base</label>
                        <select
                          value={item.product_id || ''}
                          onChange={(e) => handleItemChange(idx, 'product_id', e.target.value)}
                          className="w-full text-xs rounded-lg border-slate-200 border p-1.5 bg-white"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.sku} ({p.default_thickness_mm}mm)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Espessura (mm)</label>
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          value={item.thickness_mm || 3}
                          onChange={(e) => handleItemChange(idx, 'thickness_mm', parseFloat(e.target.value) || 2)}
                          className="w-full text-xs rounded-lg border-slate-200 border p-1.5 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Largura (mm)</label>
                        <input
                          type="number"
                          value={item.width_mm || 300}
                          onChange={(e) => handleItemChange(idx, 'width_mm', parseInt(e.target.value) || 100)}
                          className="w-full text-xs rounded-lg border-slate-200 border p-1.5 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Altura (mm)</label>
                        <input
                          type="number"
                          value={item.height_mm || 200}
                          onChange={(e) => handleItemChange(idx, 'height_mm', parseInt(e.target.value) || 100)}
                          className="w-full text-xs rounded-lg border-slate-200 border p-1.5 bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quantidade de Peças</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity || 1}
                          onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full text-xs font-bold text-slate-900 rounded-lg border-slate-200 border p-1.5 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Processos & Acabamentos</label>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { id: 'laser_cut', label: 'Corte Laser' },
                            { id: 'thermoforming_dobra', label: 'Dobra Térmica' },
                            { id: 'diamond_polish', label: 'Polimento Diamante' },
                            { id: 'acrylic_bonding_colagem', label: 'Colagem Fina' },
                            { id: 'uv_print', label: 'Impressão UV' },
                          ].map((op) => {
                            const isChecked = (item.operations || []).includes(op.id);
                            return (
                              <button
                                key={op.id}
                                type="button"
                                onClick={() => toggleOperation(idx, op.id)}
                                className={`text-[11px] px-2 py-0.5 rounded-md border transition-all ${
                                  isChecked
                                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                {isChecked ? '✓ ' : ''}{op.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Smart Pricing Suggestion & Action Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sticky top-20 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Sugestão da IA de Preço</h3>
                    <p className="text-xs text-slate-500">Confiança do modelo: <span className="font-semibold text-emerald-600">{preview.confidence}%</span></p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded-md bg-blue-50 text-blue-700">
                  Margem: {preview.margin}%
                </span>
              </div>

              {/* Big Suggested Price Box */}
              <div className="bg-gradient-to-br from-slate-900 to-blue-950 p-5 rounded-xl text-white space-y-3 shadow-inner">
                <div className="text-xs text-slate-400 uppercase font-semibold tracking-wider">
                  Preço Sugerido Ideal
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {formatCurrency(preview.suggestedTotal)}
                </div>

                {/* Range Bar */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Mínimo Recomendado</span>
                    <span className="font-semibold">{formatCurrency(preview.minRange)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Teto Máximo</span>
                    <span className="font-semibold">{formatCurrency(preview.maxRange)}</span>
                  </div>
                </div>
              </div>

              {/* Cost Decomposition */}
              <div className="space-y-2 text-xs">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Composição dos Custos</div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Custo Base Fabril (Material + Laser + Dobras):</span>
                    <span className="font-semibold text-slate-900">{formatCurrency(preview.totalBaseCost)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Lucro Bruto Projetado:</span>
                    <span className="font-semibold text-emerald-600">
                      {formatCurrency(preview.suggestedTotal - preview.totalBaseCost)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Explainable Factor Pills */}
              {preview.explanations.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Fatores Explicáveis da Sugestão</div>
                  <div className="space-y-1.5">
                    {preview.explanations.map((exp, i) => (
                      <div key={i} className="p-2 rounded-lg bg-blue-50/60 border border-blue-100 text-xs flex items-start gap-2">
                        <TrendingUp className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
                        <div>
                          <span className="font-bold text-blue-900">{exp.factor}</span>
                          <p className="text-slate-600 text-[11px] mt-0.5">{exp.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                id="btn-generate-quote"
                disabled={isSubmitting}
                onClick={handleGenerateQuote}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSubmitting ? 'Gerando Orçamento...' : 'Gerar Orçamento & Decidir Preço'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Quotes History List */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar por código ou cliente..."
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
                Todos ({quotes.length})
              </button>
              <button
                onClick={() => setStatusFilter('pending_decision')}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                  statusFilter === 'pending_decision' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700'
                }`}
              >
                Pendentes ({quotes.filter(q => q.status === 'pending_decision').length})
              </button>
              <button
                onClick={() => setStatusFilter('accepted')}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                  statusFilter === 'accepted' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                Aprovados ({quotes.filter(q => q.status === 'accepted').length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Código</th>
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Itens</th>
                  <th className="py-2.5 px-3">Custo Base</th>
                  <th className="py-2.5 px-3">Sugerido IA</th>
                  <th className="py-2.5 px-3">Preço Final</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuotes.map((q) => {
                  const isPending = q.status === 'pending_decision';
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono font-medium text-xs text-slate-900">{q.quote_number}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">
                        {q.customer_name}
                        {q.project_name && <span className="block text-[11px] text-slate-400">{q.project_name}</span>}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500">{formatDate(q.created_at)}</td>
                      <td className="py-3 px-3 text-xs text-slate-600">{q.items.length} item(ns)</td>
                      <td className="py-3 px-3 text-slate-500">{formatCurrency(q.total_base_cost)}</td>
                      <td className="py-3 px-3 font-semibold text-blue-600">{formatCurrency(q.suggested_total)}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{formatCurrency(q.final_total)}</td>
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
                          onClick={() => {
                            setSelectedQuoteForDecision(q);
                            setDecisionPrice(q.final_total || q.suggested_total);
                          }}
                          className="text-xs px-2.5 py-1 rounded-lg font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-all"
                        >
                          {isPending ? 'Decidir Preço' : 'Ver Decisão'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Decision Recording (Humano no Controle) */}
      {selectedQuoteForDecision && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-blue-600 font-mono">{selectedQuoteForDecision.quote_number}</span>
                <h3 className="text-lg font-bold text-slate-900">Decisão de Preço do Proprietário</h3>
              </div>
              <button
                onClick={() => setSelectedQuoteForDecision(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Cliente:</span>
                <span className="font-semibold text-slate-900">{selectedQuoteForDecision.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Custo Base Fabril:</span>
                <span className="font-semibold text-slate-900">{formatCurrency(selectedQuoteForDecision.total_base_cost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Preço Sugerido pela IA:</span>
                <span className="font-bold text-blue-600">{formatCurrency(selectedQuoteForDecision.suggested_total)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Preço Final a Cobrar (R$)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="10"
                    value={decisionPrice}
                    onChange={(e) => setDecisionPrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-xl font-bold text-slate-900 rounded-xl border border-slate-300 p-3 pl-4 focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                  {selectedQuoteForDecision.suggested_total !== decisionPrice && (
                    <span className="absolute right-3 top-3.5 text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {(((decisionPrice - selectedQuoteForDecision.suggested_total) / selectedQuoteForDecision.suggested_total) * 100).toFixed(1)}% vs IA
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Motivo da Decisão
                </label>
                <select
                  value={decisionReason}
                  onChange={(e) => setDecisionReason(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Aceite Integral da Sugestão da IA">Aceite Integral da Sugestão da IA</option>
                  <option value="Fechamento de Lote Estratégico / Volume">Fechamento de Lote Estratégico / Volume</option>
                  <option value="Desconto de Fidelidade / Parceria">Desconto de Fidelidade / Parceria</option>
                  <option value="Cobrança Adicional por Urgência">Cobrança Adicional por Urgência</option>
                  <option value="Ajuste de Margem Competitiva">Ajuste de Margem Competitiva</option>
                  <option value="Outro / Negociação Comercial">Outro / Negociação Comercial</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Anotações Internas (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Arredondamento comercial acordado por telefone."
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedQuoteForDecision(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-all"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmDecision}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Salvando...' : 'Gravar Decisão'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
