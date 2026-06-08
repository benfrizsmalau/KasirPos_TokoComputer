import { useEffect, useState } from 'react'
import { formatShiftReport } from '../../domain/print/shiftReportFormatter.js'

function readShiftReportData() {
  const raw = sessionStorage.getItem('shiftReportData')
  if (!raw) return null
  const { shift, sales, settings } = JSON.parse(raw)
  return formatShiftReport(shift, sales, settings)
}

export function ShiftReportPrintPage() {
  const [data] = useState(readShiftReportData)

  useEffect(() => {
    const timer = setTimeout(() => window.print(), 500)
    return () => clearTimeout(timer)
  }, [])

  if (!data) return <div style={{ fontFamily: 'Courier New', padding: 20 }}>Memuat...</div>

  return (
    <div id="print-target" style={{
      fontFamily: "'Courier New', Courier, monospace",
      fontSize: '12px',
      lineHeight: '1.7',
      padding: '20px 24px',
      maxWidth: '420px',
      margin: '0 auto',
      color: '#000',
      background: '#fff',
    }}>
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '15px' }}>{data.storeName}</div>
      <div style={{ textAlign: 'center', fontSize: '11px' }}>{data.storeAddress}</div>
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '12px', marginTop: '4px' }}>LAPORAN SHIFT</div>
      <div style={{ color: '#666', fontSize: '11px', margin: '6px 0', letterSpacing: '2px' }}>- - - - - - - - - - - - - - - - - - - - - - - - - -</div>

      <div>Shift&nbsp;&nbsp;&nbsp;: {data.shiftType}</div>
      <div>Kasir&nbsp;&nbsp;: {data.cashierName}</div>
      <div>Buka&nbsp;&nbsp;&nbsp;: {data.openedAt}</div>
      <div>Tutup&nbsp;&nbsp;: {data.closedAt}</div>

      <div style={{ color: '#666', fontSize: '11px', margin: '6px 0', letterSpacing: '2px' }}>- - - - - - - - - - - - - - - - - - - - - - - - - -</div>
      <div style={{ fontWeight: 'bold' }}>RINGKASAN TRANSAKSI</div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Jumlah Nota</span><span>{data.totalTransactions}</span></div>

      <div style={{ color: '#666', fontSize: '11px', margin: '6px 0', letterSpacing: '2px' }}>- - - - - - - - - - - - - - - - - - - - - - - - - -</div>
      <div style={{ fontWeight: 'bold' }}>METODE PEMBAYARAN</div>
      {Object.entries(data.paymentBreakdown).map(([method, amount]) => (
        <div key={method} style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{method}</span><span>Rp. {amount}</span>
        </div>
      ))}

      {data.recentSales.length > 0 && (
        <>
          <div style={{ color: '#666', fontSize: '11px', margin: '6px 0', letterSpacing: '2px' }}>- - - - - - - - - - - - - - - - - - - - - - - - - -</div>
          <div style={{ fontWeight: 'bold' }}>TRANSAKSI TERAKHIR</div>
          {data.recentSales.map(sale => (
            <div key={sale.receiptNumber} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
              <span>{sale.receiptNumber}</span>
              <span>{sale.paymentMethod}</span>
              <span>{sale.grandTotal}</span>
            </div>
          ))}
        </>
      )}

      <div style={{ color: '#666', fontSize: '11px', margin: '6px 0', letterSpacing: '2px' }}>- - - - - - - - - - - - - - - - - - - - - - - - - -</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
        <span>TOTAL OMZET</span><span>Rp. {data.totalOmzet}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Total Diskon</span><span>Rp. {data.totalDiscount}</span>
      </div>

      <div style={{ color: '#666', fontSize: '11px', margin: '6px 0', letterSpacing: '2px' }}>- - - - - - - - - - - - - - - - - - - - - - - - - -</div>
      <div style={{ textAlign: 'center', fontSize: '11px', color: '#666' }}>Dicetak: {new Date().toLocaleString('id-ID')}</div>
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '12px' }}>** TUTUP SHIFT {data.shiftType} **</div>

      <style>{`
        @media print {
          body { background: #fff !important; }
          #root { display: block !important; }
          #print-target { display: block !important; }
          @page { size: A5; margin: 10mm 15mm; }
        }
      `}</style>
    </div>
  )
}
