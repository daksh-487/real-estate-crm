import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/axios';
import { formatIndianPrice } from '@/lib/formatPrice';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, ChevronLeft, ChevronRight, Building2, MapPin, BedDouble,
  Bath, Maximize, User, Link2
} from 'lucide-react';

const statusColors: Record<string, string> = {
  AVAILABLE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  UNDER_NEGOTIATION: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  SOLD: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  RENTED: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
};

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/properties?search=`);
        const found = res.data.find((p: any) => p.id === id);
        if (found) setProperty(found);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" /></div>;
  if (!property) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center"><p>Property not found.</p></div>;

  const images = property.images || [];
  const nextImg = () => setImgIdx((prev: number) => (prev + 1) % images.length);
  const prevImg = () => setImgIdx((prev: number) => (prev - 1 + images.length) % images.length);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Back */}
        <Button variant="ghost" className="text-slate-400 hover:text-white" onClick={() => navigate('/properties')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to listings
        </Button>

        {/* Image Gallery */}
        <div className="relative h-[400px] md:h-[500px] bg-slate-800 rounded-2xl overflow-hidden">
          {images.length > 0 ? (
            <>
              <img src={`http://localhost:5000${images[imgIdx]}`} alt={property.title} className="w-full h-full object-cover" />
              {images.length > 1 && (
                <>
                  <button onClick={prevImg} className="absolute left-4 top-1/2 -translate-y-1/2 bg-slate-900/80 backdrop-blur-sm p-2 rounded-full border border-slate-700 hover:bg-slate-800 transition"><ChevronLeft className="w-5 h-5" /></button>
                  <button onClick={nextImg} className="absolute right-4 top-1/2 -translate-y-1/2 bg-slate-900/80 backdrop-blur-sm p-2 rounded-full border border-slate-700 hover:bg-slate-800 transition"><ChevronRight className="w-5 h-5" /></button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {images.map((_: any, i: number) => <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/30'}`} />)}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full"><Building2 className="w-16 h-16 text-slate-600" /></div>
          )}
          <div className="absolute top-4 left-4"><Badge className={`${statusColors[property.status]} text-sm px-3`}>{property.status.replace('_', ' ')}</Badge></div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left — Details */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h1 className="text-3xl font-bold">{property.title}</h1>
              <p className="text-slate-400 mt-2 flex items-center gap-1.5"><MapPin className="w-4 h-4" />{property.address}, {property.city} {property.pincode}</p>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Price', value: formatIndianPrice(property.price), icon: '₹' },
                { label: 'Area', value: property.area ? `${property.area} sqft` : '—', iconEl: Maximize },
                { label: 'Bedrooms', value: property.bedrooms ?? '—', iconEl: BedDouble },
                { label: 'Bathrooms', value: property.bathrooms ?? '—', iconEl: Bath },
              ].map((s, i) => (
                <Card key={i} className="bg-slate-900 border-slate-800">
                  <CardContent className="p-4 text-center">
                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{s.label}</p>
                    <p className="text-xl font-bold">{s.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Description</h3>
              <p className="text-slate-300 leading-relaxed">{property.description || 'No description provided for this listing.'}</p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a: string) => (
                    <span key={a} className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-full">{a}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Map Placeholder */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Location</h3>
              <div className="w-full h-64 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center">
                {property.latitude && property.longitude ? (
                  <div className="text-center">
                    <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">Lat: {property.latitude}, Lng: {property.longitude}</p>
                    <p className="text-slate-600 text-xs mt-1">Google Maps integration available with API key</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <MapPin className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-500 text-sm">No coordinates set</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Agent Card */}
            <Card className="bg-slate-900 border-slate-800 shadow-xl">
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">Listed By</h3>
                {property.listedByAgent ? (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                      <User className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-semibold">{property.listedByAgent.name}</p>
                      <p className="text-slate-400 text-sm">{property.listedByAgent.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500">No agent assigned</p>
                )}
              </CardContent>
            </Card>

            {/* Property Info */}
            <Card className="bg-slate-900 border-slate-800 shadow-xl">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Property Info</h3>
                {[
                  { label: 'Type', value: property.type },
                  { label: 'Subtype', value: property.subtype },
                  { label: 'Status', value: property.status.replace('_', ' ') },
                  { label: 'City', value: property.city },
                  { label: 'Pincode', value: property.pincode || '—' },
                ].map((r, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-slate-500">{r.label}</span>
                    <span className="font-medium">{r.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Actions */}
            <Button className="w-full h-12 font-bold bg-primary"><Link2 className="w-4 h-4 mr-2" /> Link to Deal</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
