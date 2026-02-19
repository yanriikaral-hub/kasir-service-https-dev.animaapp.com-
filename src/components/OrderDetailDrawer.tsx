import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Phone, Mail, CreditCard, FileText, Clock, Wallet, CheckCircle, AlertCircle } from 'lucide-react';
import PaymentDialog from './PaymentDialog';
import WhatsAppButton from './WhatsAppButton';

interface OrderDetailDrawerProps {
  order: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const statusColors: Record<string, string> = {
  pending: 'bg-warning/20 text-warning border-warning/30',
  'in-progress': 'bg-info/20 text-info border-info/30',
  ready: 'bg-success/20 text-success border-success/30',
  completed: 'bg-gray-600/20 text-gray-300 border-gray-600/30',
  cancelled: 'bg-destructive/20 text-destructive border-destructive/30',
};

export default function OrderDetailDrawer({ order, open, onOpenChange }: OrderDetailDrawerProps) {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const { update: updateOrder } = useMutation('Order');

  // Fetch real data
  const { data: orderItems } = useQuery('OrderItem', {
    where: { orderId: order?.id }
  });

  const { data: payments, refetch: refetchPayments } = useQuery('Payment', {
    where: { orderId: order?.id },
    orderBy: { createdAt: 'desc' }
  });

  const { data: customer } = useQuery('Customer', order?.customerId || '');

  if (!order) return null;

  const getNextStatus = () => {
    const statusFlow = ['pending', 'in-progress', 'ready', 'completed'];
    const currentIndex = statusFlow.indexOf(order.status);
    return currentIndex < statusFlow.length - 1 ? statusFlow[currentIndex + 1] : null;
  };

  const handleStatusUpdate = async (newStatus: string) => {
    await updateOrder(order.id, { status: newStatus });
  };

  const nextStatus = getNextStatus();
  const isPaidOff = (order.balance || 0) <= 0;

  // Parse notes safely if needed, but prefer direct fields
  let parsedNotes = { problemDescription: '', notes: '' };
  try {
    parsedNotes = JSON.parse(order.notes || '{}');
  } catch (e) {
    parsedNotes = { problemDescription: '', notes: order.notes || '' };
  }
  
  // Use direct fields if available, fallback to parsed notes
  const problemDescription = order.deviceCondition || parsedNotes.problemDescription || '-';
  const notesText = parsedNotes.notes || order.notes || '';

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg bg-card text-card-foreground border-l border-border overflow-y-auto">
          <SheetHeader className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-card-foreground text-h2 font-semibold">
                  {order.receiptNumber || order.id.slice(0, 8)}
                </SheetTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(order.date).toLocaleString('id-ID')}
                </p>
              </div>
              <Badge className={`${statusColors[order.status]} font-normal capitalize`}>
                {order.status.replace('-', ' ')}
              </Badge>
            </div>
          </SheetHeader>

          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-muted">
              <TabsTrigger value="details">Detail</TabsTrigger>
              <TabsTrigger value="items">Layanan</TabsTrigger>
              <TabsTrigger value="payments">Pembayaran</TabsTrigger>
            </TabsList>

