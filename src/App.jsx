import React, { useState, useEffect, useMemo } from 'react';
import {
  Factory,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Plus,
  Search,
  Trash2,
  Edit3,
  X,
  Calendar,
  Activity,
  RotateCcw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const STORAGE_KEY = 'ieat_stack_emission_factories_v1';
const SEEDED_KEY = 'ieat_stack_emission_seeded_v1';
const YEAR_KEY = 'ieat_stack_emission_selected_year_v1';

const INITIAL_FACTORIES = [
  {
    id: '1',
    code: 'FAC-001',
    name: 'บริษัท อีสเทิร์น พอลิเมอร์ อินดัสทรี จำกัด',
    zone: 'นิคมฯ มาบตาพุด',
    year: 2569,
    round1Date: '2026-03-12',
    round2Date: '2026-09-18',
    note: 'ส่งครบถ้วนตามกำหนด',
  },
  {
    id: '2',
    code: 'FAC-002',
    name: 'บริษัท แหลมฉบัง เมทัลเวิร์คส์ จำกัด',
    zone: 'นิคมฯ แหลมฉบัง',
    year: 2569,
    round1Date: '2026-04-05',
    round2Date: '',
    note: 'รอผลตรวจวัดรอบที่ 2',
  },
  {
    id: '3',
    code: 'FAC-003',
    name: 'บริษัท สยามฟู้ด โพรเซสซิ่ง จำกัด',
    zone: 'นิคมฯ อมตะซิตี้ ชลบุรี',
    year: 2569,
    round1Date: '',
    round2Date: '',
    note: 'ยังไม่ได้ดำเนินการส่ง',
  },
  {
    id: '4',
    code: 'FAC-004',
    name: 'บริษัท ไทยเคมิคอล ซัพพลาย จำกัด',
    zone: 'นิคมฯ บางปู',
    year: 2569,
    round1Date: '2026-02-20',
    round2Date: '2026-08-25',
    note: 'ผ่านเกณฑ์มาตรฐานทุกปล่อง',
  },
  {
    id: '5',
    code: 'FAC-005',
    name: 'บริษัท ชลบุรี ออโต้ พาร์ทส จำกัด',
    zone: 'นิคมฯ แหลมฉบัง',
    year: 2569,
    round1Date: '2026-05-10',
    round2Date: '',
    note: 'กำลังนัดหมายบริษัทตรวจวัด',
  },
  {
    id: '6',
    code: 'FAC-006',
    name: 'บริษัท ระยอง กรีน เพาเวอร์ จำกัด',
    zone: 'นิคมฯ มาบตาพุด',
    year: 2568,
    round1Date: '2025-03-15',
    round2Date: '2025-09-22',
    note: 'ส่งครบปี 2568',
  },
];

const YEARS = [2567, 2568, 2569];

const getStatus = (factory) => {
  const hasR1 = Boolean(factory.round1Date);
  const hasR2 = Boolean(factory.round2Date);
  if (hasR1 && hasR2) return 'complete';
  if (hasR1 || hasR2) return 'partial';
  return 'pending';
};

const loadFactoriesFromStorage = () => {
  try {
    const hasSeeded = localStorage.getItem(SEEDED_KEY) === 'true';
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }

    // โหลดข้อมูลเริ่มต้นเฉพาะครั้งแรกที่ยังไม่เคยสร้าง/แก้ไขข้อมูลในเครื่องนี้
    if (!hasSeeded) {
      localStorage.setItem(SEEDED_KEY, 'true');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_FACTORIES));
      return INITIAL_FACTORIES;
    }

    return [];
  } catch {
    return INITIAL_FACTORIES;
  }
};

const loadSelectedYearFromStorage = () => {
  try {
    const savedYear = Number(localStorage.getItem(YEAR_KEY));
    return YEARS.includes(savedYear) ? savedYear : 2569;
  } catch {
    return 2569;
  }
};

