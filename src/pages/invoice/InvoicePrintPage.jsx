import { useEffect, useState } from 'react'

function readInvoiceData() {
  const raw = sessionStorage.getItem('invoiceData')
  return raw ? JSON.parse(raw) : null
}

export function InvoicePrintPage() {
  const [data] = useState(readInvoiceData)

  useEffect(() => {
    const timer = setTimeout(() => window.print(), 500)
    return () => clearTimeout(timer)
  }, [])

  if (!data) return <div style={{ fontFamily: 'Courier New', padding: 20 }}>Memuat...</div>

  return (
    <div id="print-target" style={{
      fontFamily: "'Courier New', Courier, monospace",
      fontSize: '11.5px',
      lineHeight: '1.6',
      padding: '20px 28px',
      maxWidth: '580px',
      margin: '0 auto',
      color: '#000',
      background: '#fff',
    }}>
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '14px', letterSpacing: '2px', textDecoration: 'underline' }}>
        {data.storeName}
      </div>
      <div style={{ textAlign: 'center', fontSize: '11px' }}>{data.storeAddress}</div>

      <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
        <div>
          <div>NOTA&nbsp;&nbsp;&nbsp;&nbsp;: {data.receiptNumber}</div>
          <div>TANGGAL : {data.dateStr}</div>
          <div>JAM&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: {data.timeStr}</div>
        </div>
        <div>
          <div>Kasir&nbsp;&nbsp;&nbsp;&nbsp;: {data.cashierName}</div>
          <div>Shift&nbsp;&nbsp;&nbsp;&nbsp;: {data.shiftType}</div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #000', marginTop: '10px' }} />
      <div style={{ display: 'grid', gridTemplateColumns: '30px 1fr 80px 90px 55px 90px', fontSize: '11px', fontWeight: 'bold', padding: '3px 0' }}>
        <span>NO</span>
        <span>NAMA BARANG</span>
        <span style={{ textAlign: 'center' }}>QTY</span>
        <span style={{ textAlign: 'right' }}>HARGA</span>
        <span style={{ textAlign: 'center' }}>DISC</span>
        <span style={{ textAlign: 'right' }}>SUBTOTAL</span>
      </div>
      <div style={{ borderTop: '1px solid #000', borderBottom: '1px solid #000', marginBottom: '4px' }} />

      {data.items.map(item => (
        <div key={item.no} style={{ display: 'grid', gridTemplateColumns: '30px 1fr 80px 90px 55px 90px', fontSize: '11px', padding: '2px 0' }}>
          <span>{item.no}</span>
          <span>{item.productName}</span>
          <span style={{ textAlign: 'center' }}>{item.qty}</span>
          <span style={{ textAlign: 'right' }}>{item.unitPrice}</span>
          <span style={{ textAlign: 'center' }}>{item.discDisplay}</span>
          <span style={{ textAlign: 'right' }}>{item.lineTotal}</span>
        </div>
      ))}

      <div style={{ borderTop: '1px solid #000', marginTop: '8px' }} />
      <div style={{ borderTop: '1px solid #000', marginTop: '2px', marginBottom: '8px' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
        <div style={{ flex: 1, maxWidth: '55%' }}>
          <div style={{ fontSize: '11px' }}>Keterangan:</div>
          <div style={{ fontSize: '10px', color: '#333', marginTop: '2px' }}>1. {data.footerNote1}</div>
          <div style={{ fontSize: '10px', color: '#333', marginTop: '2px' }}>2. {data.footerNote2}</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '11px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
            <span>SubTotal :Rp</span><span>{data.subtotal}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
            <span>Disc&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:Rp</span><span>{data.discountTotal}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
            <span>Total&nbsp;&nbsp;&nbsp;&nbsp;:Rp</span><span>{data.grandTotal}</span>
          </div>
          <div style={{ borderTop: '1px solid #000', margin: '3px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
            <span>Bayar&nbsp;&nbsp;&nbsp;&nbsp;:Rp</span><span>{data.paidAmount}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', fontWeight: 'bold' }}>
            <span>Kembali&nbsp;&nbsp;:Rp</span><span>{data.changeAmount}</span>
          </div>
          <div style={{ textAlign: 'left', fontWeight: 'bold', marginTop: '4px' }}>{data.paymentMethod}</div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #000', marginTop: '12px' }} />
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '11px', marginTop: '4px' }}>
        {data.footerLine1}
      </div>
      <div style={{ borderTop: '1px solid #000', marginTop: '4px' }} />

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