            {/* TAB 1: DETAILS */}
            <TabsContent value="details" className="space-y-6 mt-6">
              {/* Customer Info */}
              <div>
                <h3 className="text-card-foreground text-h4 font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informasi Pelanggan
                </h3>
                <div className="space-y-3 bg-muted/50 p-4 rounded-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="text-card-foreground font-medium">{order.customer}</span>
                    </div>
                    {customer && <WhatsAppButton phone={customer.phone} size="sm" />}
                  </div>
                  {customer && (
                    <>
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-card-foreground text-body-sm">{customer.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="text-card-foreground text-body-sm">{customer.email}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <Separator className="bg-border" />

              {/* Device Info */}
              <div>
                <h3 className="text-card-foreground text-h4 font-semibold mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Perangkat & Keluhan
                </h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-muted-foreground text-xs">Perangkat</p>
                      <p className="font-medium">{order.deviceBrand} {order.deviceType}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">IMEI/Serial</p>
                      <p className="font-medium">{order.deviceImei || '-'}</p>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 p-3 rounded-md">
                    <p className="text-muted-foreground text-xs mb-1">Keluhan:</p>
                    <p className="text-sm">{parsedNotes.problemDescription || '-'}</p>
                  </div>

                  <div className="bg-muted/30 p-3 rounded-md">
                    <p className="text-muted-foreground text-xs mb-1">Kondisi Fisik:</p>
                    <p className="text-sm">{order.deviceCondition || '-'}</p>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB 2: ITEMS */}
            <TabsContent value="items" className="space-y-4 mt-6">
              <div className="space-y-3">
                {orderItems?.map((item) => (
                  <div key={item.id} className="flex justify-between items-start p-4 bg-muted/50 rounded-md">
                    <div>
                      <p className="text-card-foreground font-medium mb-1">
                        {item.type === 'service' ? '🔧' : '📦'} {item.name}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {item.quantity} x Rp {item.price.toLocaleString()}
                      </p>
                    </div>
                    <p className="text-card-foreground font-semibold">
                      Rp {item.subtotal.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              
              <Separator className="bg-border" />
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">Rp {order.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-success">
                  <span>Sudah Dibayar</span>
                  <span className="font-medium">- Rp {order.paidAmount.toLocaleString()}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Sisa Tagihan</span>
                  <span className={`text-lg font-bold ${order.balance > 0 ? 'text-destructive' : 'text-success'}`}>
                    Rp {order.balance.toLocaleString()}
                  </span>
                </div>
              </div>
            </TabsContent>

            {/* TAB 3: PAYMENTS */}
            <TabsContent value="payments" className="space-y-4 mt-6">
              {/* Payment Status Card */}
              <div className={`p-4 rounded-md border ${isPaidOff ? 'bg-success/10 border-success/30' : 'bg-warning/10 border-warning/30'}`}>
                <div className="flex items-center gap-3">
                  {isPaidOff ? (
                    <CheckCircle className="w-6 h-6 text-success" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-warning" />
                  )}
                  <div>
                    <p className="font-semibold">
                      {isPaidOff ? 'LUNAS' : 'BELUM LUNAS'}
                    </p>
                    <p className="text-sm opacity-80">
                      {isPaidOff 
                        ? 'Semua tagihan telah diselesaikan.' 
                        : `Sisa tagihan: Rp ${order.balance.toLocaleString()}`
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {!isPaidOff && (
                <Button 
                  className="w-full bg-success text-success-foreground hover:bg-success/90"
                  onClick={() => setIsPaymentOpen(true)}
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  Bayar / Lunasi
                </Button>
              )}

              <Separator />

              {/* History List */}
              <h4 className="font-semibold text-sm text-muted-foreground">Riwayat Pembayaran</h4>
              <div className="space-y-3">
                {payments && payments.length > 0 ? (
                  payments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-md border border-border">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium capitalize">{payment.method}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-success">
                          + Rp {payment.amount.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{payment.receiptNumber}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground text-sm py-4">Belum ada riwayat pembayaran</p>
                )}
              </div>
            </TabsContent>
          </Tabs>

          {/* Footer Actions */}
          <div className="mt-8 pt-4 border-t border-border space-y-3">
            {nextStatus && (
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary-hover"
                onClick={() => handleStatusUpdate(nextStatus)}
              >
                <Clock className="w-4 h-4 mr-2" />
                Ubah Status ke {nextStatus.replace('-', ' ').toUpperCase()}
              </Button>
            )}
            
            {order.status === 'completed' && (
              <Button variant="outline" className="w-full">
                <FileText className="w-4 h-4 mr-2" />
                Cetak Nota / Garansi
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <PaymentDialog 
        open={isPaymentOpen} 
        onOpenChange={setIsPaymentOpen}
        order={order}
        onPaymentSuccess={() => {
          refetchPayments();
          // Trigger parent refresh if needed
        }}
      />
    </>
  );
}