export default function App() {
  const [factories, setFactories] = useState(loadFactoriesFromStorage);
  const [selectedYear, setSelectedYear] = useState(loadSelectedYearFromStorage);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFactory, setEditingFactory] = useState(null);
  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    zone: '',
    year: 2569,
    round1Date: '',
    round2Date: '',
    note: '',
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // บันทึกข้อมูลโรงงานทันทีทุกครั้งที่มีการเปลี่ยนแปลง
  useEffect(() => {
    try {
      localStorage.setItem(SEEDED_KEY, 'true');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(factories));
    } catch (e) {
      console.error('Failed to save factories to localStorage', e);
    }
  }, [factories]);

  // จำปี พ.ศ. ที่เลือกไว้แม้กดรีเฟรช
  useEffect(() => {
    try {
      localStorage.setItem(YEAR_KEY, String(selectedYear));
    } catch (e) {
      console.error('Failed to save selected year to localStorage', e);
    }
  }, [selectedYear]);

  // ซิงก์ข้อมูลแบบ Real-Time หากมีการแก้ไขจากแท็บอื่นของเบราว์เซอร์
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === STORAGE_KEY) {
        setFactories(loadFactoriesFromStorage());
      }
      if (event.key === YEAR_KEY) {
        setSelectedYear(loadSelectedYearFromStorage());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const yearFactories = useMemo(
    () => factories.filter((f) => Number(f.year) === Number(selectedYear)),
    [factories, selectedYear]
  );

  const stats = useMemo(() => {
    const total = yearFactories.length;
    const complete = yearFactories.filter((f) => getStatus(f) === 'complete').length;
    const partial = yearFactories.filter((f) => getStatus(f) === 'partial').length;
    const pending = yearFactories.filter((f) => getStatus(f) === 'pending').length;
    const r1Submitted = yearFactories.filter((f) => Boolean(f.round1Date)).length;
    const r2Submitted = yearFactories.filter((f) => Boolean(f.round2Date)).length;
    const completionRate = total > 0 ? Math.round((complete / total) * 100) : 0;

    return { total, complete, partial, pending, r1Submitted, r2Submitted, completionRate };
  }, [yearFactories]);

  const barChartData = [
    {
      name: 'ครั้งที่ 1',
      ส่งแล้ว: stats.r1Submitted,
      ยังไม่ส่ง: stats.total - stats.r1Submitted,
    },
    {
      name: 'ครั้งที่ 2',
      ส่งแล้ว: stats.r2Submitted,
      ยังไม่ส่ง: stats.total - stats.r2Submitted,
    },
  ];

  const pieChartData = [
    { name: 'ส่งครบ 2 ครั้ง', value: stats.complete, color: '#009B4D' },
    { name: 'ส่งแล้ว 1 ครั้ง', value: stats.partial, color: '#F37021' },
    { name: 'ยังไม่ส่งเลย', value: stats.pending, color: '#94A3B8' },
  ].filter((item) => item.value > 0);

  const filteredFactories = useMemo(() => {
    return yearFactories.filter((f) => {
      const matchSearch =
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (f.zone || '').toLowerCase().includes(searchTerm.toLowerCase());
      const status = getStatus(f);
      const matchStatus = statusFilter === 'all' || status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [yearFactories, searchTerm, statusFilter]);

  const handleDateChange = (id, field, value) => {
    setFactories((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
    showToast('อัปเดตวันที่ส่งรายงานเรียบร้อยแล้ว');
  };

  const handleOpenModal = (factory = null) => {
    if (factory) {
      setEditingFactory(factory);
      setFormData({ ...factory });
    } else {
      setEditingFactory(null);
      setFormData({
        code: `FAC-${String(factories.length + 1).padStart(3, '0')}`,
        name: '',
        zone: '',
        year: selectedYear,
        round1Date: '',
        round2Date: '',
        note: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveFactory = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) return;

    if (editingFactory) {
      setFactories((prev) =>
        prev.map((f) =>
          f.id === editingFactory.id
            ? { ...formData, id: f.id, year: Number(formData.year) }
            : f
        )
      );
      showToast('แก้ไขข้อมูลโรงงานสำเร็จ');
    } else {
      const newFactory = {
        ...formData,
        id: Date.now().toString(),
        year: Number(formData.year),
      };
      setFactories((prev) => [newFactory, ...prev]);
      showToast('เพิ่มข้อมูลโรงงานใหม่สำเร็จ');
    }
    setIsModalOpen(false);
  };

  const handleDeleteFactory = (id, name) => {
    if (window.confirm(`ต้องการลบข้อมูลโรงงาน "${name}" หรือไม่?`)) {
      setFactories((prev) => prev.filter((f) => f.id !== id));
      showToast('ลบข้อมูลโรงงานเรียบร้อยแล้ว', 'info');
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'รหัสโรงงาน',
      'ชื่อโรงงาน',
      'นิคมอุตสาหกรรม/โซน',
      'ปี พ.ศ.',
      'วันที่ส่งครั้งที่ 1',
      'วันที่ส่งครั้งที่ 2',
      'สถานะ',
      'หมายเหตุ',
    ];

    const statusLabel = {
      complete: 'ส่งครบ 2 ครั้ง',
      partial: 'ส่งแล้ว 1 ครั้ง',
      pending: 'ยังไม่ส่ง',
    };

    const rows = filteredFactories.map((f) => [
      f.code,
      f.name,
      f.zone || '-',
      f.year,
      f.round1Date || '-',
      f.round2Date || '-',
      statusLabel[getStatus(f)],
      f.note || '',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `stack-emission-report-${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Export รายงานปี ${selectedYear} เรียบร้อยแล้ว`);
  };

  const formattedTime = currentTime.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const formattedDate = currentTime.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#F8F7FB] text-slate-800 pb-12">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#009B4D] px-4 py-3 text-sm font-medium text-white shadow-lg transition-all">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-[#4B236E] to-[#6B3193] text-white shadow-md border-b-4 border-[#F37021]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
                <Factory className="h-7 w-7 text-white" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                    ระบบติดตามการส่งรายงานตรวจวัดปล่องระบายอากาศ
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#009B4D] px-2.5 py-0.5 text-xs font-semibold text-white">
                    <Activity className="h-3 w-3 animate-pulse" />
                    LIVE
                  </span>
                </div>
                <p className="mt-1 text-xs text-purple-100 sm:text-sm">
                  Real-Time Dashboard (2 ครั้ง/ปี) • อัปเดตล่าสุด {formattedDate} เวลา {formattedTime} น.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm focus:border-[#F37021] focus:outline-none"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y} className="text-slate-800">
                    ปี พ.ศ. {y}
                  </option>
                ))}
              </select>

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F37021] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#FF822E]"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>

              <button
                onClick={() => handleOpenModal()}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#4B236E] shadow-sm transition hover:bg-purple-50"
              >
                <Plus className="h-4 w-4" />
                เพิ่มโรงงาน
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">โรงงานทั้งหมด</span>
              <div className="rounded-lg bg-purple-100 p-2 text-[#4B236E]">
                <Factory className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#4B236E]">{stats.total}</span>
              <span className="text-sm text-slate-500">แห่ง</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">ประจำปี พ.ศ. {selectedYear}</p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">ส่งครบ 2 ครั้ง</span>
              <div className="rounded-lg bg-emerald-100 p-2 text-[#009B4D]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#009B4D]">{stats.complete}</span>
              <span className="text-sm text-slate-500">แห่ง ({stats.completionRate}%)</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#009B4D] transition-all duration-500"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">ส่งแล้ว 1 ครั้ง</span>
              <div className="rounded-lg bg-orange-100 p-2 text-[#F37021]">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#F37021]">{stats.partial}</span>
              <span className="text-sm text-slate-500">แห่ง</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">อยู่ระหว่างรอส่งอีกรอบ</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">ยังไม่ส่งเลย</span>
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-700">{stats.pending}</span>
              <span className="text-sm text-slate-500">แห่ง</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">ต้องติดตามเร่งด่วน</p>
          </div>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <h2 className="mb-4 text-base font-bold text-[#4B236E]">
              เปรียบเทียบการส่งรายงาน ครั้งที่ 1 และ ครั้งที่ 2 (แห่ง)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} barSize={44}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 13 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="ส่งแล้ว" fill="#4B236E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="ยังไม่ส่ง" fill="#F37021" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-base font-bold text-[#4B236E]">
              สัดส่วนสถานะการส่งรายงานรวม
            </h2>
            <div className="h-64 w-full">
              {pieChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {pieChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  ไม่มีข้อมูลในปีที่เลือก
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Table & Controls */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อโรงงาน, รหัส หรือโซนนิคมฯ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#4B236E] focus:outline-none focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'ทั้งหมด' },
                { key: 'complete', label: 'ส่งครบ 2 ครั้ง' },
                { key: 'partial', label: 'ส่งแล้ว 1 ครั้ง' },
                { key: 'pending', label: 'ยังไม่ส่ง' },
              ].map((btn) => (
                <button
                  key={btn.key}
                  onClick={() => setStatusFilter(btn.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    statusFilter === btn.key
                      ? 'bg-[#4B236E] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#F8F7FB] text-xs font-semibold uppercase text-[#4B236E]">
                <tr>
                  <th className="px-5 py-3.5">รหัส / โรงงาน</th>
                  <th className="px-4 py-3.5">นิคมฯ / โซน</th>
                  <th className="px-4 py-3.5">วันที่ส่ง ครั้งที่ 1</th>
                  <th className="px-4 py-3.5">วันที่ส่ง ครั้งที่ 2</th>
                  <th className="px-4 py-3.5 text-center">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFactories.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      ไม่พบข้อมูลโรงงานที่ตรงกับเงื่อนไข
                    </td>
                  </tr>
                ) : (
                  filteredFactories.map((factory) => {
                    const status = getStatus(factory);
                    return (
                      <tr key={factory.id} className="transition hover:bg-purple-50/40">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-800">{factory.name}</div>
                          <div className="text-xs text-slate-500">
                            {factory.code} {factory.note ? `• ${factory.note}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{factory.zone || '-'}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-[#4B236E]" />
                            <input
                              type="date"
                              value={factory.round1Date || ''}
                              onChange={(e) =>
                                handleDateChange(factory.id, 'round1Date', e.target.value)
                              }
                              className="rounded-md border border-slate-200 px-2 py-1 text-xs focus:border-[#4B236E] focus:outline-none"
                            />
                            {factory.round1Date && (
                              <button
                                onClick={() => handleDateChange(factory.id, 'round1Date', '')}
                                title="ล้างวันที่"
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-[#F37021]" />
                            <input
                              type="date"
                              value={factory.round2Date || ''}
                              onChange={(e) =>
                                handleDateChange(factory.id, 'round2Date', e.target.value)
                              }
                              className="rounded-md border border-slate-200 px-2 py-1 text-xs focus:border-[#F37021] focus:outline-none"
                            />
                            {factory.round2Date && (
                              <button
                                onClick={() => handleDateChange(factory.id, 'round2Date', '')}
                                title="ล้างวันที่"
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          {status === 'complete' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-[#009B4D]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              ครบ 2 ครั้ง
                            </span>
                          )}
                          {status === 'partial' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-[#F37021]">
                              <Clock className="h-3.5 w-3.5" />
                              ส่งแล้ว 1 ครั้ง
                            </span>
                          )}
                          {status === 'pending' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              <AlertCircle className="h-3.5 w-3.5" />
                              ยังไม่ส่ง
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenModal(factory)}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-purple-100 hover:text-[#4B236E]"
                              title="แก้ไขข้อมูล"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFactory(factory.id, factory.name)}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-100 hover:text-red-600"
                              title="ลบข้อมูล"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-[#4B236E]">
                {editingFactory ? 'แก้ไขข้อมูลโรงงาน' : 'เพิ่มข้อมูลโรงงานใหม่'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFactory} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    รหัสโรงงาน *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#4B236E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ปี พ.ศ. *
                  </label>
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#4B236E] focus:outline-none"
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ชื่อโรงงาน *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น บริษัท ตัวอย่างอุตสาหกรรม จำกัด"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#4B236E] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  นิคมอุตสาหกรรม / โซน
                </label>
                <input
                  type="text"
                  value={formData.zone}
                  onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                  placeholder="เช่น นิคมฯ มาบตาพุด"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#4B236E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    วันที่ส่ง ครั้งที่ 1
                  </label>
                  <input
                    type="date"
                    value={formData.round1Date}
                    onChange={(e) => setFormData({ ...formData, round1Date: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#4B236E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    วันที่ส่ง ครั้งที่ 2
                  </label>
                  <input
                    type="date"
                    value={formData.round2Date}
                    onChange={(e) => setFormData({ ...formData, round2Date: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#F37021] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">หมายเหตุ</label>
                <input
                  type="text"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#4B236E] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4B236E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6B3193]"
                >
                  {editingFactory ? 'บันทึกการแก้ไข' : 'เพิ่มโรงงาน'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
