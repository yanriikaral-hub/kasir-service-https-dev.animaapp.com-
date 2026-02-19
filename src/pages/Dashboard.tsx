import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { DollarSign, FileText, Clock, CheckCircle, TrendingUp, Users, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '@/contexts/LanguageContext';

interface MetricCardProps {
  title: string;
  value: number;
  target?: number;
  icon: React.ReactNode;
  trend?: string;
  color: string;
}

function MetricCard({ title, value, target, icon, trend, color }: MetricCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 1000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  const percentage = target ? (value / target) * 100 : 0;

  return (
    <Card className="p-6 bg-card border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-250">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          {icon}
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-success text-body-sm font-normal">
            <TrendingUp className="w-4 h-4" />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <h3 className="text-muted-foreground text-body-sm font-normal mb-2">{title}</h3>
      <p className="text-card-foreground text-h2 font-semibold mb-3">{displayValue.toLocaleString()}</p>
      {target && (
        <div className="space-y-2">
          <Progress value={percentage} className="h-2" />
          <p className="text-muted-foreground text-caption font-normal">
            {percentage.toFixed(0)}% of target ({target.toLocaleString()})
          </p>
        </div>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const revenueData = [
    { day: 'Mon', revenue: 4200 },
    { day: 'Tue', revenue: 3800 },
    { day: 'Wed', revenue: 5100 },
    { day: 'Thu', revenue: 4600 },
    { day: 'Fri', revenue: 6200 },
    { day: 'Sat', revenue: 7800 },
    { day: 'Sun', revenue: 5400 },
  ];

  const topServices = [
    { name: 'Oil Change', count: 45, revenue: 2250 },
    { name: 'Brake Service', count: 32, revenue: 4800 },
    { name: 'Tire Rotation', count: 28, revenue: 1400 },
    { name: 'Engine Diagnostic', count: 18, revenue: 2700 },
    { name: 'AC Service', count: 15, revenue: 2250 },
  ];

  const { t } = useLanguage();

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-card-foreground text-h1 font-semibold mb-2">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground text-body font-normal">
          {t('dashboard.subtitle')}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <MetricCard
          title={t('dashboard.todayRevenue')}
          value={6200}
          target={8000}
          icon={<DollarSign className="w-6 h-6 text-accent-foreground" />}
          trend="+12%"
          color="bg-accent"
        />
        <MetricCard
          title={t('dashboard.totalOrders')}
          value={24}
          target={30}
          icon={<FileText className="w-6 h-6 text-primary-foreground" />}
          trend="+8%"
          color="bg-primary"
        />
        <MetricCard
          title={t('dashboard.pendingJobs')}
          value={8}
          icon={<Clock className="w-6 h-6 text-warning-foreground" />}
          color="bg-warning"
        />
        <MetricCard
          title={t('dashboard.completedToday')}
          value={16}
          icon={<CheckCircle className="w-6 h-6 text-success-foreground" />}
          trend="+15%"
          color="bg-success"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-card-foreground text-h3 font-semibold mb-1">{t('dashboard.revenueTrend')}</h2>
              <p className="text-muted-foreground text-body-sm font-normal">Daily revenue performance</p>
            </div>
            <Button variant="outline" size="sm" className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal">
              {t('common.viewDetails')}
            </Button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 8%, 25%)" />
              <XAxis dataKey="day" stroke="hsl(220, 10%, 92%)" />
              <YAxis stroke="hsl(220, 10%, 92%)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(222, 13%, 12%)',
                  border: '1px solid hsl(222, 8%, 25%)',
                  borderRadius: '8px',
                  color: 'hsl(220, 10%, 92%)',
                }}
              />
              <Bar dataKey="revenue" fill="hsl(243, 60%, 55%)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Top Services */}
        <Card className="p-6 bg-card border-border">
          <h2 className="text-card-foreground text-h3 font-semibold mb-4">{t('dashboard.topServices')}</h2>
          <div className="space-y-4">
            {topServices.map((service, index) => (
              <div key={service.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-primary text-body-sm font-semibold">{index + 1}</span>
                  </div>
                  <div>
                    <p className="text-card-foreground text-body-sm font-normal">{service.name}</p>
                    <p className="text-muted-foreground text-caption font-normal">{service.count} orders</p>
                  </div>
                </div>
                <p className="text-card-foreground text-body-sm font-semibold">${service.revenue}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6 bg-card border-border">
        <h2 className="text-card-foreground text-h3 font-semibold mb-4">{t('dashboard.quickActions')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/orders/new">
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary-hover font-normal">
              <FileText className="w-4 h-4 mr-2" />
              {t('dashboard.newOrder')}
            </Button>
          </Link>
          <Link to="/customers">
            <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary-hover font-normal">
              <Users className="w-4 h-4 mr-2" />
              {t('dashboard.viewCustomers')}
            </Button>
          </Link>
          <Link to="/orders">
            <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary-hover font-normal">
              <Clock className="w-4 h-4 mr-2" />
              {t('dashboard.pendingOrders')}
            </Button>
          </Link>
          <Link to="/reports">
            <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary-hover font-normal">
              <BarChart3 className="w-4 h-4 mr-2" />
              {t('dashboard.viewReports')}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
