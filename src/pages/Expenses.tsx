import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Plus, DollarSign, TrendingDown, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Expenses() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const { data: expenses, isPending } = useQuery('Expense', {
    orderBy: { date: 'desc' }
  });

  const { create } = useMutation('Expense');

  const filteredExpenses = expenses?.filter(exp => 
    categoryFilter === 'all' || exp.category === categoryFilter
  ) || [];

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    try {
      await create({
        description: formData.get('description') as string,
        amount: Number(formData.get('amount')),
        category: formData.get('category') as string,
        date: new Date(formData.get('date') as string),
        notes: formData.get('notes') as string
      });

      toast({
        title: 'Expense Added',
        description: 'Expense has been recorded successfully.',
      });
      setIsAddDialogOpen(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add expense.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <TrendingDown className="w-8 h-8 text-red-500" />
            Expense Tracking
          </h1>
          <p className="text-muted-foreground text-body font-normal">Manage operational costs and losses</p>
        </div>
        <Button 
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-red-600 hover:bg-red-700 text-white font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Record Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6 bg-card border-border">
          <p className="text-muted-foreground mb-2">Total Expenses (This Period)</p>
          <h2 className="text-3xl font-bold text-red-500">Rp {totalExpenses.toLocaleString()}</h2>
        </Card>
        <Card className="p-6 bg-card border-border">
          <p className="text-muted-foreground mb-2">Operational Costs</p>
          <h2 className="text-3xl font-bold">
            Rp {filteredExpenses.filter(e => e.category === 'Operational').reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
          </h2>
        </Card>
        <Card className="p-6 bg-card border-border">
          <p className="text-muted-foreground mb-2">Losses / Accidents</p>
          <h2 className="text-3xl font-bold text-orange-500">
            Rp {filteredExpenses.filter(e => e.category === 'Loss/Accident').reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
          </h2>
        </Card>
      </div>

      <Card className="p-6 bg-card border-border">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold">Expense History</h3>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Operational">Operational</SelectItem>
              <SelectItem value="Supplies">Supplies</SelectItem>
              <SelectItem value="Salary">Salary/Commission</SelectItem>
              <SelectItem value="Loss/Accident">Loss/Accident</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {filteredExpenses.map((expense) => (
            <div key={expense.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  expense.category === 'Loss/Accident' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium">{expense.description}</p>
                  <div className="flex gap-2 text-sm text-muted-foreground">
                    <span>{new Date(expense.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{expense.category}</span>
                  </div>
                </div>
              </div>
              <p className="font-bold text-red-500">- Rp {expense.amount.toLocaleString()}</p>
            </div>
          ))}
          
          {filteredExpenses.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No expenses recorded.</p>
          )}
        </div>
      </Card>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle>Record New Expense</DialogTitle>
            <DialogDescription>Enter details of the expense or loss.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddExpense} className="space-y-4 mt-4">
            <div>
              <Label>Description</Label>
              <Input name="description" required placeholder="e.g. Electricity Bill, Broken LCD" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Amount (Rp)</Label>
                <Input name="amount" type="number" required min="0" />
              </div>
              <div>
                <Label>Date</Label>
                <Input name="date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
              </div>
            </div>
            <div>
              <Label>Category</Label>
              <Select name="category" required defaultValue="Operational">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Operational">Operational (Rent, Utilities)</SelectItem>
                  <SelectItem value="Supplies">Supplies (Tools, Consumables)</SelectItem>
                  <SelectItem value="Salary">Salary / Commission</SelectItem>
                  <SelectItem value="Loss/Accident">Loss / Work Accident</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Notes</Label>
              <Input name="notes" placeholder="Additional details..." />
            </div>
            <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white">
              Save Expense
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
