import { useState } from 'react';
import { useMutation, useQuery } from '@animaapp/playground-react-sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { UserPlus } from 'lucide-react';

interface QuickAddCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCustomerAdded?: (customer: any) => void;
}

export default function QuickAddCustomerDialog({ open, onOpenChange, onCustomerAdded }: QuickAddCustomerDialogProps) {
  const { toast } = useToast();
  const { create, isPending } = useMutation('Customer');
  const { data: existingCustomers } = useQuery('Customer');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.phone || !formData.email) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    // Check for duplicate phone + name
    const duplicate = existingCustomers?.find(
      customer => 
        customer.phone === formData.phone && 
        customer.name.toLowerCase() === formData.name.toLowerCase()
    );

    if (duplicate) {
      toast({
        title: 'Duplicate Customer',
        description: `Customer with name "${duplicate.name}" and phone "${duplicate.phone}" already exists. Please use the existing customer.`,
        variant: 'destructive',
      });
      return;
    }

    try {
      const newCustomer = await create({
        ...formData,
        totalOrders: 0,
        totalSpent: 0,
        lastVisit: new Date(),
        trend: 0
      });

      // Log activity
      await logActivity('create_customer', `Added new customer: ${formData.name}`);

      toast({
        title: 'Customer Added',
        description: 'New customer has been added successfully.',
      });

      setFormData({ name: '', phone: '', email: '' });
      onOpenChange(false);
      
      if (onCustomerAdded) {
        onCustomerAdded(newCustomer);
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add customer. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const logActivity = async (action: string, description: string) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    // This would be implemented with ActivityLog entity
    console.log('Activity:', { action, description, user: user.name, timestamp: new Date() });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-card-foreground text-h2 font-semibold flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Quick Add Customer
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-body font-normal">
            Add a new customer quickly while creating an order.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="quick-customer-name" className="text-foreground text-body-sm font-normal mb-2 block">
              Name *
            </Label>
            <Input
              id="quick-customer-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Smith"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div>
            <Label htmlFor="quick-customer-phone" className="text-foreground text-body-sm font-normal mb-2 block">
              WhatsApp Number *
            </Label>
            <Input
              id="quick-customer-phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="628123456789"
              className="bg-background text-foreground border-input"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">Format: 628xxx (without +)</p>
          </div>

          <div>
            <Label htmlFor="quick-customer-email" className="text-foreground text-body-sm font-normal mb-2 block">
              Email *
            </Label>
            <Input
              id="quick-customer-email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@email.com"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              {isPending ? 'Adding...' : 'Add Customer'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
