import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'id';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.orders': 'Orders',
    'nav.customers': 'Customers',
    'nav.staff': 'Staff',
    'nav.inventory': 'Inventory',
    'nav.reports': 'Reports',
    'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.preferences': 'Preferences',
    'nav.logout': 'Log out',
    'nav.login': 'Log In',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.subtitle': "Welcome back! Here's what's happening today.",
    'dashboard.todayRevenue': "Today's Revenue",
    'dashboard.totalOrders': 'Total Orders',
    'dashboard.pendingJobs': 'Pending Jobs',
    'dashboard.completedToday': 'Completed Today',
    'dashboard.revenueTrend': '7-Day Revenue Trend',
    'dashboard.topServices': 'Top Services',
    'dashboard.quickActions': 'Quick Actions',
    'dashboard.newOrder': 'New Order',
    'dashboard.viewCustomers': 'View Customers',
    'dashboard.pendingOrders': 'Pending Orders',
    'dashboard.viewReports': 'View Reports',
    
    // Orders
    'orders.title': 'Orders',
    'orders.subtitle': 'Manage and track all service orders',
    'orders.newOrder': 'New Order',
    'orders.search': 'Search by customer or service...',
    'orders.filterStatus': 'Filter by status',
    'orders.allOrders': 'All Orders',
    'orders.pending': 'Pending',
    'orders.inProgress': 'In Progress',
    'orders.ready': 'Ready',
    'orders.completed': 'Completed',
    'orders.noOrders': 'No orders found',
    'orders.adjustSearch': 'Try adjusting your search or filter criteria',
    'orders.createNew': 'Create New Order',
    'orders.amount': 'Amount',
    'orders.date': 'Date',
    'orders.customer': 'Customer',
    'orders.service': 'Service',
    'orders.status': 'Status',
    'orders.assignTechnician': 'Assign Technician',
    'orders.selectTechnician': 'Select Technician',
    
    // Customers
    'customers.title': 'Customers',
    'customers.subtitle': 'Manage customer information and history',
    'customers.addCustomer': 'Add Customer',
    'customers.search': 'Search by name, phone, or email...',
    'customers.noCustomers': 'No customers found',
    'customers.adjustSearch': 'Try adjusting your search criteria',
    'customers.getStarted': 'Get started by adding your first customer',
    'customers.addNew': 'Add New Customer',
    'customers.totalOrders': 'orders',
    'customers.totalSpent': 'Total Spent',
    'customers.lastVisit': 'Last Visit',
    
    // Staff
    'staff.title': 'Staff',
    'staff.subtitle': 'Manage technicians and track performance',
    'staff.addStaff': 'Add Staff Member',
    'staff.noStaff': 'No staff members yet',
    'staff.getStarted': 'Get started by adding your first staff member',
    'staff.completed': 'Completed',
    'staff.active': 'Active',
    'staff.commission': 'Commission',
    'staff.commissionProgress': 'Commission Progress',
    'staff.target': 'target',
    
    // Reports
    'reports.title': 'Reports',
    'reports.subtitle': 'Analyze business performance and trends',
    'reports.fromDate': 'From Date',
    'reports.toDate': 'To Date',
    'reports.groupBy': 'Group By',
    'reports.daily': 'Daily',
    'reports.monthly': 'Monthly',
    'reports.yearly': 'Yearly',
    'reports.apply': 'Apply',
    'reports.totalRevenue': 'Total Revenue',
    'reports.totalOrders': 'Total Orders',
    'reports.avgOrderValue': 'Avg Order Value',
    'reports.uniqueCustomers': 'Unique Customers',
    'reports.revenueTrend': 'Revenue Trend',
    'reports.orderStatus': 'Order Status',
    'reports.topServices': 'Top Services',
    'reports.export': 'Export',
    'reports.exportPDF': 'Export as PDF',
    'reports.exportCSV': 'Export as CSV',
    'reports.exportExcel': 'Export as Excel',
    'reports.filterByTechnician': 'Filter by Technician',
    'reports.allTechnicians': 'All Technicians',
    'reports.technicianPerformance': 'Technician Performance',
    'reports.dailyRevenue': 'Daily Revenue Report',
    
    // Auth
    'auth.welcome': 'Welcome to NEVRA POS SERVICE',
    'auth.loginSubtitle': 'Sign in to access your account',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.login': 'Log In',
    'auth.loggingIn': 'Logging in...',
    'auth.noAccount': "Don't have an account?",
    'auth.signUp': 'Sign Up',
    'auth.createAccount': 'Create Account',
    'auth.signupSubtitle': 'Create a new account to get started',
    'auth.name': 'Full Name',
    'auth.role': 'Role',
    'auth.admin': 'Admin',
    'auth.technician': 'Technician',
    'auth.cashier': 'Cashier',
    'auth.creatingAccount': 'Creating account...',
    'auth.haveAccount': 'Already have an account?',
    'auth.signIn': 'Sign In',

    // AI Chat
    'ai.title': 'AI Assistant',
    'ai.subtitle': 'Technical Support & Stock Info',
    'ai.placeholder': 'Ask about price, stock, or technical help...',
    'ai.systemPrompt': 'I am a specialized assistant. I can only help with item prices, stock availability, and technical service guidance.',
    'ai.disclaimer': 'AI cannot modify prices, stock, or access system commands.',
    'ai.send': 'Send',
    'ai.thinking': 'Thinking...',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.actions': 'Actions',
    'common.viewDetails': 'View Details',
    'common.close': 'Close',
  },
  id: {
    // Navigation
    'nav.dashboard': 'Dasbor',
    'nav.orders': 'Pesanan',
    'nav.customers': 'Pelanggan',
    'nav.staff': 'Teknisi',
    'nav.inventory': 'Stok Barang',
    'nav.reports': 'Laporan',
    'nav.profile': 'Profil',
    'nav.settings': 'Pengaturan',
    'nav.preferences': 'Preferensi',
    'nav.logout': 'Keluar',
    'nav.login': 'Masuk',
    
    // Dashboard
    'dashboard.title': 'Dasbor',
    'dashboard.subtitle': 'Selamat datang kembali! Berikut yang terjadi hari ini.',
    'dashboard.todayRevenue': 'Pendapatan Hari Ini',
    'dashboard.totalOrders': 'Total Pesanan',
    'dashboard.pendingJobs': 'Pekerjaan Tertunda',
    'dashboard.completedToday': 'Selesai Hari Ini',
    'dashboard.revenueTrend': 'Tren Pendapatan 7 Hari',
    'dashboard.topServices': 'Layanan Terpopuler',
    'dashboard.quickActions': 'Aksi Cepat',
    'dashboard.newOrder': 'Pesanan Baru',
    'dashboard.viewCustomers': 'Lihat Pelanggan',
    'dashboard.pendingOrders': 'Pesanan Tertunda',
    'dashboard.viewReports': 'Lihat Laporan',
    
    // Orders
    'orders.title': 'Pesanan',
    'orders.subtitle': 'Kelola dan lacak semua pesanan layanan',
    'orders.newOrder': 'Pesanan Baru',
    'orders.search': 'Cari berdasarkan pelanggan atau layanan...',
    'orders.filterStatus': 'Filter berdasarkan status',
    'orders.allOrders': 'Semua Pesanan',
    'orders.pending': 'Tertunda',
    'orders.inProgress': 'Dalam Proses',
    'orders.ready': 'Siap',
    'orders.completed': 'Selesai',
    'orders.noOrders': 'Tidak ada pesanan',
    'orders.adjustSearch': 'Coba sesuaikan kriteria pencarian Anda',
    'orders.createNew': 'Buat Pesanan Baru',
    'orders.amount': 'Jumlah',
    'orders.date': 'Tanggal',
    'orders.customer': 'Pelanggan',
    'orders.service': 'Layanan',
    'orders.status': 'Status',
    'orders.assignTechnician': 'Tugaskan Teknisi',
    'orders.selectTechnician': 'Pilih Teknisi',
    
    // Customers
    'customers.title': 'Pelanggan',
    'customers.subtitle': 'Kelola informasi dan riwayat pelanggan',
    'customers.addCustomer': 'Tambah Pelanggan',
    'customers.search': 'Cari berdasarkan nama, telepon, atau email...',
    'customers.noCustomers': 'Tidak ada pelanggan',
    'customers.adjustSearch': 'Coba sesuaikan kriteria pencarian Anda',
    'customers.getStarted': 'Mulai dengan menambahkan pelanggan pertama Anda',
    'customers.addNew': 'Tambah Pelanggan Baru',
    'customers.totalOrders': 'pesanan',
    'customers.totalSpent': 'Total Pengeluaran',
    'customers.lastVisit': 'Kunjungan Terakhir',
    
    // Staff
    'staff.title': 'Teknisi',
    'staff.subtitle': 'Kelola teknisi dan lacak kinerja',
    'staff.addStaff': 'Tambah Teknisi',
    'staff.noStaff': 'Belum ada teknisi',
    'staff.getStarted': 'Mulai dengan menambahkan teknisi pertama Anda',
    'staff.completed': 'Selesai',
    'staff.active': 'Aktif',
    'staff.commission': 'Komisi',
    'staff.commissionProgress': 'Progres Komisi',
    'staff.target': 'target',
    
    // Reports
    'reports.title': 'Laporan',
    'reports.subtitle': 'Analisis kinerja dan tren bisnis',
    'reports.fromDate': 'Dari Tanggal',
    'reports.toDate': 'Sampai Tanggal',
    'reports.groupBy': 'Kelompokkan Berdasarkan',
    'reports.daily': 'Harian',
    'reports.monthly': 'Bulanan',
    'reports.yearly': 'Tahunan',
    'reports.apply': 'Terapkan',
    'reports.totalRevenue': 'Total Pendapatan',
    'reports.totalOrders': 'Total Pesanan',
    'reports.avgOrderValue': 'Rata-rata Nilai Pesanan',
    'reports.uniqueCustomers': 'Pelanggan Unik',
    'reports.revenueTrend': 'Tren Pendapatan',
    'reports.orderStatus': 'Status Pesanan',
    'reports.topServices': 'Layanan Terpopuler',
    'reports.export': 'Ekspor',
    'reports.exportPDF': 'Ekspor sebagai PDF',
    'reports.exportCSV': 'Ekspor sebagai CSV',
    'reports.exportExcel': 'Ekspor sebagai Excel',
    'reports.filterByTechnician': 'Filter berdasarkan Teknisi',
    'reports.allTechnicians': 'Semua Teknisi',
    'reports.technicianPerformance': 'Kinerja Teknisi',
    'reports.dailyRevenue': 'Laporan Pendapatan Harian',
    
    // Auth
    'auth.welcome': 'Selamat Datang di NEVRA POS SERVICE',
    'auth.loginSubtitle': 'Masuk untuk mengakses akun Anda',
    'auth.email': 'Email',
    'auth.password': 'Kata Sandi',
    'auth.login': 'Masuk',
    'auth.loggingIn': 'Sedang masuk...',
    'auth.noAccount': 'Belum punya akun?',
    'auth.signUp': 'Daftar',
    'auth.createAccount': 'Buat Akun',
    'auth.signupSubtitle': 'Buat akun baru untuk memulai',
    'auth.name': 'Nama Lengkap',
    'auth.role': 'Peran',
    'auth.admin': 'Admin',
    'auth.technician': 'Teknisi',
    'auth.cashier': 'Kasir',
    'auth.creatingAccount': 'Membuat akun...',
    'auth.haveAccount': 'Sudah punya akun?',
    'auth.signIn': 'Masuk',

    // AI Chat
    'ai.title': 'Asisten AI',
    'ai.subtitle': 'Dukungan Teknis & Info Stok',
    'ai.placeholder': 'Tanya harga, stok, atau bantuan teknis...',
    'ai.systemPrompt': 'Saya adalah asisten khusus. Saya hanya dapat membantu informasi harga barang, ketersediaan stok, dan panduan teknis service.',
    'ai.disclaimer': 'AI tidak dapat mengubah harga, stok, atau menjalankan perintah sistem.',
    'ai.send': 'Kirim',
    'ai.thinking': 'Sedang berpikir...',
    
    // Common
    'common.loading': 'Memuat...',
    'common.error': 'Kesalahan',
    'common.success': 'Berhasil',
    'common.save': 'Simpan',
    'common.cancel': 'Batal',
    'common.delete': 'Hapus',
    'common.edit': 'Edit',
    'common.add': 'Tambah',
    'common.search': 'Cari',
    'common.filter': 'Filter',
    'common.actions': 'Aksi',
    'common.viewDetails': 'Lihat Detail',
    'common.close': 'Tutup',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
