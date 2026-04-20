import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/axios';
import { formatIndianPrice } from '@/lib/formatPrice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Search, Plus, X, LayoutGrid, List, Building2, IndianRupee,
  MapPin, BedDouble, Bath, Maximize, Home
} from 'lucide-react';

const statusColors: Record<string, string> = {
  AVAILABLE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  UNDER_NEGOTIATION: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  SOLD: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  RENTED: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
};

export default function Properties() {
  const [properties, setProperties] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ total: 0, available: 0, sold: 0, rented: 0, avgPrice: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addStep, setAddStep] = useState(1);
  const navigate = useNavigate();

  // Multi-step form state
  const [form, setForm] = useState({
    title: '', description: '', price: '', type: 'RESIDENTIAL', subtype: 'APARTMENT',
    bedrooms: '', bathrooms: '', area: '', address: '', city: '', pincode: '',
    latitude: '', longitude: '', amenities: [] as string[],
  });
  const [files, setFiles] = useState<File[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, sRes] = await Promise.all([
        api.get(`/properties?search=${search}`),
        api.get('/properties/stats'),
      ]);
      setProperties(pRes.data);
      setStats(sRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [search]);

  const handleAddProperty = async (e: any) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'amenities') fd.append(k, JSON.stringify(v));
        else fd.append(k, v as string);
      });
      files.forEach((f) => fd.append('images', f));
      await api.post('/properties', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setIsAddOpen(false);
      setAddStep(1);
      setForm({ title: '', description: '', price: '', type: 'RESIDENTIAL', subtype: 'APARTMENT', bedrooms: '', bathrooms: '', area: '', address: '', city: '', pincode: '', latitude: '', longitude: '', amenities: [] });
      setFiles([]);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const amenityOptions = ['Parking', 'Swimming Pool', 'Gym', 'Garden', 'Security', 'Lift', 'Power Backup', 'Clubhouse', 'Balcony', 'CCTV'];

  const toggleAmenity = (a: string) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter(x => x !== a)
        : [...prev.amenities, a]
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">Property Portfolio</h1>
            <p className="text-slate-400 mt-1">Manage your real estate listings</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="bg-primary hover:bg-primary/90 text-slate-950 font-bold">
            <Plus className="w-4 h-4 mr-2" /> Add Property
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total', value: stats.total, icon: Building2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'Available', value: stats.available, icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
            { label: 'Sold', value: stats.sold, icon: IndianRupee, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
            { label: 'Rented', value: stats.rented, icon: MapPin, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            { label: 'Avg Price', value: formatIndianPrice(stats.avgPrice), icon: IndianRupee, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          ].map((s, i) => (
            <Card key={i} className="bg-slate-900 border-slate-800 shadow-xl">
              <CardContent className="p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{s.label}</p>
                    <p className="text-2xl font-bold mt-1">{s.value}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-500" />
            <Input placeholder="Search properties..." className="pl-9 bg-slate-900 border-slate-800 text-white" value={search} onChange={(e: any) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}><LayoutGrid className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}><List className="w-4 h-4" /></button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div></div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <Card key={p.id} className="bg-slate-900 border-slate-800 shadow-xl overflow-hidden group cursor-pointer hover:border-slate-700 transition-all" onClick={() => navigate(`/properties/${p.id}`)}>
                {/* Image */}
                <div className="relative h-48 bg-slate-800 overflow-hidden">
                  {p.images?.length > 0 ? (
                    <img src={`http://localhost:5000${p.images[0]}`} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="flex items-center justify-center h-full"><Building2 className="w-12 h-12 text-slate-600" /></div>
                  )}
                  <div className="absolute top-3 left-3"><Badge className={statusColors[p.status] || 'bg-slate-700 text-slate-300'}>{p.status.replace('_', ' ')}</Badge></div>
                  <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 rounded-lg"><span className="text-sm font-bold text-white">{formatIndianPrice(p.price)}</span></div>
                </div>
                {/* Info */}
                <CardContent className="p-5 space-y-3">
                  <div>
                    <h3 className="font-bold text-lg text-white leading-tight group-hover:text-primary transition-colors">{p.title}</h3>
                    <p className="text-slate-400 text-sm mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" />{p.address}, {p.city}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-300">
                    {p.bedrooms != null && <span className="flex items-center gap-1"><BedDouble className="w-3.5 h-3.5 text-slate-500" />{p.bedrooms} Beds</span>}
                    {p.bathrooms != null && <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5 text-slate-500" />{p.bathrooms} Baths</span>}
                    {p.area != null && <span className="flex items-center gap-1"><Maximize className="w-3.5 h-3.5 text-slate-500" />{p.area} sqft</span>}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-800 px-2 py-1 rounded">{p.type} · {p.subtype}</span>
                    {p.listedByAgent && <span className="text-xs text-slate-400">{p.listedByAgent.name}</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
            {properties.length === 0 && <div className="col-span-3 text-center py-16 text-slate-500">No properties found.</div>}
          </div>
        ) : (
          /* List View */
          <Card className="bg-slate-900 border-slate-800 shadow-2xl">
            <Table>
              <TableHeader>
                <TableRow><TableHead>Property</TableHead><TableHead>Location</TableHead><TableHead>Type</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Agent</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {properties.map((p) => (
                  <TableRow key={p.id} className="cursor-pointer" onClick={() => navigate(`/properties/${p.id}`)}>
                    <TableCell className="font-semibold">{p.title}</TableCell>
                    <TableCell className="text-slate-400">{p.city}</TableCell>
                    <TableCell><span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-800 px-2 py-1 rounded-sm">{p.type}</span></TableCell>
                    <TableCell className="font-mono">{formatIndianPrice(p.price)}</TableCell>
                    <TableCell><Badge className={statusColors[p.status] || ''}>{p.status.replace('_', ' ')}</Badge></TableCell>
                    <TableCell className="text-slate-400">{p.listedByAgent?.name || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      {/* Add Property Modal — Multi-step */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl bg-slate-900 border-slate-800 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-xl font-bold">Add New Property</h2>
                <div className="flex gap-2 mt-3">
                  {[1, 2, 3].map(s => (
                    <div key={s} className={`h-1.5 flex-1 rounded-full transition-colors ${addStep >= s ? 'bg-primary' : 'bg-slate-700'}`} />
                  ))}
                </div>
              </div>
              <Button onClick={() => { setIsAddOpen(false); setAddStep(1); }} variant="ghost" className="h-8 w-8 p-0"><X className="w-5 h-5" /></Button>
            </div>

            <form onSubmit={handleAddProperty} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                {addStep === 1 && (
                  <>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Basic Details</p>
                    <Input required placeholder="Property Title" className="bg-slate-950 border-slate-800 text-white" value={form.title} onChange={(e: any) => setForm({ ...form, title: e.target.value })} />
                    <textarea placeholder="Description" rows={3} className="w-full bg-slate-950 border border-slate-800 rounded-md p-3 text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    <div className="grid grid-cols-2 gap-4">
                      <Input required type="number" placeholder="Price (₹)" className="bg-slate-950 border-slate-800 text-white" value={form.price} onChange={(e: any) => setForm({ ...form, price: e.target.value })} />
                      <select className="bg-slate-950 border border-slate-800 rounded-md px-3 text-white text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                        <option value="RESIDENTIAL">Residential</option><option value="COMMERCIAL">Commercial</option><option value="INDUSTRIAL">Industrial</option><option value="LAND">Land</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <select className="bg-slate-950 border border-slate-800 rounded-md px-3 text-white text-sm" value={form.subtype} onChange={(e) => setForm({ ...form, subtype: e.target.value })}>
                        <option value="APARTMENT">Apartment</option><option value="VILLA">Villa</option><option value="PLOT">Plot</option><option value="OFFICE">Office</option><option value="SHOP">Shop</option><option value="HOUSE">House</option>
                      </select>
                      <Input type="number" placeholder="Beds" className="bg-slate-950 border-slate-800 text-white" value={form.bedrooms} onChange={(e: any) => setForm({ ...form, bedrooms: e.target.value })} />
                      <Input type="number" placeholder="Baths" className="bg-slate-950 border-slate-800 text-white" value={form.bathrooms} onChange={(e: any) => setForm({ ...form, bathrooms: e.target.value })} />
                    </div>
                    <Input type="number" placeholder="Area (sqft)" className="bg-slate-950 border-slate-800 text-white" value={form.area} onChange={(e: any) => setForm({ ...form, area: e.target.value })} />
                  </>
                )}
                {addStep === 2 && (
                  <>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Location</p>
                    <Input required placeholder="Full Address" className="bg-slate-950 border-slate-800 text-white" value={form.address} onChange={(e: any) => setForm({ ...form, address: e.target.value })} />
                    <div className="grid grid-cols-2 gap-4">
                      <Input required placeholder="City" className="bg-slate-950 border-slate-800 text-white" value={form.city} onChange={(e: any) => setForm({ ...form, city: e.target.value })} />
                      <Input placeholder="Pincode" className="bg-slate-950 border-slate-800 text-white" value={form.pincode} onChange={(e: any) => setForm({ ...form, pincode: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input type="number" step="any" placeholder="Latitude" className="bg-slate-950 border-slate-800 text-white" value={form.latitude} onChange={(e: any) => setForm({ ...form, latitude: e.target.value })} />
                      <Input type="number" step="any" placeholder="Longitude" className="bg-slate-950 border-slate-800 text-white" value={form.longitude} onChange={(e: any) => setForm({ ...form, longitude: e.target.value })} />
                    </div>
                    {/* Map Placeholder */}
                    <div className="w-full h-48 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center">
                      <div className="text-center">
                        <MapPin className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p className="text-slate-500 text-sm">Map preview will appear here</p>
                        <p className="text-slate-600 text-xs mt-1">Set lat/lng above to preview location</p>
                      </div>
                    </div>
                  </>
                )}
                {addStep === 3 && (
                  <>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Images & Amenities</p>
                    {/* Upload */}
                    <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center hover:border-slate-600 transition-colors">
                      <input type="file" multiple accept="image/*" className="hidden" id="prop-images" onChange={(e) => { if (e.target.files) setFiles(Array.from(e.target.files)); }} />
                      <label htmlFor="prop-images" className="cursor-pointer">
                        <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p className="text-sm text-slate-400">{files.length > 0 ? `${files.length} image(s) selected` : 'Click to upload property images'}</p>
                      </label>
                    </div>
                    {/* Amenities */}
                    <p className="text-sm font-medium text-slate-400 mt-4 mb-2">Select Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {amenityOptions.map(a => (
                        <button type="button" key={a} onClick={() => toggleAmenity(a)} className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${form.amenities.includes(a) ? 'bg-primary/20 text-primary border-primary/30' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'}`}>{a}</button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-slate-800 flex justify-between bg-slate-950/50 shrink-0">
                {addStep > 1 ? (
                  <Button type="button" variant="ghost" onClick={() => setAddStep(addStep - 1)}>← Back</Button>
                ) : <div />}
                {addStep < 3 ? (
                  <Button type="button" onClick={() => setAddStep(addStep + 1)} className="bg-primary hover:bg-primary/90 text-slate-950">Next →</Button>
                ) : (
                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white">Create Property</Button>
                )}
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
