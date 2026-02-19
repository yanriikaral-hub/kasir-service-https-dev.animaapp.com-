import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Search, Plus, Wrench, Edit2, Trash2, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';

export default function Services() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<any | null>(null);

  const { data: services, isPending, error } = useQuery('Service', {
    orderBy: { name: 'asc' }
  });

  const { create, update, remove } = useMutation('Service');

  const filteredServices = services?.filter((service) =>
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.category.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const data = {
      name: formData.get('name') as string,
      price: Number(formData.get('price')),
      duration: formData.get('duration') as string,
      category: formData.get('category') as string,
      isActive: true
    };

    try {
      if (editingService) {
        await update(editingService.id, data);
        toast({ title: 'Success', description: 'Service updated successfully' });
      } else {
        await create(data);
        toast({ title: 'Success', description: 'New service added successfully' });
      }
      setIsDialogOpen(false);
      setEditingService(null);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to save service', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service?')) return;
    try {
      await remove(id);
      toast({ title: 'Deleted', description: 'Service removed' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    }
  };

  const openEdit = (service: any) => {
    setEditingService(service);
    setIsDialogOpen(true);
  };

  const openNew = () => {
    setEditingService(null);
    setIsDialogOpen(true);
  };

  if (isPending) return <div className="p-8 text-center">Loading services...</div>;

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <Wrench className="w-8 h-8 text-primary" />
            Service Catalog
          </h1>
          <p className="text-muted-foreground text-body font-normal">Manage service prices and details</p>
        </div>
        <Button onClick={openNew} className="bg-primary text-primary-foreground hover:bg-primary-hover">
          <Plus className="w-4 h-4 mr-2" /> Add Service
        </Button>
      </div>

      <Card className="p-6 bg-card border-border mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background text-foreground border-input"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <Card key={service.id} className="p-6 bg-card border-border hover:shadow-lg transition-all">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-semibold text-lg">{service.name}</h3>
                <Badge variant="outline" className="mt-1">{service.category}</Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => openEdit(service)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(service.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">Price</span>
                <span className="font-bold text-lg text-primary">Rp {service.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">Est. Duration</span>
                <div className="flex items-center gap-1 text-sm">
                  <Clock className="w-3 h-3" /> {service.duration}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
            <DialogDescription>Configure service details and pricing.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 mt-4">
            <div>
              <Label>Service Name</Label>
              <Input name="name" defaultValue={editingService?.name} required placeholder="e.g. Ganti LCD iPhone 11" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Price (Rp)</Label>
                <Input name="price" type="number" defaultValue={editingService?.price} required min="0" />
              </div>
              <div>
                <Label>Duration</Label>
                <Input name="duration" defaultValue={editingService?.duration} placeholder="e.g. 1-2 Hours" />
              </div>
            </div>
            <div>
              <Label>Category</Label>
              <Select name="category" defaultValue={editingService?.category || "Hardware"}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hardware">Hardware Repair</SelectItem>
                  <SelectItem value="Software">Software / OS</SelectItem>
                  <SelectItem value="Maintenance">Cleaning / Maintenance</SelectItem>
                  <SelectItem value="Data">Data Recovery</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground">
              Save Service
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
