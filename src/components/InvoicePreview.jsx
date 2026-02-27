function InvoicePreview({ invoice, taxConfig, forPdf = false }) {
  const primary = invoice.customization?.primaryColor || '#0f766e'
  const accent = invoice.customization?.accentColor || '#14b8a6'
  const font = invoice.customization?.fontFamily || 'DM Sans'

  const subtotal = invoice.lineItems.reduce((sum, item) => sum + (item.amount || 0), 0)
  const taxAmount = subtotal * (taxConfig.rate / 100)
  const total = subtotal + taxAmount

  const formatCurrency = (amount) => {
    const symbols = { GBP: '£', USD: '$', EUR: '€', AUD: '$', CAD: '$' }
    const sym = symbols[invoice.currency] || invoice.currency + ' '
    return `${sym}${Number(amount).toFixed(2)}`
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <div className={forPdf ? 'pdf-invoice-wrapper' : 'flex justify-center'}>
      <div
        data-pdf-source
        data-invoice-number={invoice.invoiceNumber}
        className={`bg-white overflow-hidden w-full ${forPdf ? 'pdf-invoice' : 'shadow-xl rounded-lg max-w-3xl'}`}
        style={{ fontFamily: font, ...(forPdf && { width: '210mm', minHeight: '297mm' }) }}
      >
        <div
          className="h-2"
          style={{ backgroundColor: primary }}
        />
        <div className="p-8 sm:p-12">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mb-10">
            <div>
              {invoice.logo && (
                <img src={invoice.logo} alt="Logo" className="h-14 object-contain mb-4" />
              )}
              <h1 className="text-3xl font-bold text-slate-800" style={{ color: primary }}>
                INVOICE
              </h1>
              <p className="text-slate-500 text-sm mt-1">{invoice.invoiceNumber}</p>
            </div>
            <div className="text-right text-sm text-slate-600">
              <p className="font-semibold text-slate-800">{invoice.from.name || 'Your Business'}</p>
              {invoice.from.address && <p>{invoice.from.address}</p>}
              {(invoice.from.city || invoice.from.postalCode) && (
                <p>{[invoice.from.city, invoice.from.postalCode].filter(Boolean).join(', ')}</p>
              )}
              {invoice.from.country && <p>{invoice.from.country}</p>}
              {invoice.from.email && <p className="mt-1">{invoice.from.email}</p>}
              {invoice.from.phone && <p>{invoice.from.phone}</p>}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-8 mb-10">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bill To</p>
              <p className="font-semibold text-slate-800">{invoice.to.name || 'Client Name'}</p>
              {invoice.to.address && <p className="text-slate-600 text-sm">{invoice.to.address}</p>}
              {(invoice.to.city || invoice.to.postalCode) && (
                <p className="text-slate-600 text-sm">{[invoice.to.city, invoice.to.postalCode].filter(Boolean).join(', ')}</p>
              )}
              {invoice.to.country && <p className="text-slate-600 text-sm">{invoice.to.country}</p>}
              {invoice.to.email && <p className="text-slate-600 text-sm mt-1">{invoice.to.email}</p>}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Invoice Date</span>
                <span className="font-medium text-slate-800">{formatDate(invoice.invoiceDate)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Due Date</span>
                <span className="font-medium text-slate-800">{formatDate(invoice.dueDate)}</span>
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: primary, color: 'white' }}>
                  <th className="text-left py-3 px-4 font-semibold">Description</th>
                  <th className="text-right py-3 px-4 font-semibold">Qty</th>
                  <th className="text-right py-3 px-4 font-semibold">Unit Price</th>
                  <th className="text-right py-3 px-4 font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((item, i) => (
                  <tr
                    key={item.id}
                    className={i % 2 === 0 ? 'bg-slate-50' : 'bg-white'}
                  >
                    <td className="py-3 px-4 text-slate-800">{item.description || '—'}</td>
                    <td className="py-3 px-4 text-right text-slate-600">{item.quantity || 0}</td>
                    <td className="py-3 px-4 text-right text-slate-600">{formatCurrency(item.unitPrice || 0)}</td>
                    <td className="py-3 px-4 text-right font-medium text-slate-800">{formatCurrency(item.amount || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-6">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium text-slate-800">{formatCurrency(subtotal)}</span>
              </div>
              {taxConfig.rate > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">{taxConfig.name} ({taxConfig.rate}%)</span>
                  <span className="font-medium text-slate-800">{formatCurrency(taxAmount)}</span>
                </div>
              )}
              <div
                className="flex justify-between py-2 px-3 rounded-lg font-semibold text-lg"
                style={{ backgroundColor: `${accent}20`, color: primary }}
              >
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>

          {(invoice.notes || invoice.terms) && (
            <div className="mt-10 pt-6 border-t border-slate-200 space-y-4">
              {invoice.notes && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Notes</p>
                  <p className="text-sm text-slate-600">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Terms</p>
                  <p className="text-sm text-slate-600">{invoice.terms}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default InvoicePreview
