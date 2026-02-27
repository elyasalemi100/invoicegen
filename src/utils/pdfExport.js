import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

/**
 * Exports the invoice by capturing the HTML preview and converting to PDF.
 * Preview and PDF are identical since they use the same source.
 */
export async function exportToPdf(pdfSourceElement) {
  if (!pdfSourceElement) {
    console.error('PDF source element not found')
    return
  }

  // html2canvas needs element in viewport - temporarily move into view
  const el = pdfSourceElement
  const origStyle = el.getAttribute('style') || ''
  el.style.cssText = 'position:fixed;left:0;top:0;width:210mm;z-index:9999;opacity:0.01;pointer-events:none'
  await new Promise((r) => requestAnimationFrame(r))

  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  })

  const imgData = canvas.toDataURL('image/png')
  const imgWidth = 210 // A4 width in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width

  const doc = new jsPDF({
    format: 'a4',
    unit: 'mm',
    hotfixes: ['px_scaling'],
  })

  const pageHeight = doc.internal.pageSize.getHeight()
  let heightLeft = imgHeight
  let position = 0
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
  heightLeft -= pageHeight

  while (heightLeft > 0) {
    position = heightLeft - imgHeight
    doc.addPage()
    doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }

  el.style.cssText = origStyle

  const invoiceNumber = pdfSourceElement.querySelector('[data-invoice-number]')?.textContent || 'invoice'
  doc.save(`invoice-${invoiceNumber}.pdf`)
}
