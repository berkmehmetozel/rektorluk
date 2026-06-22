import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Zap, 
  UserCheck, 
  UserMinus, 
  AlertCircle, 
  Clock, 
  Search,
  LayoutDashboard,
  Settings,
  LogOut,
  Building,
  Activity,
  BarChart3,
  ChevronRight
} from 'lucide-react';

const FACILITIES = [
  { id: 'enez', name: 'Enez Eğitim ve Dinlenme Tesisleri', roomCount: 25, prefix: 100 },
  { id: 'uygulama', name: 'TÜ Uygulama Oteli', roomCount: 40, prefix: 200 },
  { id: 'armagan', name: 'Armağan Dönertaş Oteli', roomCount: 30, prefix: 300 },
];

const generateMockRooms = (facility) => {
  const rooms = [];
  for (let i = 1; i <= facility.roomCount; i++) {
    const roomNumber = facility.prefix + i;
    const isReserved = Math.random() > 0.4; 
    let electricity = false;
    let alarm = false;
    let powerDraw = 0;
    let usageHours = 0;

    if (isReserved) {
      electricity = Math.random() > 0.3; 
      if (electricity) {
        powerDraw = parseFloat((0.2 + Math.random() * 2.5).toFixed(2));
        usageHours = parseFloat((Math.random() * 12).toFixed(1));
      } else {
        usageHours = parseFloat((Math.random() * 4).toFixed(1)); // Dün veya sabah kullanılmış
      }
    } else {
      electricity = Math.random() > 0.95; 
      if (electricity) {
        alarm = true;
        powerDraw = parseFloat((1.5 + Math.random() * 1.0).toFixed(2));
        usageHours = parseFloat((Math.random() * 2).toFixed(1));
      }
    }

    rooms.push({
      id: `${facility.id}-${i}`,
      number: roomNumber.toString(),
      isReserved: isReserved,
      electricity: electricity,
      alarm: alarm,
      powerDraw: powerDraw,
      usageHours: usageHours,
      totalKwh: parseFloat((powerDraw * usageHours).toFixed(2)), // Basit kwh hesabı
      lastEvent: electricity ? 'Kart Takılı' : 'Kart Çıkarıldı',
    });
  }
  return rooms;
};

