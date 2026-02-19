import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@/components/ui/button';
import { Printer, FileText } from 'lucide-react';

interface InvoicePrintProps {
  order: any;
  items: any[];
  customer: any;
  payments: any[];
}

export default function InvoicePrint({ order, items, customer, payments }: InvoicePrintProps) {
  const thermalRef = useRef<HTMLDivElement>(null);
  const a4Ref = useRef<HTMLDivElement>(null);

  const handlePrintThermal = useReactToPrint({
    content: () => thermalRef.current,
    documentTitle: `Receipt-${order.receiptNumber}`,
  });

  const handlePrintA4 = useReactToPrint({
    content: () => a4Ref.current,
    documentTitle: `Invoice-${order.receiptNumber}`,
  });

  if (!order) return null;

  // Get store settings
  const storeSettings = JSON.parse(localStorage.getItem('storeSettings') || JSON.stringify({
    name: 'NEVRA POS SERVICE',
    address: 'Jl. Contoh No. 123, Jakarta',
    phone: '0812-3456-7890',
    footerNote: 'Terima kasih atas kepercayaan Anda'
  }));

  return (
    <div className="flex gap-2">
      <Button onClick={handlePrintThermal} variant="outline" size="sm">
        <Printer className="w-4 h-4 mr-2" />
        Print Struk (Thermal)
      </Button>
      <Button onClick={handlePrintA4} variant="outline" size="sm">
        <FileText className="w-4 h-4 mr-2" />
        Print Invoice (A4)
      </Button>

      {/* Hidden Thermal Receipt Template */}
      <div style={{ display: 'none' }}>
        <div ref={thermalRef} className="p-4 font-mono text-xs w-[80mm] bg-white text-black">
          <div className="text-center mb-4">
            <h1 className="font-bold text-lg">{storeSettings.name}</h1>
            <p>{storeSettings.address}</p>
            <p>WA: {storeSettings.phone}</p>
          </div>
          
          <div className="border-b border-black pb-2 mb-2">
            <p>No: {order.receiptNumber}</p>
            <p>Tgl: {new Date(order.date).toLocaleString('id-ID')}</p>
            <p>Plg: {customer?.name || order.customer}</p>
            <p>Teknisi: {order.technicianName || '-'}</p>
          </div>

          <div className="mb-4">
            {items.map((item, i) => (
              <div key={i} className="flex justify-between mb-1">
                <div>
                  <p>{item.name}</p>
                  <p className="text-[10px]">{item.quantity} x {item.price.toLocaleString()}</p>
                </div>
                <p>{item.subtotal.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-black pt-2 mb-2">
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>Rp {order.totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Bayar</span>
              <span>Rp {order.paidAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Sisa</span>
              <span>Rp {order.balance.toLocaleString()}</span>
            </div>
          </div>

          <div className="text-center mt-4 text-[10px]">
            <p>{storeSettings.footerNote}</p>
            <p>Garansi {order.warranty || '7 Hari'}</p>
            <p>Syarat & Ketentuan Berlaku</p>
          </div>
        </div>
      </div>

      {/* Hidden A4 Invoice Template */}
      <div style={{ display: 'none' }}>
        <div ref={a4Ref} className="p-8 font-sans w-[210mm] min-h-[297mm] bg-white text-black">
          {/* Header */}
          <div className="flex justify-between items-start mb-8 border-b pb-4">
            <div>
              <h1 className="text-3xl font-bold text-blue-600">{storeSettings.name}</h1>
              <p className="text-gray-600">Professional Service Provider</p>
              <p className="text-sm mt-2">{storeSettings.address}</p>
              <p className="text-sm">WhatsApp: {storeSettings.phone}</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold mb-2">INVOICE</h2>
              <p className="font-mono text-lg">{order.receiptNumber}</p>
              <p className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}</p>
              <div className={`mt-2 inline-block px-3 py-1 rounded border ${order.balance <= 0 ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600'}`}>
                {order.balance <= 0 ? 'LUNAS' : 'BELUM LUNAS'}
              </div>
            </div>
          </div>

          {/* Customer & Device Info */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold border-b mb-2 pb-1">Info Pelanggan</h3>
              <p><span className="font-semibold">Nama:</span> {customer?.name || order.customer}</p>
              <p><span className="font-semibold">Telp:</span> {customer?.phone || '-'}</p>
              <p><span className="font-semibold">Alamat:</span> {customer?.address || '-'}</p>
            </div>
            <div>
              <h3 className="font-bold border-b mb-2 pb-1">Info Perangkat</h3>
              <p><span className="font-semibold">Unit:</span> {order.deviceBrand} {order.deviceType}</p>
              <p><span className="font-semibold">IMEI/SN:</span> {order.deviceImei || '-'}</p>
              <p><span className="font-semibold">Keluhan:</span> {JSON.parse(order.notes || '{}').problemDescription || '-'}</p>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full mb-8">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-2">Deskripsi Layanan / Barang</th>
                <th className="text-center py-2">Qty</th>
                <th className="text-right py-2">Harga Satuan</th>
                <th className="text-right py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-3">{item.name}</td>
                  <td className="text-center py-3">{item.quantity}</td>
                  <td className="text-right py-3">Rp {item.price.toLocaleString()}</td>
                  <td className="text-right py-3 font-medium">Rp {item.subtotal.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="text-right py-2 font-bold">Subtotal</td>
                <td className="text-right py-2 font-bold">Rp {order.totalAmount.toLocaleString()}</td>
              </tr>
              <tr>
                <td colSpan={3} className="text-right py-2 text-green-600">Sudah Dibayar</td>
                <td className="text-right py-2 text-green-600">- Rp {order.paidAmount.toLocaleString()}</td>
              </tr>
              <tr className="text-xl">
                <td colSpan={3} className="text-right py-4 font-bold">Sisa Tagihan</td>
                <td className="text-right py-4 font-bold text-red-600">Rp {order.balance.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>

          {/* Footer / Terms */}
          <div className="mt-auto pt-8 border-t text-sm text-gray-500">
            <h4 className="font-bold text-black mb-2">Syarat & Ketentuan Garansi:</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>Garansi berlaku {order.warranty || '7 hari'} sejak tanggal pengambilan unit.</li>
              <li>Garansi hanya berlaku untuk kerusakan yang sama (part yang diganti).</li>
              <li>Garansi VOID (hangus) jika segel rusak, terkena air, jatuh, atau human error.</li>
              <li>Unit yang tidak diambil lebih dari 30 hari bukan tanggung jawab kami.</li>
            </ul>
            
            <div className="flex justify-between mt-12 text-center">
              <div className="w-40">
                <p className="mb-16">Hormat Kami,</p>
                <p className="font-bold border-t pt-1">Admin / Teknisi</p>
              </div>
              <div className="w-40">
                <p className="mb-16">Pelanggan,</p>
                <p className="font-bold border-t pt-1">{customer?.name || 'Customer'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
