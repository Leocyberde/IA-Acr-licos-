import React, { useState, useEffect } from 'react';
import { Navigation, TabType } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { QuotesCalculatorView } from './components/QuotesCalculatorView';
import { CustomersView } from './components/CustomersView';
import { ProductsView } from './components/ProductsView';
import { ProjectsView } from './components/ProjectsView';
import { DecisionsAuditView } from './components/DecisionsAuditView';
import { CustomerModal } from './components/CustomerModal';
import { ProductModal } from './components/ProductModal';
import { ProjectModal } from './components/ProjectModal';
import { CustomerDetailDrawer } from './components/CustomerDetailDrawer';
import { Customer, Product, Project, Quote, ModelMetrics } from './types';
import { toast } from 'sonner';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [loading, setLoading] = useState(true);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);

  // Modals state
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);

  const [selectedCustomerForDrawer, setSelectedCustomerForDrawer] = useState<Customer | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [custRes, prodRes, projRes, quoteRes, metricRes] = await Promise.all([
        fetch('/api/customers').then(r => r.json()),
        fetch('/api/products').then(r => r.json()),
        fetch('/api/projects').then(r => r.json()),
        fetch('/api/quotes').then(r => r.json()),
        fetch('/api/models/metrics').then(r => r.json()),
      ]);

      setCustomers(custRes.items || []);
      setProducts(prodRes.items || []);
      setProjects(projRes.items || []);
      setQuotes(quoteRes.items || []);
      setMetrics(metricRes || null);
    } catch (err: any) {
      console.error('Error fetching initial data:', err);
      toast.error('Erro ao conectar ao servidor de precificação');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers for state updates
  const handleCustomerSaved = (saved: Customer) => {
    setCustomers(prev => {
      const idx = prev.findIndex(c => c.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleProductSaved = (saved: Product) => {
    setProducts(prev => {
      const idx = prev.findIndex(p => p.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleProjectSaved = (saved: Project) => {
    setProjects(prev => {
      const idx = prev.findIndex(p => p.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleQuoteCreated = (newQuote: Quote) => {
    setQuotes(prev => [newQuote, ...prev]);
  };

  const handleDecisionRecorded = (updatedQuote: Quote) => {
    setQuotes(prev => prev.map(q => q.id === updatedQuote.id ? updatedQuote : q));
    // Refresh metrics and customers to update revenue totals
    fetch('/api/models/metrics').then(r => r.json()).then(setMetrics).catch(() => {});
    fetch('/api/customers').then(r => r.json()).then(res => setCustomers(res.items || [])).catch(() => {});
  };

  const pendingQuotesCount = quotes.filter(q => q.status === 'pending_decision').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <Navigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingQuotesCount={pendingQuotesCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-medium">Carregando sistema de precificação...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                quotes={quotes}
                customers={customers}
                metrics={metrics}
                onNavigate={setActiveTab}
                onOpenNewQuote={() => setActiveTab('quotes')}
                onSelectQuote={(_q) => setActiveTab('quotes')}
              />
            )}

            {activeTab === 'quotes' && (
              <QuotesCalculatorView
                quotes={quotes}
                customers={customers}
                products={products}
                projects={projects}
                onQuoteCreated={handleQuoteCreated}
                onDecisionRecorded={handleDecisionRecorded}
                onOpenCustomerModal={() => {
                  setCustomerToEdit(null);
                  setIsCustomerModalOpen(true);
                }}
              />
            )}

            {activeTab === 'customers' && (
              <CustomersView
                customers={customers}
                onOpenCustomerModal={(cust) => {
                  setCustomerToEdit(cust || null);
                  setIsCustomerModalOpen(true);
                }}
                onSelectCustomer={(cust) => setSelectedCustomerForDrawer(cust)}
              />
            )}

            {activeTab === 'products' && (
              <ProductsView
                products={products}
                onOpenProductModal={(prod) => {
                  setProductToEdit(prod || null);
                  setIsProductModalOpen(true);
                }}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsView
                projects={projects}
                customers={customers}
                onOpenProjectModal={(proj) => {
                  setProjectToEdit(proj || null);
                  setIsProjectModalOpen(true);
                }}
              />
            )}

            {activeTab === 'audit' && (
              <DecisionsAuditView metrics={metrics} />
            )}
          </>
        )}
      </main>

      {/* Customer Create/Edit Modal */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => {
          setIsCustomerModalOpen(false);
          setCustomerToEdit(null);
        }}
        customerToEdit={customerToEdit}
        onCustomerSaved={handleCustomerSaved}
      />

      {/* Product Create/Edit Modal */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
        onProductSaved={handleProductSaved}
      />

      {/* Project Create/Edit Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => {
          setIsProjectModalOpen(false);
          setProjectToEdit(null);
        }}
        customers={customers}
        projectToEdit={projectToEdit}
        onProjectSaved={handleProjectSaved}
      />

      {/* Customer Detail Drawer */}
      <CustomerDetailDrawer
        customer={selectedCustomerForDrawer}
        quotes={quotes}
        projects={projects}
        onClose={() => setSelectedCustomerForDrawer(null)}
        onEditCustomer={(cust) => {
          setSelectedCustomerForDrawer(null);
          setCustomerToEdit(cust);
          setIsCustomerModalOpen(true);
        }}
        onSelectQuote={(_q) => {
          setSelectedCustomerForDrawer(null);
          setActiveTab('quotes');
        }}
      />
    </div>
  );
}
