import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Plus, ShieldCheck, AlertTriangle, CheckCircle, XCircle, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Warranty() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<any | null>(null);

  // Fetch warranty claims
  const { data: claims, isPending, error } = useQuery('WarrantyClaim', {
    orderBy: { date: 'desc' }
  });

  // Fetch orders for linking
  const { data: orders } = useQuery('Order', {
    where: { status: 'completed' },
    orderBy: { date: 'desc' },
    limit: 20
  });

  const { create, update } = useMutation('WarrantyClaim');

  const filteredClaims = claims?.filter((claim) =>
    claim.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.deviceInfo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.orderId.includes(searchQuery)
  ) || [];

  const handleCreateClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    try {
      await create({
        orderId: formData.get('orderId') as string,
        customerName: formData.get('customerName') as string,
        deviceInfo: formData.get('deviceInfo') as string,
        issue: formData.get('issue') as string,
        status: 'open',
        date: new Date(),
        cost: 0
      });

      toast({
        title: 'Claim Created',
        description: 'Warranty claim has been registered successfully.',
      });
      setIsAddDialogOpen(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to create warranty claim.',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateStatus = async (claimId: string, status: string, resolution?: string, cost?: number) => {
    try {
      await update(claimId, {
        status,
        resolution,
        cost
      });
      toast({
        title: 'Status Updated',
        description: `Claim status changed to ${status}.`,
      });
      setSelectedClaim(null);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to update claim status.',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (isPending) return <div className="p-8 text-center">Loading warranty claims...</div>;

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-primary" />
            Warranty Management
          </h1>
          <p className="text-muted-foreground text-body font-normal">Track and manage service warranties</p>
        </div>
        <Button 
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Claim
        </Button>
      </div>

      <Card className="p-6 bg-card border-border mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer, device, or order ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background text-foreground border-input"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClaims.map((claim) => (
          <Card key={claim.id} className="p-6 bg-card border-border hover:shadow-lg transition-all">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-semibold text-lg">{claim.customerName}</h3>
                <p className="text-sm text-muted-foreground">{claim.deviceInfo}</p>
              </div>
              <Badge className={getStatusColor(claim.status)}>
                {claim.status.replace('-', ' ')}
              </Badge>
            </div>
            
            <div className="space-y-3 mb-4">
              <div className="bg-muted/30 p-3 rounded-md">
                <p className="text-xs text-muted-foreground mb-1">Issue Reported:</p>
                <p className="text-sm">{claim.issue}</p>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Order ID:</span>
                <span className="font-mono">{claim.orderId.slice(0, 8)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date:</span>
                <span>{new Date(claim.date).toLocaleDateString()}</span>
              </div>
              {claim.cost > 0 && (
                <div className="flex justify-between text-sm font-medium text-red-500">
                  <span>Repair Cost:</span>
                  <span>Rp {claim.cost.toLocaleString()}</span>
                </div>
              )}
            </div>

            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setSelectedClaim(claim)}
            >
              Manage Claim
            </Button>
          </Card>
        ))}
      </div>

      {/* New Claim Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle>New Warranty Claim</DialogTitle>
            <DialogDescription>Register a new warranty claim for a completed order.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateClaim} className="space-y-4 mt-4">
            <div>
              <Label>Select Order</Label>
              <Select name="orderId" required onValueChange={(val) => {
                const order = orders?.find(o => o.id === val);
                if (order) {
                  // Auto-fill logic would go here if using controlled inputs
                  // For now we rely on manual input or simple selection
                }
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select completed order..." />
                </SelectTrigger>
                <SelectContent>
                  {orders?.map(order => (
                    <SelectItem key={order.id} value={order.id}>
                      {order.receiptNumber} - {order.customer} ({new Date(order.date).toLocaleDateString()})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Customer Name</Label>
              <Input name="customerName" required placeholder="Customer Name" />
            </div>
            <div>
              <Label>Device Info</Label>
              <Input name="deviceInfo" required placeholder="e.g. iPhone 11 Pro - 64GB" />
            </div>
            <div>
              <Label>Issue Description</Label>
              <Input name="issue" required placeholder="Describe the problem..." />
            </div>
            <Button type="submit" className="w-full">Register Claim</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage Claim Dialog */}
      {selectedClaim && (
        <Dialog open={!!selectedClaim} onOpenChange={() => setSelectedClaim(null)}>
          <DialogContent className="bg-card text-card-foreground border-border">
            <DialogHeader>
              <DialogTitle>Manage Claim</DialogTitle>
              <DialogDescription>Update status and resolution for this claim.</DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 mt-4">
              <div className="bg-muted p-4 rounded-md">
                <p className="font-medium">{selectedClaim.issue}</p>
                <p className="text-sm text-muted-foreground mt-1">Reported by {selectedClaim.customerName}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button 
                  className="bg-yellow-500 hover:bg-yellow-600 text-white"
                  onClick={() => handleUpdateStatus(selectedClaim.id, 'in-progress')}
                >
                  <AlertTriangle className="w-4 h-4 mr-2" /> Process
                </Button>
                <Button 
                  className="bg-green-500 hover:bg-green-600 text-white"
                  onClick={() => {
                    const resolution = prompt('Enter resolution notes:');
                    const cost = Number(prompt('Enter repair cost (if any):', '0'));
                    if (resolution) handleUpdateStatus(selectedClaim.id, 'resolved', resolution, cost);
                  }}
                >
                  <CheckCircle className="w-4 h-4 mr-2" /> Resolve
                </Button>
                <Button 
                  className="bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => {
                    const reason = prompt('Enter rejection reason:');
                    if (reason) handleUpdateStatus(selectedClaim.id, 'rejected', reason);
                  }}
                >
                  <XCircle className="w-4 h-4 mr-2" /> Reject
                </Button>
                <Button variant="outline">
                  <FileText className="w-4 h-4 mr-2" /> Print Receipt
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
