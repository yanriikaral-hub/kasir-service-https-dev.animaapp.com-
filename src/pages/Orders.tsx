import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Plus, Filter, Eye } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import OrderDetailDrawer from '../components/OrderDetailDrawer';

const statusColors: Record<string, string> = {
  pending: 'bg-warning/20 text-warning border-warning/30',
  'in-progress': 'bg-info/20 text-info border-info/30',
  ready: 'bg-success/20 text-success border-success/30',
  completed: 'bg-gray-600/20 text-gray-300 border-gray-600/30',
  cancelled: 'bg-destructive/20 text-destructive border-destructive/30',
};

export default function Orders() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch orders from backend
  const { data: orders, isPending, error } = useQuery('Order', {
    orderBy: { createdAt: 'desc' }
  });

  const filteredOrders = orders?.filter((order) => {
    const matchesSearch =
      (order.customer || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.receiptNumber || order.id).toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.service || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const handleViewOrder = (order: any) => {
    setSelectedOrder(order);
    setIsDrawerOpen(true);
  };

  if (isPending) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground text-h3">Loading orders...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-error text-h3">Error loading orders: {error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2">{t('orders.title')}</h1>
          <p className="text-muted-foreground text-body font-normal">{t('orders.subtitle')}</p>
        </div>
        <Link to="/orders/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal">
            <Plus className="w-4 h-4 mr-2" />
            {t('orders.newOrder')}
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-6 bg-card border-border mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t('orders.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background text-foreground border-input"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full lg:w-48 bg-background text-foreground border-input">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder={t('orders.filterStatus')} />
            </SelectTrigger>
            <SelectContent className="bg-popover text-popover-foreground border-border">
              <SelectItem value="all" className="text-foreground cursor-pointer">{t('orders.allOrders')}</SelectItem>
              <SelectItem value="pending" className="text-foreground cursor-pointer">{t('orders.pending')}</SelectItem>
              <SelectItem value="in-progress" className="text-foreground cursor-pointer">{t('orders.inProgress')}</SelectItem>
              <SelectItem value="ready" className="text-foreground cursor-pointer">{t('orders.ready')}</SelectItem>
              <SelectItem value="completed" className="text-foreground cursor-pointer">{t('orders.completed')}</SelectItem>
              <SelectItem value="cancelled" className="text-foreground cursor-pointer">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card className="p-12 bg-card border-border text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-card-foreground text-h3 font-semibold mb-2">No orders found</h3>
            <p className="text-muted-foreground text-body font-normal mb-6">
              Try adjusting your search or filter criteria
            </p>
            <Link to="/orders/new">
              <Button className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal">
                <Plus className="w-4 h-4 mr-2" />
                Create New Order
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card
              key={order.id}
              className="p-6 bg-card border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-250 cursor-pointer"
              onClick={() => handleViewOrder(order)}
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-card-foreground text-h4 font-semibold">
                      {order.receiptNumber || order.id.slice(0, 8)}
                    </h3>
                    <Badge className={`${statusColors[order.status]} font-normal capitalize`}>
                      {order.status.replace('-', ' ')}
                    </Badge>
                  </div>
                  <p className="text-card-foreground text-body font-normal">{order.customer}</p>
                  <p className="text-muted-foreground text-body-sm font-normal">
                    {order.deviceBrand} {order.deviceType} - {order.service}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-muted-foreground text-body-sm font-normal mb-1">Total</p>
                    <p className="text-card-foreground text-h4 font-semibold">
                      Rp {order.totalAmount?.toLocaleString() || order.amount?.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground text-body-sm font-normal mb-1">Date</p>
                    <p className="text-card-foreground text-body font-normal">
                      {new Date(order.date || order.createdAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewOrder(order);
                    }}
                    className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <OrderDetailDrawer
        order={selectedOrder}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
      />
    </div>
  );
}
