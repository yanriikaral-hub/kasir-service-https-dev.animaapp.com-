import { useState } from 'react';
import { useQuery } from '@animaapp/playground-react-sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { User, Phone, Mail, Calendar, DollarSign, FileText, Edit2, Save, X } from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  lastVisit: Date;
  trend: number;
}

interface CustomerDetailDrawerProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (customerId: string, data: any) => void;
  onDelete: (customerId: string) => void;
  isUpdating: boolean;
}

export default function CustomerDetailDrawer({ 
  customer, 
  open, 
  onOpenChange,
  onUpdate,
  onDelete,
  isUpdating
}: CustomerDetailDrawerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    phone: '',
    email: ''
  });

  const { data: orders } = useQuery('Order', {
    where: { customer: customer?.name },
    orderBy: { date: 'desc' },
    limit: 5
  });

  if (!customer) return null;

  const handleEdit = () => {
    setEditData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    onUpdate(customer.id, editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg bg-card text-card-foreground border-l border-border overflow-y-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-card-foreground text-h2 font-semibold">
              {customer.name}
            </SheetTitle>
            {!isEditing && (
              <Button
                variant="outline"
                size="icon"
                onClick={handleEdit}
                className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
              >
                <Edit2 className="w-4 h-4" />
              </Button>
            )}
          </div>
          <SheetDescription className="text-muted-foreground text-body font-normal">
            Customer details and order history
          </SheetDescription>
        </SheetHeader>

        {/* Contact Information */}
        <div className="mb-6">
          <h3 className="text-card-foreground text-h4 font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            Contact Information
          </h3>
          {isEditing ? (
            <div className="space-y-4 bg-muted/50 p-4 rounded-md">
              <div>
                <Label htmlFor="name" className="text-foreground text-body-sm font-normal mb-2 block">
                  Name
                </Label>
                <Input
                  id="name"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  className="bg-background text-foreground border-input"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-foreground text-body-sm font-normal mb-2 block">
                  Phone
                </Label>
                <Input
                  id="phone"
                  value={editData.phone}
                  onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                  className="bg-background text-foreground border-input"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-foreground text-body-sm font-normal mb-2 block">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={editData.email}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                  className="bg-background text-foreground border-input"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isUpdating ? 'Saving...' : 'Save'}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1 bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 bg-muted/50 p-4 rounded-md">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span className="text-card-foreground text-body font-normal">{customer.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="text-card-foreground text-body font-normal">{customer.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-card-foreground text-body font-normal">
                  Last visit: {new Date(customer.lastVisit).toLocaleDateString()}
                </span>
              </div>
            </div>
          )}
        </div>

        <Separator className="bg-border mb-6" />

        {/* Statistics */}
        <div className="mb-6">
          <h3 className="text-card-foreground text-h4 font-semibold mb-4">Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-md">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground text-body-sm font-normal">Total Orders</span>
              </div>
              <p className="text-card-foreground text-h3 font-semibold">{customer.totalOrders}</p>
            </div>
            <div className="p-4 bg-success/10 border border-success/30 rounded-md">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-success" />
                <span className="text-muted-foreground text-body-sm font-normal">Total Spent</span>
              </div>
              <p className="text-card-foreground text-h3 font-semibold">${customer.totalSpent}</p>
            </div>
          </div>
        </div>

        <Separator className="bg-border mb-6" />

        {/* Order History */}
        <div className="mb-6">
          <h3 className="text-card-foreground text-h4 font-semibold mb-4">Recent Orders</h3>
          {orders && orders.length > 0 ? (
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="p-4 bg-muted/50 rounded-md">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-card-foreground text-body font-semibold">{order.id.slice(0, 8)}</p>
                      <p className="text-muted-foreground text-body-sm font-normal">{order.service}</p>
                    </div>
                    <p className="text-card-foreground text-body font-semibold">${order.amount}</p>
                  </div>
                  <p className="text-muted-foreground text-caption font-normal">
                    {new Date(order.date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-body font-normal text-center py-4">
              No orders yet
            </p>
          )}
        </div>

        {/* Actions */}
        {!isEditing && (
          <div className="space-y-3">
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary-hover font-normal">
              Create New Order
            </Button>
            <Button 
              variant="outline" 
              onClick={() => onDelete(customer.id)}
              disabled={isUpdating}
              className="w-full bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20 font-normal"
            >
              {isUpdating ? 'Deleting...' : 'Delete Customer'}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
