import { useCallback } from 'react'

function InvoiceForm({
  invoice,
  taxOptions,
  updateInvoice,
  updateLineItem,
  addLineItem,
  removeLineItem,
}) {
  const handleLogoChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => updateInvoice({ logo: ev.target?.result })
      reader.readAsDataURL(file)
    }
  }, [updateInvoice])

  const handleLineItemChange = useCallback((id, field, value) => {
    const numValue = ['quantity', 'unitPrice', 'amount'].includes(field) ? parseFloat(value) || 0 : value
    updateLineItem(id, { [field]: numValue })
    if (['quantity', 'unitPrice'].includes(field)) {
      const item = invoice.lineItems.find(i => i.id === id)
      const qty = field === 'quantity' ? numValue : (item?.quantity ?? 1)
      const price = field === 'unitPrice' ? numValue : (item?.unitPrice ?? 0)
      updateLineItem(id, { amount: qty * price })
    }
  }, [invoice.lineItems, updateLineItem])

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Section title="Invoice Details">
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Invoice Number" value={invoice.invoiceNumber} onChange={(v) => updateInvoice({ invoiceNumber: v })} />
            <Field label="Invoice Date" type="date" value={invoice.invoiceDate} onChange={(v) => updateInvoice({ invoiceDate: v })} />
            <Field label="Due Date" type="date" value={invoice.dueDate} onChange={(v) => updateInvoice({ dueDate: v })} />
          </div>
        </Section>

        <Section title="From (Your Business)">
          <LogoUpload logo={invoice.logo} onChange={handleLogoChange} onRemove={() => updateInvoice({ logo: null })} />
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <Field label="Business Name" value={invoice.from.name} onChange={(v) => updateInvoice({ from: { ...invoice.from, name: v } })} />
            <Field label="Email" type="email" value={invoice.from.email} onChange={(v) => updateInvoice({ from: { ...invoice.from, email: v } })} />
            <Field label="Address" value={invoice.from.address} onChange={(v) => updateInvoice({ from: { ...invoice.from, address: v } })} className="sm:col-span-2" />
            <Field label="City" value={invoice.from.city} onChange={(v) => updateInvoice({ from: { ...invoice.from, city: v } })} />
            <Field label="Postal Code" value={invoice.from.postalCode} onChange={(v) => updateInvoice({ from: { ...invoice.from, postalCode: v } })} />
            <Field label="Country" value={invoice.from.country} onChange={(v) => updateInvoice({ from: { ...invoice.from, country: v } })} />
            <Field label="Phone" value={invoice.from.phone} onChange={(v) => updateInvoice({ from: { ...invoice.from, phone: v } })} />
          </div>
        </Section>

        <Section title="Bill To (Client)">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Client Name" value={invoice.to.name} onChange={(v) => updateInvoice({ to: { ...invoice.to, name: v } })} />
            <Field label="Email" type="email" value={invoice.to.email} onChange={(v) => updateInvoice({ to: { ...invoice.to, email: v } })} />
            <Field label="Address" value={invoice.to.address} onChange={(v) => updateInvoice({ to: { ...invoice.to, address: v } })} className="sm:col-span-2" />
            <Field label="City" value={invoice.to.city} onChange={(v) => updateInvoice({ to: { ...invoice.to, city: v } })} />
            <Field label="Postal Code" value={invoice.to.postalCode} onChange={(v) => updateInvoice({ to: { ...invoice.to, postalCode: v } })} />
            <Field label="Country" value={invoice.to.country} onChange={(v) => updateInvoice({ to: { ...invoice.to, country: v } })} />
          </div>
        </Section>

        <Section title="Line Items">
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-2 text-xs font-medium text-slate-500 uppercase tracking-wider">
              <div className="col-span-5">Description</div>
              <div className="col-span-2">Qty</div>
              <div className="col-span-2">Unit Price</div>
              <div className="col-span-2">Amount</div>
              <div className="col-span-1" />
            </div>
            {invoice.lineItems.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => handleLineItemChange(item.id, 'description', e.target.value)}
                  placeholder="Item description"
                  className="col-span-5 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={item.quantity || ''}
                  onChange={(e) => handleLineItemChange(item.id, 'quantity', e.target.value)}
                  className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unitPrice || ''}
                  onChange={(e) => handleLineItemChange(item.id, 'unitPrice', e.target.value)}
                  className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <div className="col-span-2 px-3 py-2 text-sm text-slate-600 font-medium">
                  {formatCurrency(item.amount, invoice.currency)}
                </div>
                <button
                  onClick={() => removeLineItem(item.id)}
                  className="col-span-1 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove item"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
            <button
              onClick={addLineItem}
              className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-sm text-slate-500 hover:border-teal-400 hover:text-teal-600 transition-colors"
            >
              + Add Line Item
            </button>
          </div>
        </Section>

        <Section title="Notes & Terms">
          <textarea
            value={invoice.notes}
            onChange={(e) => updateInvoice({ notes: e.target.value })}
            placeholder="Additional notes..."
            rows={2}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
          <textarea
            value={invoice.terms}
            onChange={(e) => updateInvoice({ terms: e.target.value })}
            placeholder="Payment terms..."
            rows={2}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm mt-2 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
        </Section>
      </div>

      <div className="space-y-6">
        <Section title="Tax & Currency">
          <label className="block text-sm font-medium text-slate-700 mb-2">Tax</label>
          <select
            value={invoice.taxOption}
            onChange={(e) => updateInvoice({ taxOption: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          >
            {taxOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name} {opt.rate > 0 ? `(${opt.rate}%)` : ''}
              </option>
            ))}
          </select>
          <label className="block text-sm font-medium text-slate-700 mt-4 mb-2">Currency</label>
          <select
            value={invoice.currency}
            onChange={(e) => updateInvoice({ currency: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="GBP">GBP (£)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="AUD">AUD ($)</option>
            <option value="CAD">CAD ($)</option>
          </select>
        </Section>

        <Section title="Customization">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Primary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={invoice.customization?.primaryColor || '#0f766e'}
                  onChange={(e) => updateInvoice({
                    customization: { ...invoice.customization, primaryColor: e.target.value },
                  })}
                  className="h-10 w-14 rounded cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={invoice.customization?.primaryColor || '#0f766e'}
                  onChange={(e) => updateInvoice({
                    customization: { ...invoice.customization, primaryColor: e.target.value },
                  })}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={invoice.customization?.accentColor || '#14b8a6'}
                  onChange={(e) => updateInvoice({
                    customization: { ...invoice.customization, accentColor: e.target.value },
                  })}
                  className="h-10 w-14 rounded cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={invoice.customization?.accentColor || '#14b8a6'}
                  onChange={(e) => updateInvoice({
                    customization: { ...invoice.customization, accentColor: e.target.value },
                  })}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Font</label>
              <select
                value={invoice.customization?.fontFamily || 'DM Sans'}
                onChange={(e) => updateInvoice({
                  customization: { ...invoice.customization, fontFamily: e.target.value },
                })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="DM Sans">DM Sans</option>
                <option value="Inter">Inter</option>
                <option value="Georgia">Georgia</option>
                <option value="system-ui">System UI</option>
              </select>
            </div>
          </div>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">{title}</h2>
      {children}
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', className = '' }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
      />
    </div>
  )
}

function LogoUpload({ logo, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-4">
      {logo ? (
        <div className="relative">
          <img src={logo} alt="Logo" className="h-16 object-contain" />
          <button
            onClick={onRemove}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600"
          >
            ×
          </button>
        </div>
      ) : (
        <div className="h-16 w-32 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-slate-400 text-sm">
          No logo
        </div>
      )}
      <label className="cursor-pointer">
        <span className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors">
          {logo ? 'Change Logo' : 'Upload Logo'}
        </span>
        <input type="file" accept="image/*" onChange={onChange} className="hidden" />
      </label>
    </div>
  )
}

function formatCurrency(amount, currency) {
  const symbols = { GBP: '£', USD: '$', EUR: '€', AUD: '$', CAD: '$' }
  const sym = symbols[currency] || currency + ' '
  return `${sym}${Number(amount).toFixed(2)}`
}

export default InvoiceForm
