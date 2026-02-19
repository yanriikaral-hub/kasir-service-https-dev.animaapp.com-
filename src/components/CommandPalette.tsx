import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { FileText, Users, UserCircle, BarChart3, Plus, Package, ShieldCheck, TrendingDown } from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  const handleSelect = (path: string) => {
    navigate(path);
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search orders, customers, services..." className="text-foreground" />
      <CommandList>
        <CommandEmpty className="text-muted-foreground">No results found.</CommandEmpty>
        <CommandGroup heading="Navigation" className="text-foreground">
          <CommandItem onSelect={() => handleSelect('/')} className="text-foreground cursor-pointer">
            <BarChart3 className="mr-2 w-4 h-4" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/orders')} className="text-foreground cursor-pointer">
            <FileText className="mr-2 w-4 h-4" />
            <span>Orders</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/customers')} className="text-foreground cursor-pointer">
            <Users className="mr-2 w-4 h-4" />
            <span>Customers</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/inventory')} className="text-foreground cursor-pointer">
            <Package className="mr-2 w-4 h-4" />
            <span>Inventory</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/services')} className="text-foreground cursor-pointer">
            <FileText className="mr-2 w-4 h-4" />
            <span>Services Catalog</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/staff')} className="text-foreground cursor-pointer">
            <UserCircle className="mr-2 w-4 h-4" />
            <span>Staff</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/reports')} className="text-foreground cursor-pointer">
            <BarChart3 className="mr-2 w-4 h-4" />
            <span>Reports</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/warranty')} className="text-foreground cursor-pointer">
            <ShieldCheck className="mr-2 w-4 h-4" />
            <span>Warranty</span>
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/expenses')} className="text-foreground cursor-pointer">
            <TrendingDown className="mr-2 w-4 h-4" />
            <span>Expenses</span>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Actions" className="text-foreground">
          <CommandItem onSelect={() => handleSelect('/orders/new')} className="text-foreground cursor-pointer">
            <Plus className="mr-2 w-4 h-4" />
            <span>Create New Order</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
