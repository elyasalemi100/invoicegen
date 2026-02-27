import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

/**
 * Exports the invoice by capturing the visible preview HTML and converting to PDF.
 * Preview and PDF are identical since we capture exactly what's on screen.
 */
export async function exportToPdf(element) {
  if (!element) {
    console.error('PDF source element not found')
    return
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  })

  const imgData = canvas.toDataURL('image/png')
  const pageWidth = 210 // A4 mm
  const pageHeight = 297 // A4 mm
  const imgAspect = canvas.height / canvas.width
  let imgW = pageWidth
  let imgH = imgW * imgAspect

  if (imgH > pageHeight) {
    imgH = pageHeight
    imgW = imgH / imgAspect
  }

  const doc = new jsPDF({
    format: 'a4',
    unit: 'mm',
    hotfixes: ['px_scaling'],
  })

  doc.addImage(imgData, 'PNG', 0, 0, imgW, imgH)

  const invoiceNumber = element.getAttribute('data-invoice-number') || 'invoice'
  doc.save(`invoice-${invoiceNumber}.pdf`)
}
