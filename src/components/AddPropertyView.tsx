import { useState, FormEvent } from 'react';
import { ChevronRight, Sparkles, Building, MapPin, Check } from 'lucide-react';
import { Property, CityName, PropertyType, Agent } from '../types';

interface AddPropertyViewProps {
  agents: Agent[];
  onSubmit: (newProperty: Omit<Property, 'id' | 'interestedUsersCount'>) => void;
  onCancel: () => void;
}

export default function AddPropertyView({
  agents,
  onSubmit,
  onCancel,
}: AddPropertyViewProps) {
  // Local Form state fields
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState<CityName>('Lahore');
  const [type, setType] = useState<PropertyType>('House');
  const [priceRaw, setPriceRaw] = useState<number>(0);
  const [bedrooms, setBedrooms] = useState<number>(3);
  const [bathrooms, setBathrooms] = useState<number>(3);
  const [sqft, setSqft] = useState<number>(2400);
  const [image, setImage] = useState('');
  const [isPremium, setIsPremium] = useState(false);
  const [agentId, setAgentId] = useState(agents[0]?.id || 'agent-1');

  // Input focus label state helpers
  const [activeInput, setActiveInput] = useState<string | null>(null);

  // Quick preset beauty property images
  const presetImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=750&q=80'
  ];

  const handlePresetSelect = (url: string) => {
    setImage(url);
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim() || priceRaw <= 0 || sqft <= 0) {
      alert('Please fill out the corporate portfolio metadata.');
      return;
    }

    // Format final price string
    let priceFormatted = '';
    if (priceRaw >= 10000000) {
      // e.g. 1.25 Crore = 12.5M PKR, or Rs. X Cr
      const crVal = priceRaw / 10000000;
      priceFormatted = `₨ ${crVal.toFixed(1)} Crore`;
    } else {
      priceFormatted = `Rs. ${priceRaw.toLocaleString()}`;
    }

    // Auto-fallback image if left blank
    const fallbackImage = image || presetImages[Math.floor(Math.random() * presetImages.length)];

    onSubmit({
      title,
      priceRaw,
      priceFormatted,
      type,
      address,
      city,
      bedrooms,
      bathrooms,
      sqft,
      image: fallbackImage,
      isPremium,
      agentId,
    });
  };

  return (
    <div className="max-w-[800px] mx-auto px-6 pt-8 pb-12 text-left">
      {/* Header Info */}
      <header className="mb-8">
        <nav className="flex items-center gap-2 text-on-surface-variant font-sans text-xs mb-2">
          <span className="hover:text-primary transition-colors cursor-pointer text-body-sm font-medium">Dashboard</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary font-semibold text-body-sm">Add New Property</span>
        </nav>
        
        <h1 className="font-sans text-display-lg font-bold text-on-surface mb-2">Publish Elite Listing</h1>
        <p className="text-on-surface-variant text-body-lg">Design custom portfolio records for immediate active buyer inquiries.</p>
      </header>

      {/* Main interactive form */}
      <div className="glass-card p-8 rounded-3xl border border-outline-variant shadow-2xl relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 blur-[80px] rounded-full pointer-events-none"></div>

        <form onSubmit={handleSubmitForm} className="space-y-6">
          {/* Property Name */}
          <div className="space-y-1.5 relative">
            <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">PROPERTY TITLE</label>
            <input
              type="text"
              required
              value={title}
              onFocus={() => setActiveInput('title')}
              onBlur={() => setActiveInput(null)}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., DHA Phase 6 Smart Duplex"
              className={`w-full bg-surface-container border rounded-xl px-4 py-3.5 focus:outline-none text-on-surface font-sans text-body-lg transition-all ${
                activeInput === 'title' ? 'border-primary ring-2 ring-primary/10' : 'border-outline-variant'
              }`}
            />
          </div>

          {/* Location Address */}
          <div className="space-y-1.5 relative">
            <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">PHYSICAL ADDRESS</label>
            <input
              type="text"
              required
              value={address}
              onFocus={() => setActiveInput('address')}
              onBlur={() => setActiveInput(null)}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., Gulberg III, Lahore or Sector G-11, Islamabad"
              className={`w-full bg-surface-container border rounded-xl px-4 py-3.5 focus:outline-none text-on-surface font-sans text-body-lg transition-all ${
                activeInput === 'address' ? 'border-primary ring-2 ring-primary/10' : 'border-outline-variant'
              }`}
            />
          </div>

          {/* Group: City, Property Type, Price */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">CITY</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as CityName)}
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-md"
              >
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">PROPERTY TYPE</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PropertyType)}
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-md"
              >
                <option value="House">Luxury House</option>
                <option value="Apartment">Modern Apartment</option>
                <option value="Commercial">Commercial Space</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">PRICE (PKR RAW)</label>
              <input
                type="number"
                required
                value={priceRaw || ''}
                onFocus={() => setActiveInput('price')}
                onBlur={() => setActiveInput(null)}
                onChange={(e) => setPriceRaw(Number(e.target.value))}
                placeholder="e.g., 45000000"
                className={`w-full bg-surface-container border rounded-xl px-4 py-3.5 focus:outline-none text-on-surface font-sans text-body-lg transition-all ${
                  activeInput === 'price' ? 'border-primary ring-2 ring-primary/10' : 'border-outline-variant'
                }`}
              />
            </div>
          </div>

          {/* Metric Stats Bedroom, Bathroom, Area SqFt */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">BEDROOMS count</label>
              <input
                type="number"
                min="0"
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-md"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">BATHROOMS count</label>
              <input
                type="number"
                min="0"
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-md"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">TOTAL AREA (SQFT)</label>
              <input
                type="number"
                min="100"
                value={sqft}
                onChange={(e) => setSqft(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-md"
              />
            </div>
          </div>

          {/* Custom image URL with layout card helpers */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">COVER IMAGE URL</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Paste an image URL, or select from preset assets below..."
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-lg"
              />
            </div>

            {/* Quick preset selector */}
            <div className="space-y-2">
              <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase block">CHOOSE FROM REAL PRESET SCHEMES</span>
              <div className="grid grid-cols-4 gap-3">
                {presetImages.map((pUrl, idx) => (
                  <div
                    key={idx}
                    onClick={() => handlePresetSelect(pUrl)}
                    className={`h-16 rounded-xl overflow-hidden cursor-pointer relative border-2 ${
                      image === pUrl ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={pUrl} alt="Preset visual" className="w-full h-full object-cover" />
                    {image === pUrl && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <Check className="w-4 h-4 text-on-primary-container" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dropdown Designated Premium Broker selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-1.5">
              <label className="text-[10px] text-on-surface-variant font-bold tracking-wider uppercase block">ASSIGN SPECIFIC ADVISOR</label>
              <select
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3.5 focus:outline-none focus:border-primary text-on-surface font-sans text-body-md"
              >
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name} ({agent.license})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 pt-6 select-none bg-transparent">
              <input
                id="isPremiumCheck"
                type="checkbox"
                checked={isPremium}
                onChange={(e) => setIsPremium(e.target.checked)}
                className="w-5 h-5 accent-secondary-container border border-outline-variant rounded cursor-pointer"
              />
              <label htmlFor="isPremiumCheck" className="text-body-lg text-on-surface cursor-pointer font-semibold select-none flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-secondary" /> Feature in Premium Showcase
              </label>
            </div>
          </div>

          {/* Form Action buttons row */}
          <div className="flex justify-end gap-4 pt-4">
            <button
              onClick={onCancel}
              type="button"
              className="border border-outline-variant hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface font-bold py-3 px-8 rounded-full cursor-pointer transition-colors text-xs uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary hover:bg-primary/95 text-on-primary font-bold py-3 px-8 rounded-full cursor-pointer shadow-lg shadow-primary/10 transition-transform active:scale-95 text-xs uppercase tracking-widest"
            >
              Publish Portfolio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
