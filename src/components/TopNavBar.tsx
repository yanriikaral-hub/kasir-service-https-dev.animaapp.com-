import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, Bell, User, Menu, X, LogOut, 
  LayoutDashboard, FileText, Users, Package, Wrench, 
  UserCircle, ShieldCheck, TrendingDown, BarChart3, Bot, Shield,
  PlusCircle, MoreHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import CommandPalette from './CommandPalette';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function TopNavBar() {
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { toast } = useToast();
  const { user, logout, hasPermission } = useAuth();

  // Define all possible nav items with their required feature ID
  const allNavItems = [
    { path: '/', label: t('nav.dashboard'), icon: <LayoutDashboard className="w-5 h-5" />, featureId: 'feat-1' },
    { path: '/orders', label: t('nav.orders'), icon: <FileText className="w-5 h-5" />, featureId: 'feat-2' },
    { path: '/customers', label: t('nav.customers'), icon: <Users className="w-5 h-5" />, featureId: 'feat-4' },
    { path: '/inventory', label: t('nav.inventory'), icon: <Package className="w-5 h-5" />, featureId: 'feat-2' }, // Assuming inventory is part of orders/core
    { path: '/services', label: 'Services', icon: <Wrench className="w-5 h-5" />, featureId: 'feat-2' },
    { path: '/staff', label: t('nav.staff'), icon: <UserCircle className="w-5 h-5" />, featureId: 'feat-5' },
    { path: '/warranty', label: 'Warranty', icon: <ShieldCheck className="w-5 h-5" />, featureId: 'feat-2' },
    { path: '/expenses', label: 'Expenses', icon: <TrendingDown className="w-5 h-5" />, featureId: 'feat-6' },
    { path: '/reports', label: t('nav.reports'), icon: <BarChart3 className="w-5 h-5" />, featureId: 'feat-6' },
    { path: '/ai-chat', label: 'AI Assistant', icon: <Bot className="w-5 h-5" />, featureId: 'feat-1' },
    { path: '/rbac', label: 'RBAC', icon: <Shield className="w-5 h-5" />, featureId: 'feat-7' },
  ];

  // Filter items based on permissions
  const navItems = allNavItems.filter(item => hasPermission(item.featureId));

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    toast({
      title: t('common.success'),
      description: 'Logged out successfully',
    });
  };

  return (
    <>
      {/* Desktop Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-gradient-primary backdrop-blur-md border-b border-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4 lg:gap-8">
            <Link to="/" className="flex items-center gap-2">
              <img 
                src="https://c.animaapp.com/ml7w8unjJzOwH1/img/uploaded-asset-1770963984418-0.png" 
                alt="NEVRA Logo" 
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
              />
              <div className="flex flex-col">
                <span className="text-primary-foreground font-semibold text-lg sm:text-h4 leading-none">NEVRA</span>
                <span className="text-[10px] text-primary-foreground/70 hidden sm:block">powered by ikaral</span>
              </div>
            </Link>

            {/* Desktop Navigation (Icons Only) */}
            <nav className="hidden lg:flex items-center gap-1">
              <TooltipProvider>
                {navItems.map((item) => (
                  <Tooltip key={item.path}>
                    <TooltipTrigger asChild>
                      <Link
                        to={item.path}
                        className={`p-2.5 rounded-lg transition-all duration-250 cursor-pointer ${
                          isActive(item.path)
                            ? 'bg-primary-foreground/20 text-primary-foreground shadow-sm'
                            : 'text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground hover:scale-105'
                        }`}
                      >
                        {item.icon}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{item.label}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </TooltipProvider>
            </nav>
          </div>

          {/* Center - Search (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <Button
              variant="outline"
              onClick={() => setIsCommandOpen(true)}
              className="w-full justify-start text-muted-foreground bg-background/50 border-border hover:bg-background/70 text-body-sm font-normal"
            >
              <Search className="w-4 h-4 mr-2" />
              <span>Search... (⌘K)</span>
            </Button>
          </div>

          {/* Right Side - Actions */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            {/* Mobile Search */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCommandOpen(true)}
              className="md:hidden bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Search className="w-5 h-5" />
            </Button>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden sm:flex bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Bell className="w-5 h-5" />
            </Button>

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                  >
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-popover text-popover-foreground border-border">
                  <DropdownMenuLabel className="text-foreground">
                    <div className="flex flex-col">
                      <span>{user.fullName}</span>
                      <span className="text-xs text-muted-foreground font-normal">{user.divisionName}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem className="text-foreground cursor-pointer hover:bg-muted">{t('nav.profile')}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/settings')} className="text-foreground cursor-pointer hover:bg-muted">{t('nav.settings')}</DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem onClick={handleLogout} className="text-foreground cursor-pointer hover:bg-muted">
                    <LogOut className="w-4 h-4 mr-2" />
                    {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={() => navigate('/login')}
                className="hidden sm:flex bg-accent text-accent-foreground hover:bg-accent/90 font-normal"
              >
                {t('nav.login')}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          {/* Always show Home */}
          <Link 
            to="/" 
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
              isActive('/') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          
          {/* Show Orders if permitted */}
          {hasPermission('feat-2') && (
            <Link 
              to="/orders" 
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive('/orders') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="text-[10px] font-medium">Orders</span>
            </Link>
          )}

          {/* Show New Order if permitted */}
          {hasPermission('feat-3') && (
            <div className="relative -top-5">
              <Link to="/orders/new">
                <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:scale-105 transition-transform">
                  <PlusCircle className="w-8 h-8" />
                </div>
              </Link>
            </div>
          )}

          {/* Show Customers if permitted */}
          {hasPermission('feat-4') && (
            <Link 
              to="/customers" 
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive('/customers') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="text-[10px] font-medium">Cust</span>
            </Link>
          )}

          <Sheet>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center justify-center w-full h-full space-y-1 text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="w-5 h-5" />
                <span className="text-[10px] font-medium">Menu</span>
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[80%] bg-card border-l border-border">
              <SheetHeader className="mb-6 text-left">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-3 gap-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border ${
                      isActive(item.path) 
                        ? 'bg-primary/10 border-primary/30 text-primary' 
                        : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {item.icon}
                    <span className="text-xs mt-2 text-center">{item.label}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-8 pt-4 border-t border-border">
                <LanguageSwitcher />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <CommandPalette open={isCommandOpen} onOpenChange={setIsCommandOpen} />
    </>
  );
}
