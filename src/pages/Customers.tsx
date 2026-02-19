import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Phone, Mail, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import CustomerDetailDrawer from '../components/CustomerDetailDrawer';
import AddCustomerDialog from '../components/AddCustomerDialog';
import WhatsAppButton from '../components/WhatsAppButton';

export default function Customers() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: customers, isPending, error } = useQuery('Customer', {
    orderBy: { totalSpent: 'desc' }
  });

  const { update, remove, isPending: isMutating } = useMutation('Customer');

  const filteredCustomers = customers?.filter((customer) =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phone.includes(searchQuery) ||
    customer.email.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleViewCustomer = (customer: any) => {
    setSelectedCustomer(customer);
    setIsDrawerOpen(true);
  };

  const handleUpdateCustomer = async (customerId: string, data: any) => {
    try {
      await update(customerId, data);
      toast({
        title: 'Customer Updated',
        description: 'Customer information has been updated successfully.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to update customer.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteCustomer = async (customerId: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    try {
      await remove(customerId);
      setIsDrawerOpen(false);
      toast({
        title: 'Customer Deleted',
        description: 'Customer has been deleted successfully.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to delete customer.',
        variant: 'destructive',
      });
    }
  };

  if (isPending) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground text-h3">Loading customers...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-error text-h3">Error loading customers: {error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2">Customers</h1>
          <p className="text-muted-foreground text-body font-normal">Manage customer information and history</p>
        </div>
        <Button 
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      {/* Search */}
      <Card className="p-6 bg-card border-border mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background text-foreground border-input"
          />
        </div>
      </Card>

      {/* Customers List */}
      {filteredCustomers.length === 0 ? (
        <Card className="p-12 bg-card border-border text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-card-foreground text-h3 font-semibold mb-2">No customers found</h3>
            <p className="text-muted-foreground text-body font-normal mb-6">
              {searchQuery ? 'Try adjusting your search criteria' : 'Get started by adding your first customer'}
            </p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Customer
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card
              key={customer.id}
              className="p-6 bg-card border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-250 cursor-pointer"
              onClick={() => handleViewCustomer(customer)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-card-foreground text-h4 font-semibold mb-1">{customer.name}</h3>
                  <Badge className="bg-primary/20 text-primary border-primary/30 font-normal">
                    {customer.totalOrders} orders
                  </Badge>
                </div>
                {customer.trend > 0 && (
                  <div className="flex items-center gap-1 text-success text-body-sm font-normal">
                    <TrendingUp className="w-4 h-4" />
                    <span>+{customer.trend}%</span>
                  </div>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-muted-foreground text-body-sm font-normal">
                  <Phone className="w-4 h-4" />
                  <span className="text-card-foreground">{customer.phone}</span>
                  <WhatsAppButton phone={customer.phone} size="icon" className="ml-auto" />
                </div>
                <div className="flex items-center gap-2 text-muted-foreground text-body-sm font-normal">
                  <Mail className="w-4 h-4" />
                  <span className="text-card-foreground truncate">{customer.email}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-muted-foreground text-caption font-normal">Total Spent</p>
                    <p className="text-card-foreground text-h4 font-semibold">${customer.totalSpent}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground text-caption font-normal">Last Visit</p>
                    <p className="text-card-foreground text-body-sm font-normal">
                      {new Date(customer.lastVisit).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CustomerDetailDrawer
        customer={selectedCustomer}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        onUpdate={handleUpdateCustomer}
        onDelete={handleDeleteCustomer}
        isUpdating={isMutating}
      />

      <AddCustomerDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />
    </div>
  );
}
