import { useState, useEffect } from 'react';
import { useMutation } from '@animaapp/playground-react-sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, CreditCard, Wallet, Banknote } from 'lucide-react';

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: any;
  onPaymentSuccess: () => void;
}

export default function PaymentDialog({ open, onOpenChange, order, onPaymentSuccess }: PaymentDialogProps) {
  const { toast } = useToast();
  
  // Mutations
  const { create: createPayment, isPending: isPaying } = useMutation('Payment');
  const { update: updateOrder } = useMutation('Order');

  // State
  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<string>('cash');
  const [notes, setNotes] = useState('');

  // Calculate remaining balance
  const totalAmount = order?.totalAmount || 0;
  const paidAmount = order?.paidAmount || 0;
  const remainingBalance = totalAmount - paidAmount;

  // Set default amount to remaining balance when opened
  useEffect(() => {
    if (open && order) {
      setAmount(remainingBalance);
      setMethod('cash');
      setNotes('');
    }
  }, [open, order, remainingBalance]);

  const generateReceiptNumber = () => {
    const date = new Date();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `PAY-${date.getTime().toString().slice(-6)}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (amount <= 0) {
      toast({
        title: 'Jumlah Tidak Valid',
        description: 'Jumlah pembayaran harus lebih dari 0',
        variant: 'destructive',
      });
      return;
    }

    if (amount > remainingBalance) {
      toast({
        title: 'Kelebihan Bayar',
        description: `Maksimal pembayaran adalah Rp ${remainingBalance.toLocaleString()}`,
        variant: 'destructive',
      });
      return;
    }

    try {
      // 1. Create Payment Record
      await createPayment({
        orderId: order.id,
        amount: amount,
        method: method,
        status: 'completed',
        note: notes,
        receiptNumber: generateReceiptNumber(),
        createdAt: new Date(), // Ensure timestamp
      });

      // 2. Update Order Financials
      const newPaidAmount = paidAmount + amount;
      const newBalance = totalAmount - newPaidAmount;
      
      // Determine new status
      let newStatus = order.status;
      if (newBalance <= 0 && order.status === 'ready') {
        newStatus = 'completed'; // Auto complete if paid and ready
      }

      await updateOrder(order.id, {
        paidAmount: newPaidAmount,
        balance: newBalance,
        status: newStatus
      });

      toast({
        title: 'Pembayaran Berhasil',
        description: `Diterima Rp ${amount.toLocaleString()}`,
      });

      onPaymentSuccess();
      onOpenChange(false);

    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Gagal Memproses',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-card-foreground border-border sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-h3 font-semibold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Proses Pembayaran
          </DialogTitle>
          <DialogDescription>
            Catat pembayaran untuk Order #{order?.receiptNumber || order?.id?.slice(0,8)}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* Summary Box */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-2 border border-border">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Tagihan</span>
              <span className="font-semibold">Rp {totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Sudah Dibayar</span>
              <span className="text-success">Rp {paidAmount.toLocaleString()}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between items-center">
              <span className="font-medium">Sisa Tagihan</span>
              <span className="text-lg font-bold text-destructive">Rp {remainingBalance.toLocaleString()}</span>
            </div>
          </div>

          <form id="payment-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Jumlah Bayar</Label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">Rp</span>
                <Input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="pl-10 text-lg font-semibold"
                  max={remainingBalance}
                  min={0}
                />
              </div>
            </div>

            <div>
              <Label>Metode Pembayaran</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">
                    <div className="flex items-center gap-2"><Banknote className="w-4 h-4"/> Tunai (Cash)</div>
                  </SelectItem>
                  <SelectItem value="transfer">
                    <div className="flex items-center gap-2"><CreditCard className="w-4 h-4"/> Transfer Bank</div>
                  </SelectItem>
                  <SelectItem value="qris">
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-black text-white text-[8px] flex items-center justify-center rounded">QR</div> QRIS</div>
                  </SelectItem>
                  <SelectItem value="debit">
                    <div className="flex items-center gap-2"><CreditCard className="w-4 h-4"/> Kartu Debit</div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Catatan (Opsional)</Label>
              <Input 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Lunas, DP via BCA, dll"
                className="mt-1"
              />
            </div>
          </form>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button 
            type="submit" 
            form="payment-form" 
            disabled={isPaying || amount <= 0}
            className="bg-success text-success-foreground hover:bg-success/90"
          >
            {isPaying ? 'Memproses...' : 'Konfirmasi Pembayaran'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
