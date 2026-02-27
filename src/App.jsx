import { useState, useCallback, useRef } from 'react'
import InvoiceForm from './components/InvoiceForm'
import InvoicePreview from './components/InvoicePreview'
import { exportToPdf } from './utils/pdfExport'

const TAX_OPTIONS = [
  { id: 'uk-vat', name: 'UK VAT', rate: 20, symbol: '%' },
  { id: 'us-sales', name: 'US Sales Tax', rate: 8.5, symbol: '%' },
  { id: 'eu-vat', name: 'EU VAT', rate: 21, symbol: '%' },
  { id: 'gst-au', name: 'Australia GST', rate: 10, symbol: '%' },
  { id: 'gst-ca', name: 'Canada GST', rate: 5, symbol: '%' },
  { id: 'none', name: 'No Tax', rate: 0, symbol: '%' },
]

const initialInvoice = {
  invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
  invoiceDate: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  from: {
    name: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    email: '',
    phone: '',
  },
  to: {
    name: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    email: '',
  },
  lineItems: [
    { id: 1, description: '', quantity: 1, unitPrice: 0, amount: 0 },
  ],
  taxOption: 'uk-vat',
  notes: '',
  terms: 'Payment is due within 30 days of invoice date.',
  logo: null,
  currency: 'GBP',
  customization: {
    primaryColor: '#0f766e',
    accentColor: '#14b8a6',
    fontFamily: 'DM Sans',
  },
}

function App() {
  const [invoice, setInvoice] = useState(initialInvoice)
  const [activeTab, setActiveTab] = useState('edit')
  const pdfSourceRef = useRef(null)

  const updateInvoice = useCallback((updates) => {
    setInvoice(prev => ({ ...prev, ...updates }))
  }, [])

  const updateLineItem = useCallback((id, updates) => {
    setInvoice(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }))
  }, [])

  const addLineItem = useCallback(() => {
    setInvoice(prev => ({
      ...prev,
      lineItems: [
        ...prev.lineItems,
        {
          id: Math.max(...prev.lineItems.map(i => i.id), 0) + 1,
          description: '',
          quantity: 1,
          unitPrice: 0,
          amount: 0,
        },
      ],
    }))
  }, [])

  const removeLineItem = useCallback((id) => {
    setInvoice(prev => ({
      ...prev,
      lineItems: prev.lineItems.filter(item => item.id !== id).length > 0
        ? prev.lineItems.filter(item => item.id !== id)
        : [{ id: 1, description: '', quantity: 1, unitPrice: 0, amount: 0 }],
    }))
  }, [])

  const handleExportPdf = useCallback(async () => {
    if (pdfSourceRef.current) {
      await exportToPdf(pdfSourceRef.current)
    }
  }, [])

  const taxConfig = TAX_OPTIONS.find(t => t.id === invoice.taxOption) || TAX_OPTIONS[0]

  return (
    <div className="min-h-screen">
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">
              Invoice Generator
            </h1>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab(activeTab === 'edit' ? 'preview' : 'edit')}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {activeTab === 'edit' ? 'Preview' : 'Edit'}
              </button>
              <button
                onClick={handleExportPdf}
                className="px-4 py-2 text-sm font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
              >
                Export PDF
              </button>
            </div>
          </div>
          <div className="flex gap-1 mt-2">
            <TabButton active={activeTab === 'edit'} onClick={() => setActiveTab('edit')}>
              Edit
            </TabButton>
            <TabButton active={activeTab === 'preview'} onClick={() => setActiveTab('preview')}>
              Preview
            </TabButton>
          </div>
        </div>
      </header>

      {/* Off-screen PDF source - same HTML as preview for identical output */}
      <div
        ref={pdfSourceRef}
        className="pdf-source"
        aria-hidden="true"
      >
        <InvoicePreview invoice={invoice} taxConfig={taxConfig} forPdf />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'edit' ? (
          <InvoiceForm
            invoice={invoice}
            taxOptions={TAX_OPTIONS}
            updateInvoice={updateInvoice}
            updateLineItem={updateLineItem}
            addLineItem={addLineItem}
            removeLineItem={removeLineItem}
          />
        ) : (
          <InvoicePreview invoice={invoice} taxConfig={taxConfig} forPdf />
        )}
      </main>
    </div>
  )
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
        active ? 'bg-teal-100 text-teal-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
      }`}
    >
      {children}
    </button>
  )
}

export default App