export default function App() {
  const [activeFacility, setActiveFacility] = useState(FACILITIES[0]);
  const [rooms, setRooms] = useState([]);
  const [filter, setFilter] = useState('all'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'reports'

  useEffect(() => {
    const newRooms = generateMockRooms(activeFacility);
    setRooms(newRooms);
    
    const newAlerts = newRooms.filter(r => r.alarm).map(r => ({
      id: r.id,
      roomNumber: r.number,
      message: `Yetkisiz enerji kullanımı tespit edildi.`,
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    }));

    setAlerts(newAlerts);
    setFilter('all'); 
  }, [activeFacility]);

  const stats = {
    total: rooms.length,
    reserved: rooms.filter(r => r.isReserved).length,
    activePower: rooms.filter(r => r.electricity).length,
    alarms: rooms.filter(r => r.alarm).length,
    totalPowerDraw: rooms.reduce((sum, r) => sum + r.powerDraw, 0).toFixed(1),
    totalKwhToday: rooms.reduce((sum, r) => sum + (r.powerDraw * r.usageHours), 0).toFixed(1)
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.number.includes(searchQuery);
    if (!matchesSearch) return false;
    
    if (filter === 'active') return room.electricity;
    if (filter === 'alarm') return room.alarm;
    if (filter === 'empty') return !room.isReserved;
    return true;
  });

  const primaryColor = "#243f90";

  const renderDashboardView = () => (
    <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <p className="text-sm font-medium text-gray-500 mb-1">Toplam Oda</p>
          <div className="flex items-end justify-between mt-auto">
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <p className="text-sm font-medium text-gray-500 mb-1">Dolu / Rezerve</p>
          <div className="flex items-end justify-between mt-auto">
            <p className="text-3xl font-bold text-gray-900">{stats.reserved}</p>
            <UserCheck className="w-5 h-5 text-gray-400 mb-1" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <p className="text-sm font-medium text-gray-500 mb-1">Aktif Enerji</p>
          <div className="flex items-end justify-between mt-auto">
            <p className="text-3xl font-bold" style={{ color: primaryColor }}>{stats.activePower}</p>
            <Zap className="w-5 h-5 mb-1" style={{ color: primaryColor }} />
          </div>
        </div>

        <div className={`rounded-2xl p-6 border shadow-sm flex flex-col transition-colors ${stats.alarms > 0 ? 'bg-[#fff5f5] border-[#fc8181]' : 'bg-white border-gray-100'}`}>
          <p className={`text-sm font-medium mb-1 ${stats.alarms > 0 ? 'text-[#c53030]' : 'text-gray-500'}`}>Kaçak Kullanım</p>
          <div className="flex items-end justify-between mt-auto">
            <p className={`text-3xl font-bold ${stats.alarms > 0 ? 'text-[#c53030]' : 'text-gray-900'}`}>{stats.alarms}</p>
            <AlertCircle className={`w-5 h-5 mb-1 ${stats.alarms > 0 ? 'text-[#f56565]' : 'text-gray-300'}`} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFilter('all')} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${filter === 'all' ? 'text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`} style={filter === 'all' ? { backgroundColor: primaryColor } : {}}>
          Tümü ({stats.total})
        </button>
        <button onClick={() => setFilter('active')} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${filter === 'active' ? 'text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`} style={filter === 'active' ? { backgroundColor: primaryColor } : {}}>
          Elektrik Açık ({stats.activePower})
        </button>
        <button onClick={() => setFilter('alarm')} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${filter === 'alarm' ? 'bg-[#c53030] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-[#fff5f5] hover:text-[#c53030]'}`}>
          Alarmlar ({stats.alarms})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 pb-10">
        {filteredRooms.map(room => (
          <div key={room.id} className={`bg-white rounded-2xl p-5 border transition-all ${room.alarm ? 'border-[#fc8181] shadow-[0_0_15px_rgba(252,129,129,0.3)]' : 'border-gray-100 hover:border-gray-300 hover:shadow-md'}`}>
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${room.alarm ? 'bg-[#e53e3e] animate-pulse' : room.electricity ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-2xl font-bold text-gray-900">{room.number}</span>
              </div>
              <div className="text-xs font-semibold px-2.5 py-1 rounded-md bg-gray-50 text-gray-500 border border-gray-100">
                {room.isReserved ? 'Dolu' : 'Boş'}
              </div>
            </div>

            {room.alarm && (
              <div className="mb-4 bg-[#fff5f5] text-[#c53030] text-xs font-bold px-3 py-2 rounded-lg flex items-center border border-[#fed7d7]">
                <AlertCircle className="w-3.5 h-3.5 mr-1.5" /> YETKİSİZ KULLANIM
              </div>
            )}

            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wider">Anlık Yük</p>
                <div className="flex items-center text-gray-900 font-semibold">
                  <Activity className="w-4 h-4 mr-2 text-gray-400" />
                  {room.electricity ? `${room.powerDraw} kW` : '0.00 kW'}
                </div>
              </div>
              
              <div>
                <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wider">Kullanım Süresi</p>
                <div className="flex items-center text-gray-900 font-semibold text-sm">
                  <Clock className="w-4 h-4 mr-2 text-gray-400" />
                  {room.usageHours} Saat
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderReportsView = () => {
    // En çok tüketen odaları sırala
    const topConsumers = [...rooms].sort((a, b) => b.totalKwh - a.totalKwh).slice(0, 10);
    const maxKwh = Math.max(...topConsumers.map(r => r.totalKwh));

    return (
      <div className="max-w-5xl">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Günlük Tüketim Raporu</h3>
          <p className="text-gray-500">Seçili tesis için tahmini enerji tüketim metrikleri.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900">Toplam Tüketim (Bugün)</h4>
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats.totalKwhToday} <span className="text-lg text-gray-500 font-medium">kWh</span></p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-green-50 text-green-600">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900">Anlık Tesis Yükü</h4>
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats.totalPowerDraw} <span className="text-lg text-gray-500 font-medium">kW</span></p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-orange-50 text-orange-600">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900">Tahmini Maliyet (Bugün)</h4>
            </div>
            <p className="text-4xl font-bold text-gray-900">{(stats.totalKwhToday * 2.5).toFixed(0)} <span className="text-lg text-gray-500 font-medium">₺</span></p>
            <p className="text-xs text-gray-400 mt-2">* 1 kWh = 2.50 ₺ üzerinden hesaplanmıştır.</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h4 className="font-semibold text-gray-900">En Çok Enerji Tüketen Odalar</h4>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              {topConsumers.map((room, idx) => (
                <div key={room.id} className="flex items-center gap-4">
                  <div className="w-8 text-center font-bold text-gray-400">#{idx + 1}</div>
                  <div className="w-16 font-bold text-gray-900">{room.number}</div>
                  <div className="flex-1">
                    <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000" 
                        style={{ width: `${(room.totalKwh / maxKwh) * 100}%`, backgroundColor: primaryColor }}
                      ></div>
                    </div>
                  </div>
                  <div className="w-24 text-right font-medium text-gray-900">{room.totalKwh} kWh</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex text-gray-800" style={{ fontFamily: "'Manrope', sans-serif" }}>
      <style>
        {`@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');`}
      </style>
      
      {/* Sidebar */}
      <div className="w-[280px] text-white flex flex-col shadow-xl z-20" style={{ backgroundColor: primaryColor }}>
        <div className="p-8 pb-4">
          <h1 className="text-xl font-extrabold tracking-tight mb-1">Trakya Üni.</h1>
          <p className="text-white/60 text-xs font-medium uppercase tracking-widest">Enerji Yönetimi</p>
        </div>
        
        <div className="px-6 py-4 mt-2">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3">Tesis Seçimi</p>
          <div className="space-y-2">
            {FACILITIES.map(fac => (
              <button
                key={fac.id}
                onClick={() => setActiveFacility(fac)}
                className={`w-full flex items-center px-4 py-3 rounded-xl text-sm transition-all ${
                  activeFacility.id === fac.id 
                    ? 'bg-white text-[#243f90] font-bold shadow-md' 
                    : 'text-white/70 hover:bg-white/10'
                }`}
              >
                <Building className="w-4 h-4 mr-3" />
                <span className="truncate">{fac.name}</span>
              </button>
            ))}
          </div>
        </div>

        <nav className="flex-1 px-6 pt-4 space-y-2 mt-4 border-t border-white/10">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3">Menü</p>
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium transition-colors ${currentView === 'dashboard' ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}`}
          >
            <LayoutDashboard className="w-4 h-4 mr-3" /> Canlı İzleme
          </button>
          <button 
            onClick={() => setCurrentView('reports')}
            className={`flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium transition-colors ${currentView === 'reports' ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}`}
          >
            <BarChart3 className="w-4 h-4 mr-3" /> Tüketim Raporları
          </button>
          <button className="flex items-center w-full px-4 py-3 hover:bg-white/5 rounded-xl text-sm font-medium text-white/70 transition-colors">
            <Settings className="w-4 h-4 mr-3" /> Sistem Ayarları
          </button>
        </nav>
        
        <div className="p-6">
          <div className="flex items-center p-3 rounded-xl bg-white/5 mb-4 border border-white/10">
            <div className="w-8 h-8 bg-white text-[#243f90] rounded-full flex items-center justify-center font-bold text-sm mr-3">AD</div>
            <div className="overflow-hidden">
              <p className="font-bold text-sm text-white truncate">Admin</p>
              <p className="text-xs text-white/50 truncate">Bilgi İşlem</p>
            </div>
          </div>
          <button className="flex items-center justify-center w-full py-3 hover:bg-white/10 rounded-xl text-white/70 transition-colors text-sm font-medium">
            <LogOut className="w-4 h-4 mr-2" /> Çıkış
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Navbar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-20 flex items-center justify-between px-10 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-gray-400 font-medium">{activeFacility.name}</span>
            <ChevronRight className="w-4 h-4 text-gray-300" />
            <span className="font-bold text-gray-900">{currentView === 'dashboard' ? 'Canlı İzleme' : 'Raporlar'}</span>
          </div>
          
          <div className="flex items-center space-x-6 relative">
            {currentView === 'dashboard' && (
              <div className="relative w-72">
                <Search className="w-4 h-4 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Oda Ara..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-full bg-gray-50 border-none focus:bg-white focus:ring-2 text-sm transition-all outline-none"
                  style={{ '--tw-ring-color': primaryColor }}
                />
              </div>
            )}

            <div className="relative">
              <button 
                onClick={() => setShowAlerts(!showAlerts)}
                className={`p-2.5 rounded-full transition-colors relative ${alerts.length > 0 ? 'bg-[#fff5f5] text-[#c53030]' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
              >
                <Bell className="w-5 h-5" />
                {alerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#e53e3e] rounded-full border-2 border-white"></span>
                )}
              </button>
              
              {showAlerts && (
                <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50">
                  <div className="px-5 py-3 border-b border-gray-50 flex justify-between items-center">
                    <span className="font-bold text-gray-900">Uyarılar</span>
                    {alerts.length > 0 && <span className="bg-[#fff5f5] text-[#c53030] px-2.5 py-0.5 rounded-md text-xs font-bold">{alerts.length} Yeni</span>}
                  </div>
                  <div className="max-h-80 overflow-y-auto p-2">
                    {alerts.length === 0 ? (
                      <div className="p-4 text-sm text-gray-400 text-center">Tüm sistem normal.</div>
                    ) : (
                      alerts.map((alert, idx) => (
                        <div key={idx} className="p-3 hover:bg-gray-50 rounded-xl mb-1 flex items-start transition-colors cursor-pointer">
                          <AlertCircle className="w-5 h-5 text-[#e53e3e] mr-3 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">Oda {alert.roomNumber}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{alert.message}</p>
                            <span className="text-[10px] text-gray-400 flex items-center mt-1">
                              <Clock className="w-3 h-3 mr-1" /> {alert.time}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-10">
          {currentView === 'dashboard' ? renderDashboardView() : renderReportsView()}
        </main>
      </div>
    </div>
  );
}