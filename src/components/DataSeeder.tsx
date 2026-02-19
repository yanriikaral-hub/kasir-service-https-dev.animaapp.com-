import { useEffect } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';

export default function DataSeeder() {
  // Query existing data to avoid duplicates
  const { data: employees } = useQuery('Employee', { where: { username: { eq: 'yanri' } } });
  const { data: divisions } = useQuery('Division');
  const { data: branches } = useQuery('Branch', { where: { name: { eq: 'Pusat' } } });

  // Mutations
  const { create: createDivision } = useMutation('Division');
  const { create: createBranch } = useMutation('Branch');
  const { create: createEmployee } = useMutation('Employee');

  useEffect(() => {
    const seed = async () => {
      // Wait for queries to finish loading
      if (employees === undefined || divisions === undefined || branches === undefined) return;

      let ownerDivisionId = '';
      let branchId = '';

      // 1. Seed Divisions (Owner, Technician, Cashier, Admin)
      const defaultDivisions = [
        {
          name: 'Owner',
          description: 'Pemilik Usaha - Akses Penuh',
          features: '["feat-1","feat-2","feat-3","feat-4","feat-5","feat-6","feat-7"]' // All features
        },
        {
          name: 'Teknisi',
          description: 'Akses Order & Pelanggan',
          features: '["feat-1","feat-2","feat-4"]' // Dashboard, Orders, Customers
        },
        {
          name: 'Kasir',
          description: 'Akses Order, Pembayaran & Pelanggan',
          features: '["feat-1","feat-2","feat-3","feat-4"]' // Dashboard, Orders, New Order, Customers
        },
        {
          name: 'Admin',
          description: 'Manajemen Staff & Laporan',
          features: '["feat-1","feat-2","feat-4","feat-5","feat-6"]' // Dashboard, Orders, Customers, Staff, Reports
        }
      ];

      for (const defDiv of defaultDivisions) {
        const existing = divisions.find(d => d.name === defDiv.name);
        if (!existing) {
          console.log(`Seeding Division: ${defDiv.name}`);
          const newDiv = await createDivision({
            name: defDiv.name,
            description: defDiv.description,
            features: defDiv.features,
            isActive: true
          });
          if (defDiv.name === 'Owner') ownerDivisionId = newDiv.id;
        } else {
          if (defDiv.name === 'Owner') ownerDivisionId = existing.id;
        }
      }

      // 2. Get or Create Branch
      if (branches.length > 0) {
        branchId = branches[0].id;
      } else {
        console.log('Seeding Branch: Pusat');
        const newBranch = await createBranch({
          name: 'Pusat',
          address: 'Kantor Pusat',
          phone: '08123456789',
          employeeCount: 1,
          isActive: true
        });
        branchId = newBranch.id;
      }

      // 3. Create Owner Employee if not exists
      if (employees.length === 0 && ownerDivisionId && branchId) {
        console.log('Seeding Owner account...');
        await createEmployee({
          fullName: 'Yanri (Owner)',
          username: 'yanri',
          password: 'yanri@123',
          divisionId: ownerDivisionId,
          branchId: branchId,
          whatsappNumber: '08123456789',
          isActive: true
        });
        console.log('Owner account seeded successfully!');
      }
    };

    seed();
  }, [employees, divisions, branches]);

  return null;
}
