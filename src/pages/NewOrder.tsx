import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useLazyQuery } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Save, Printer, Upload, Camera, User, UserPlus, Search, X, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import QuickAddCustomerDialog from '@/components/QuickAddCustomerDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface OrderItemData {
  type: 'service' | 'product';
  id: string; // serviceId or productId
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export default function NewOrder() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // State
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItemData[]>([]);
  
  // Form Data
  const [technicianId, setTechnicianId] = useState('');
  const [cashierId, setCashierId] = useState('');
  const [deviceBrand, setDeviceBrand] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [deviceImei, setDeviceImei] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [deviceCondition, setDeviceCondition] = useState('');
  const [warranty, setWarranty] = useState('');
  const [downPayment, setDownPayment] = useState(0);
  const [notes, setNotes] = useState('');

  // Queries
  const { data: customers } = useQuery('Customer', {
    where: customerSearch.length > 2 ? {
      OR: [
        { name: { contains: customerSearch } },
        { phone: { contains: customerSearch } },
        { email: { contains: customerSearch } }
      ]
    } : undefined,
    limit: 5
  });

  const { data: staff } = useQuery('Staff', {
    where: { status: 'active' },
    orderBy: { name: 'asc' }
  });

  const { data: services } = useQuery('Service', {
    where: { isActive: true },
    orderBy: { name: 'asc' }
  });

  const { data: products } = useQuery('Product', {
    where: { isActive: true, stock: { gt: 0 } },
    orderBy: { name: 'asc' }
  });

  // Mutations
  const { create: createOrder, isPending: isCreatingOrder } = useMutation('Order');
  const { create: createOrderItem } = useMutation('OrderItem');
  const { update: updateProduct } = useMutation('Product');

  // Calculations
  const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  const totalAmount = subtotal; // Can add tax/discount later
  const remainingBalance = totalAmount - downPayment;

  // Handlers
  const handleSelectCustomer = (customer: any) => {
    setSelectedCustomer(customer);
    setCustomerSearch('');
  };

  const handleCustomerAdded = (customer: any) => {
    setSelectedCustomer(customer);
  };

  const handleAddService = (serviceId: string) => {
    const service = services?.find(s => s.id === serviceId);
    if (!service) return;

    setOrderItems(prev => [
      ...prev,
      {
        type: 'service',
        id: service.id,
        name: service.name,
        price: service.price,
        quantity: 1,
        subtotal: service.price
      }
    ]);
  };

  const handleAddProduct = (productId: string) => {
    const product = products?.find(p => p.id === productId);
    if (!product) return;

    // Check if already added
    const existing = orderItems.find(item => item.type === 'product' && item.id === productId);
    if (existing) {
      if (existing.quantity >= product.stock) {
        toast({
          title: 'Stok Tidak Cukup',
          description: `Stok ${product.name} hanya tersisa ${product.stock}`,
          variant: 'destructive'
        });
        return;
      }
      
      setOrderItems(prev => prev.map(item => 
        item.type === 'product' && item.id === productId
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
          : item
      ));
    } else {
      setOrderItems(prev => [
        ...prev,
        {
          type: 'product',
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          subtotal: product.price
        }
      ]);
    }
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setUploadedPhotos(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const generateReceiptNumber = () => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    return `INV${year}${month}${day}${random}`;
  };

  const handleSubmit = async () => {
    if (!selectedCustomer) {
      toast({ title: 'Error', description: 'Pilih customer terlebih dahulu', variant: 'destructive' });
      return;
    }
    if (!deviceBrand || !deviceType) {
      toast({ title: 'Error', description: 'Lengkapi data perangkat', variant: 'destructive' });
      return;
    }
    if (orderItems.length === 0) {
      toast({ title: 'Error', description: 'Tambahkan minimal 1 layanan atau produk', variant: 'destructive' });
      return;
    }

    try {
      const receiptNumber = generateReceiptNumber();
      
      // 1. Create Order
      const newOrder = await createOrder({
        receiptNumber,
        customerId: selectedCustomer.id,
        customer: selectedCustomer.name, // Legacy field
        technicianId: technicianId,
        cashierId: cashierId,
        
        // Device Info
        deviceBrand,
        deviceType,
        deviceImei,
        deviceCondition,
        devicePhotos: JSON.stringify(uploadedPhotos),
        warranty,
        
        // Financials
        amount: totalAmount, // Legacy field
        totalAmount,
        paidAmount: downPayment,
        balance: remainingBalance,
        
        // Status
        status: 'pending',
        date: new Date(),
        service: orderItems.map(i => i.name).join(', '), // Legacy field summary
        
        // Metadata
        notes: JSON.stringify({ problemDescription, notes })
      });

      // 2. Create Order Items & Update Stock
      for (const item of orderItems) {
        await createOrderItem({
          orderId: newOrder.id,
          type: item.type,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.subtotal,
          serviceId: item.type === 'service' ? item.id : undefined,
          productId: item.type === 'product' ? item.id : undefined
        });

        // Update stock if product
        if (item.type === 'product') {
          const product = products?.find(p => p.id === item.id);
          if (product) {
            await updateProduct(product.id, {
              stock: product.stock - item.quantity
            });
          }
        }
      }

      toast({
        title: 'Order Berhasil Dibuat',
        description: `No. Nota: ${receiptNumber}`,
      });

      navigate('/orders');

    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Gagal Membuat Order',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-card-foreground text-h1 font-semibold mb-2">Order Service Baru</h1>
        <p className="text-muted-foreground text-body font-normal">Buat tiket service baru untuk pelanggan</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. Customer Selection */}
          <Card className="p-6 bg-card border-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-h3 font-semibold flex items-center gap-2">
                <User className="w-5 h-5" /> Customer
              </h2>
              <Button variant="outline" size="sm" onClick={() => setIsQuickAddOpen(true)}>
                <UserPlus className="w-4 h-4 mr-2" /> Baru
              </Button>
            </div>
            
            {!selectedCustomer ? (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Cari nama / no. hp..." 
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="pl-10"
                />
                {customerSearch.length > 2 && customers && (
                  <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-lg">
                    {customers.map(c => (
                      <div 
                        key={c.id} 
                        className="p-3 hover:bg-accent cursor-pointer"
                        onClick={() => handleSelectCustomer(c)}
                      >
                        <div className="font-semibold">{c.name}</div>
                        <div className="text-sm text-muted-foreground">{c.phone}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex justify-between items-center p-4 bg-primary/10 rounded-md border border-primary/20">
                <div>
                  <div className="font-bold text-lg">{selectedCustomer.name}</div>
                  <div className="text-muted-foreground">{selectedCustomer.phone}</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedCustomer(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </Card>

          {/* 2. Device Information */}
          <Card className="p-6 bg-card border-border">
            <h2 className="text-h3 font-semibold mb-4">Informasi Perangkat</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label>Merk *</Label>
                <Input placeholder="Apple, Samsung..." value={deviceBrand} onChange={e => setDeviceBrand(e.target.value)} />
              </div>
              <div>
                <Label>Tipe/Model *</Label>
                <Input placeholder="iPhone 13, S21..." value={deviceType} onChange={e => setDeviceType(e.target.value)} />
              </div>
              <div>
                <Label>IMEI/Serial</Label>
                <Input placeholder="Optional" value={deviceImei} onChange={e => setDeviceImei(e.target.value)} />
              </div>
              <div>
                <Label>Kondisi Fisik</Label>
                <Input placeholder="Mulus, lecet..." value={deviceCondition} onChange={e => setDeviceCondition(e.target.value)} />
              </div>
            </div>
            
            <div className="mb-4">
              <Label>Keluhan / Kerusakan</Label>
              <textarea 
                className="w-full p-2 bg-background border border-input rounded-md" 
                rows={3}
                value={problemDescription}
                onChange={e => setProblemDescription(e.target.value)}
              />
            </div>

            <div>
              <Label>Foto Perangkat</Label>
              <div className="flex gap-2 mt-2">
                <Button variant="outline" onClick={() => document.getElementById('camera')?.click()}>
                  <Camera className="w-4 h-4 mr-2" /> Kamera
                </Button>
                <input id="camera" type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoUpload} />
                
                <Button variant="outline" onClick={() => document.getElementById('upload')?.click()}>
                  <Upload className="w-4 h-4 mr-2" /> Upload
                </Button>
                <input id="upload" type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
              </div>
              
              {uploadedPhotos.length > 0 && (
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                  {uploadedPhotos.map((photo, idx) => (
                    <div key={idx} className="relative flex-shrink-0 w-24 h-24">
                      <img src={photo} className="w-full h-full object-cover rounded-md border border-border" />
                      <button 
                        className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1"
                        onClick={() => setUploadedPhotos(prev => prev.filter((_, i) => i !== idx))}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* 3. Services & Products */}
          <Card className="p-6 bg-card border-border">
            <h2 className="text-h3 font-semibold mb-4">Layanan & Sparepart</h2>
            
            <Tabs defaultValue="service">
              <TabsList className="mb-4">
                <TabsTrigger value="service">Jasa Service</TabsTrigger>
                <TabsTrigger value="product">Sparepart / Produk</TabsTrigger>
              </TabsList>
              
              <TabsContent value="service">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {services?.map(service => (
                    <Button 
                      key={service.id} 
                      variant="outline" 
                      className="h-auto py-3 flex flex-col items-start"
                      onClick={() => handleAddService(service.id)}
                    >
                      <div className="font-semibold">{service.name}</div>
                      <div className="text-xs text-muted-foreground">Rp {service.price.toLocaleString()}</div>
                    </Button>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="product">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {products?.map(product => (
                    <Button 
                      key={product.id} 
                      variant="outline" 
                      className="h-auto py-3 flex flex-col items-start"
                      onClick={() => handleAddProduct(product.id)}
                      disabled={product.stock <= 0}
                    >
                      <div className="font-semibold">{product.name}</div>
                      <div className="text-xs text-muted-foreground">
                        Rp {product.price.toLocaleString()} | Stok: {product.stock}
                      </div>
                    </Button>
                  ))}
                </div>
              </TabsContent>
            </Tabs>

            {/* Selected Items List */}
            <div className="mt-6 space-y-3">
              {orderItems.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-muted/30 rounded-md">
                  <div>
                    <div className="font-medium">
                      {item.type === 'service' ? '🔧' : '📦'} {item.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {item.quantity} x Rp {item.price.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="font-semibold">Rp {item.subtotal.toLocaleString()}</div>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleRemoveItem(idx)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              
              {orderItems.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">
                  Belum ada layanan atau produk dipilih
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column - Summary */}
        <div className="lg:col-span-1">
          <Card className="p-6 bg-card border-border sticky top-24">
            <h2 className="text-h3 font-semibold mb-4">Ringkasan Order</h2>
            
            <div className="space-y-4">
              <div>
                <Label>Teknisi</Label>
                <Select value={technicianId} onValueChange={setTechnicianId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Teknisi" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff?.filter(s => s.role.includes('Technician')).map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Kasir</Label>
                <Select value={cashierId} onValueChange={setCashierId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Kasir" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff?.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>Rp {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Panjar (DP)</span>
                  <Input 
                    type="number" 
                    className="w-32 text-right h-8" 
                    value={downPayment}
                    onChange={e => setDownPayment(Number(e.target.value))}
                  />
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Sisa Tagihan</span>
                  <span className="text-primary">Rp {remainingBalance.toLocaleString()}</span>
                </div>
              </div>

              <div>
                <Label>Garansi</Label>
                <Input placeholder="Contoh: 7 Hari" value={warranty} onChange={e => setWarranty(e.target.value)} />
              </div>

              <Button 
                className="w-full mt-4" 
                size="lg" 
                onClick={handleSubmit}
                disabled={isCreatingOrder}
              >
                {isCreatingOrder ? 'Memproses...' : 'Simpan & Cetak Nota'}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <QuickAddCustomerDialog 
        open={isQuickAddOpen} 
        onOpenChange={setIsQuickAddOpen}
        onCustomerAdded={handleCustomerAdded}
      />
    </div>
  );
}
