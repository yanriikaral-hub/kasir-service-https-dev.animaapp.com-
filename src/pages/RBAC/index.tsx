import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Users, Building2 } from 'lucide-react';
import DivisionManagement from './DivisionManagement';
import EmployeeManagement from './EmployeeManagement';
import BranchManagement from './BranchManagement';

export default function RBACSettings() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <Tabs defaultValue="divisions" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-muted mb-8">
          <TabsTrigger
            value="divisions"
            className="text-foreground data-[state=active]:bg-background flex items-center gap-2"
          >
            <Shield className="w-4 h-4" />
            Divisions
          </TabsTrigger>
          <TabsTrigger
            value="employees"
            className="text-foreground data-[state=active]:bg-background flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Employees
          </TabsTrigger>
          <TabsTrigger
            value="branches"
            className="text-foreground data-[state=active]:bg-background flex items-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            Branches
          </TabsTrigger>
        </TabsList>

        <TabsContent value="divisions">
          <DivisionManagement />
        </TabsContent>

        <TabsContent value="employees">
          <EmployeeManagement />
        </TabsContent>

        <TabsContent value="branches">
          <BranchManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}
