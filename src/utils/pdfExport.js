import { jsPDF } from 'jspdf'

export async function exportToPdf(invoice, taxOptions) {
  const taxConfig = taxOptions.find(t => t.id === invoice.taxOption) || taxOptions[0]
  const primary = invoice.customization?.primaryColor || '#0f766e'
  const accent = invoice.customization?.accentColor || '#14b8a6'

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

  const doc = new jsPDF({ format: 'a4', unit: 'mm' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  let y = 20

  doc.setFillColor(primary)
  doc.rect(0, 0, pageWidth, 8, 'F')
  y = 25

  if (invoice.logo) {
    try {
      const format = invoice.logo.includes('image/png') ? 'PNG' : 'JPEG'
      doc.addImage(invoice.logo, format, margin, y, 40, 15)
      y += 25
    } catch {
      y += 5
    }
  } else {
    doc.setFontSize(24)
    doc.setTextColor(primary)
    doc.setFont('helvetica', 'bold')
    doc.text('INVOICE', margin, y + 8)
    y += 15
  }

  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.setFont('helvetica', 'normal')
  doc.text(invoice.invoiceNumber, margin, y)
  y += 10

  doc.setFontSize(11)
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'bold')
  doc.text(invoice.from.name || 'Your Business', margin, y)
  doc.setFont('helvetica', 'normal')
  y += 6
  if (invoice.from.address) { doc.text(invoice.from.address, margin, y); y += 6 }
  if (invoice.from.city || invoice.from.postalCode) {
    doc.text([invoice.from.city, invoice.from.postalCode].filter(Boolean).join(', '), margin, y)
    y += 6
  }
  if (invoice.from.country) { doc.text(invoice.from.country, margin, y); y += 6 }
  if (invoice.from.email) { doc.text(invoice.from.email, margin, y); y += 6 }
  if (invoice.from.phone) { doc.text(invoice.from.phone, margin, y); y += 6 }
  y += 8

  doc.setFont('helvetica', 'bold')
  doc.text('Bill To', margin, y)
  doc.setFont('helvetica', 'normal')
  y += 6
  doc.text(invoice.to.name || 'Client Name', margin, y)
  y += 6
  if (invoice.to.address) { doc.text(invoice.to.address, margin, y); y += 6 }
  if (invoice.to.city || invoice.to.postalCode) {
    doc.text([invoice.to.city, invoice.to.postalCode].filter(Boolean).join(', '), margin, y)
    y += 6
  }
  if (invoice.to.country) { doc.text(invoice.to.country, margin, y); y += 6 }
  if (invoice.to.email) { doc.text(invoice.to.email, margin, y); y += 6 }
  y += 8

  doc.setFontSize(9)
  doc.text(`Invoice Date: ${formatDate(invoice.invoiceDate)}`, pageWidth - margin - 50, 45)
  doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, pageWidth - margin - 50, 51)
  y = 65

  doc.setFillColor(primary)
  doc.rect(margin, y, pageWidth - 2 * margin, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('Description', margin + 2, y + 5.5)
  doc.text('Qty', pageWidth - margin - 55, y + 5.5, { align: 'right' })
  doc.text('Unit Price', pageWidth - margin - 40, y + 5.5, { align: 'right' })
  doc.text('Amount', pageWidth - margin - 15, y + 5.5, { align: 'right' })
  y += 10

  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'normal')
  invoice.lineItems.forEach((item, i) => {
    if (y > 270) {
      doc.addPage()
      y = 20
    }
    const bg = i % 2 === 0 ? [248, 250, 252] : [255, 255, 255]
    doc.setFillColor(...bg)
    doc.rect(margin, y, pageWidth - 2 * margin, 8, 'F')
    doc.text((item.description || '—').substring(0, 45), margin + 2, y + 5.5)
    doc.text(String(item.quantity || 0), pageWidth - margin - 55, y + 5.5, { align: 'right' })
    doc.text(formatCurrency(item.unitPrice || 0), pageWidth - margin - 40, y + 5.5, { align: 'right' })
    doc.text(formatCurrency(item.amount || 0), pageWidth - margin - 15, y + 5.5, { align: 'right' })
    y += 8
  })
  y += 10

  const totalsX = pageWidth - margin - 60
  doc.text('Subtotal', totalsX, y)
  doc.text(formatCurrency(subtotal), pageWidth - margin - 5, y, { align: 'right' })
  y += 6
  if (taxConfig.rate > 0) {
    doc.text(`${taxConfig.name} (${taxConfig.rate}%)`, totalsX, y)
    doc.text(formatCurrency(taxAmount), pageWidth - margin - 5, y, { align: 'right' })
    y += 6
  }
  doc.setFillColor(200, 230, 230)
  doc.rect(totalsX - 5, y - 5, 65, 12, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Total', totalsX, y + 3)
  doc.text(formatCurrency(total), pageWidth - margin - 5, y + 3, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  y += 20

  if (invoice.notes || invoice.terms) {
    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)
    if (invoice.notes) {
      doc.text('Notes:', margin, y)
      doc.text(invoice.notes.substring(0, 90), margin, y + 6)
      y += 16
    }
    if (invoice.terms) {
      doc.text('Terms:', margin, y)
      doc.text(invoice.terms.substring(0, 90), margin, y + 6)
    }
  }

  doc.save(`invoice-${invoice.invoiceNumber}.pdf`)
}
