import { useState, useMemo } from 'react';
import { useQuery } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, FileText, Calendar, TrendingUp } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Reports() {
  const { t } = useLanguage();
  const today = new Date();
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const [dateFrom, setDateFrom] = useState(thirtyDaysAgo.toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(today.toISOString().split('T')[0]);
  const [groupBy, setGroupBy] = useState('daily');
  const [selectedTechnician, setSelectedTechnician] = useState('all');

  const { data: orders, isPending: isLoadingOrders } = useQuery('Order', {
    where: {
      date: {
        gte: new Date(dateFrom),
        lte: new Date(dateTo)
      }
    },
    orderBy: { date: 'asc' }
  });

  const { data: staff } = useQuery('Staff');

  // Filter orders by technician if selected
  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    if (selectedTechnician === 'all') return orders;
    return orders.filter(order => order.assignedStaffId === selectedTechnician);
  }, [orders, selectedTechnician]);

  // Calculate metrics
  const metrics = useMemo(() => {
    if (!filteredOrders) return { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0, newCustomers: 0 };

    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.amount, 0);
    const totalOrders = filteredOrders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const uniqueCustomers = new Set(filteredOrders.map(o => o.customer)).size;

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      newCustomers: uniqueCustomers
    };
  }, [filteredOrders]);

  // Daily revenue data
  const dailyRevenueData = useMemo(() => {
    if (!filteredOrders) return [];

    const dailyMap: { [key: string]: number } = {};
    
    filteredOrders.forEach(order => {
      const date = new Date(order.date).toISOString().split('T')[0];
      dailyMap[date] = (dailyMap[date] || 0) + order.amount;
    });

    return Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({
        date: new Date(date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        revenue: Math.round(revenue)
      }));
  }, [filteredOrders]);

  // Technician performance
  const technicianPerformance = useMemo(() => {
    if (!orders || !staff) return [];

    const techMap: { [key: string]: { name: string; orders: number; revenue: number } } = {};

    orders.forEach(order => {
      if (order.assignedStaffId) {
        if (!techMap[order.assignedStaffId]) {
          const techStaff = staff.find(s => s.id === order.assignedStaffId);
          techMap[order.assignedStaffId] = {
            name: techStaff?.name || 'Unknown',
            orders: 0,
            revenue: 0
          };
        }
        techMap[order.assignedStaffId].orders++;
        techMap[order.assignedStaffId].revenue += order.amount;
      }
    });

    return Object.values(techMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders, staff]);

  // Group revenue by date
  const revenueData = useMemo(() => {
    if (!filteredOrders) return [];

    const grouped: { [key: string]: number } = {};

    filteredOrders.forEach(order => {
      const date = new Date(order.date);
      let key: string;

      if (groupBy === 'daily') {
        key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else if (groupBy === 'monthly') {
        key = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      } else {
        key = date.getFullYear().toString();
      }

      grouped[key] = (grouped[key] || 0) + order.amount;
    });

    return Object.entries(grouped).map(([date, revenue]) => ({
      date,
      revenue: Math.round(revenue)
    }));
  }, [filteredOrders, groupBy]);

  // Status distribution
  const statusData = useMemo(() => {
    if (!filteredOrders) return [];

    const statusCount: { [key: string]: number } = {};
    filteredOrders.forEach(order => {
      statusCount[order.status] = (statusCount[order.status] || 0) + 1;
    });

    const colors: { [key: string]: string } = {
      pending: 'hsl(45, 90%, 55%)',
      'in-progress': 'hsl(210, 70%, 55%)',
      ready: 'hsl(145, 55%, 40%)',
      completed: 'hsl(243, 60%, 55%)'
    };

    return Object.entries(statusCount).map(([status, count]) => ({
      name: status.replace('-', ' '),
      value: count,
      color: colors[status] || 'hsl(220, 8%, 50%)'
    }));
  }, [filteredOrders]);

  // Service popularity
  const serviceData = useMemo(() => {
    if (!filteredOrders) return [];

    const serviceCount: { [key: string]: { count: number; revenue: number } } = {};
    
    filteredOrders.forEach(order => {
      if (!serviceCount[order.service]) {
        serviceCount[order.service] = { count: 0, revenue: 0 };
      }
      serviceCount[order.service].count++;
      serviceCount[order.service].revenue += order.amount;
    });

    return Object.entries(serviceCount)
      .map(([service, data]) => ({
        service,
        orders: data.count,
        revenue: Math.round(data.revenue)
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredOrders]);

  if (isLoadingOrders) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground text-h3">{t('common.loading')}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-card-foreground text-h1 font-semibold mb-2">{t('reports.title')}</h1>
        <p className="text-muted-foreground text-body font-normal">{t('reports.subtitle')}</p>
      </div>

      {/* Filters */}
      <Card className="p-6 bg-card border-border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <Label htmlFor="date-from" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('reports.fromDate')}
            </Label>
            <Input
              id="date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="bg-background text-foreground border-input"
            />
          </div>
          <div>
            <Label htmlFor="date-to" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('reports.toDate')}
            </Label>
            <Input
              id="date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="bg-background text-foreground border-input"
            />
          </div>
          <div>
            <Label htmlFor="group-by" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('reports.groupBy')}
            </Label>
            <Select value={groupBy} onValueChange={setGroupBy}>
              <SelectTrigger id="group-by" className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="daily" className="text-foreground cursor-pointer">{t('reports.daily')}</SelectItem>
                <SelectItem value="monthly" className="text-foreground cursor-pointer">{t('reports.monthly')}</SelectItem>
                <SelectItem value="yearly" className="text-foreground cursor-pointer">{t('reports.yearly')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="technician" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('reports.filterByTechnician')}
            </Label>
            <Select value={selectedTechnician} onValueChange={setSelectedTechnician}>
              <SelectTrigger id="technician" className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="all" className="text-foreground cursor-pointer">{t('reports.allTechnicians')}</SelectItem>
                {staff?.map(tech => (
                  <SelectItem key={tech.id} value={tech.id} className="text-foreground cursor-pointer">
                    {tech.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal">
              <Calendar className="w-4 h-4 mr-2" />
              {t('reports.apply')}
            </Button>
            <Button variant="outline" className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal">
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-muted-foreground text-body-sm font-normal">{t('reports.totalRevenue')}</p>
            <TrendingUp className="w-5 h-5 text-success" />
          </div>
          <p className="text-card-foreground text-h2 font-semibold">Rp {metrics.totalRevenue.toLocaleString('id-ID')}</p>
          <p className="text-success text-body-sm font-normal mt-2">Period total</p>
        </Card>
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-muted-foreground text-body-sm font-normal">{t('reports.totalOrders')}</p>
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <p className="text-card-foreground text-h2 font-semibold">{metrics.totalOrders}</p>
          <p className="text-info text-body-sm font-normal mt-2">Orders placed</p>
        </Card>
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-muted-foreground text-body-sm font-normal">{t('reports.avgOrderValue')}</p>
            <TrendingUp className="w-5 h-5 text-accent" />
          </div>
          <p className="text-card-foreground text-h2 font-semibold">Rp {metrics.avgOrderValue.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</p>
          <p className="text-info text-body-sm font-normal mt-2">Per order</p>
        </Card>
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-muted-foreground text-body-sm font-normal">{t('reports.uniqueCustomers')}</p>
            <TrendingUp className="w-5 h-5 text-success" />
          </div>
          <p className="text-card-foreground text-h2 font-semibold">{metrics.newCustomers}</p>
          <p className="text-success text-body-sm font-normal mt-2">In this period</p>
        </Card>
      </div>

      {/* Daily Revenue Report */}
      <Card className="p-6 bg-card border-border mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-card-foreground text-h3 font-semibold mb-1">{t('reports.dailyRevenue')}</h2>
            <p className="text-muted-foreground text-body-sm font-normal">Detailed daily breakdown</p>
          </div>
          <Button variant="outline" size="sm" className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal">
            <Download className="w-4 h-4 mr-2" />
            {t('reports.export')}
          </Button>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dailyRevenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 8%, 25%)" />
            <XAxis dataKey="date" stroke="hsl(220, 10%, 92%)" />
            <YAxis stroke="hsl(220, 10%, 92%)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(222, 13%, 12%)',
                border: '1px solid hsl(222, 8%, 25%)',
                borderRadius: '8px',
                color: 'hsl(220, 10%, 92%)',
              }}
              formatter={(value: number) => `Rp ${value.toLocaleString('id-ID')}`}
            />
            <Bar dataKey="revenue" fill="hsl(145, 55%, 40%)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Technician Performance */}
      {technicianPerformance.length > 0 && (
        <Card className="p-6 bg-card border-border mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-card-foreground text-h3 font-semibold mb-1">{t('reports.technicianPerformance')}</h2>
              <p className="text-muted-foreground text-body-sm font-normal">Top performing technicians</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={technicianPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 8%, 25%)" />
              <XAxis dataKey="name" stroke="hsl(220, 10%, 92%)" />
              <YAxis stroke="hsl(220, 10%, 92%)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(222, 13%, 12%)',
                  border: '1px solid hsl(222, 8%, 25%)',
                  borderRadius: '8px',
                  color: 'hsl(220, 10%, 92%)',
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'revenue') return `Rp ${value.toLocaleString('id-ID')}`;
                  return value;
                }}
              />
              <Legend />
              <Bar dataKey="orders" fill="hsl(210, 70%, 55%)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="revenue" fill="hsl(243, 60%, 55%)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Trend */}
        <Card className="lg:col-span-2 p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-card-foreground text-h3 font-semibold mb-1">{t('reports.revenueTrend')}</h2>
              <p className="text-muted-foreground text-body-sm font-normal">Revenue over time</p>
            </div>
            <Button variant="outline" size="sm" className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal">
              <Download className="w-4 h-4 mr-2" />
              {t('reports.export')}
            </Button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 8%, 25%)" />
              <XAxis dataKey="date" stroke="hsl(220, 10%, 92%)" />
              <YAxis stroke="hsl(220, 10%, 92%)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(222, 13%, 12%)',
                  border: '1px solid hsl(222, 8%, 25%)',
                  borderRadius: '8px',
                  color: 'hsl(220, 10%, 92%)',
                }}
                formatter={(value: number) => `Rp ${value.toLocaleString('id-ID')}`}
              />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="hsl(243, 60%, 55%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Order Status Distribution */}
        <Card className="p-6 bg-card border-border">
          <h2 className="text-card-foreground text-h3 font-semibold mb-4">{t('reports.orderStatus')}</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(222, 13%, 12%)',
                  border: '1px solid hsl(222, 8%, 25%)',
                  borderRadius: '8px',
                  color: 'hsl(220, 10%, 92%)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {statusData.map((status) => (
              <div key={status.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }}></div>
                  <span className="text-card-foreground text-body-sm font-normal capitalize">{status.name}</span>
                </div>
                <span className="text-card-foreground text-body-sm font-semibold">{status.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Services */}
      <Card className="p-6 bg-card border-border mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-card-foreground text-h3 font-semibold mb-1">{t('reports.topServices')}</h2>
            <p className="text-muted-foreground text-body-sm font-normal">Most popular services by revenue</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={serviceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 8%, 25%)" />
            <XAxis dataKey="service" stroke="hsl(220, 10%, 92%)" />
            <YAxis stroke="hsl(220, 10%, 92%)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(222, 13%, 12%)',
                border: '1px solid hsl(222, 8%, 25%)',
                borderRadius: '8px',
                color: 'hsl(220, 10%, 92%)',
              }}
              formatter={(value: number, name: string) => {
                if (name === 'revenue') return `Rp ${value.toLocaleString('id-ID')}`;
                return value;
              }}
            />
            <Legend />
            <Bar dataKey="orders" fill="hsl(210, 70%, 55%)" radius={[8, 8, 0, 0]} />
            <Bar dataKey="revenue" fill="hsl(243, 60%, 55%)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Export Options */}
      <Card className="p-6 bg-card border-border">
        <h2 className="text-card-foreground text-h3 font-semibold mb-4">{t('reports.export')}</h2>
        <div className="flex flex-wrap gap-4">
          <Button className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal">
            <FileText className="w-4 h-4 mr-2" />
            {t('reports.exportPDF')}
          </Button>
          <Button variant="outline" className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal">
            <FileText className="w-4 h-4 mr-2" />
            {t('reports.exportCSV')}
          </Button>
          <Button variant="outline" className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal">
            <FileText className="w-4 h-4 mr-2" />
            {t('reports.exportExcel')}
          </Button>
        </div>
      </Card>
    </div>
  );
}
