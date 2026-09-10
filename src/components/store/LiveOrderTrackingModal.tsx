import React, { useState, useEffect } from 'react';
import {
  X,
  Truck,
  MapPin,
  Navigation,
  Phone,
  MessageSquare,
  CheckCircle2,
  Clock,
  RotateCw,
  Building2,
  ShieldCheck,
  Send,
  Sparkles,
  Gauge,
  Share2,
} from 'lucide-react';
import { Order, OrderTracking } from '../../types.ts';
import { api } from '../../api.ts';
import { RealGpsMap } from './RealGpsMap.tsx';

interface LiveOrderTrackingModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export const LiveOrderTrackingModal: React.FC<LiveOrderTrackingModalProps> = ({
  order,
  isOpen,
  onClose,
}) => {
  const [tracking, setTracking] = useState<OrderTracking | null>(order?.tracking || null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'map' | 'timeline'>('map');
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<
    { sender: 'athlete' | 'driver'; text: string; time: string }[]
  >([
    {
      sender: 'driver',
      text: 'Hello! I am courier Marcus. Your temperature-controlled FITLIFE package is loaded in my van and en route.',
      time: 'Just now',
    },
  ]);
  const [copiedLink, setCopiedLink] = useState(false);

  // Sync tracking data when order changes
  useEffect(() => {
    if (order?.tracking) {
      setTracking(order.tracking);
    }
  }, [order]);

  // Periodic simulated live GPS progression (every 8 seconds while open)
  useEffect(() => {
    if (!isOpen || !order) return;

    const interval = setInterval(async () => {
      try {
        const updated = await api.getOrderTracking(order.id);
        if (updated) {
          setTracking(updated);
        }
      } catch (err) {
        // Fallback local animation jitter
        setTracking(prev => {
          if (!prev) return prev;
          const nextLat = prev.currentCoordinates.lat + (Math.random() - 0.48) * 0.0003;
          const nextLng = prev.currentCoordinates.lng + (Math.random() - 0.48) * 0.0003;
          const nextSpeed = Math.floor(24 + Math.random() * 8);
          return {
            ...prev,
            currentCoordinates: {
              lat: Number(nextLat.toFixed(6)),
              lng: Number(nextLng.toFixed(6)),
            },
            speedMph: nextSpeed,
          };
        });
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const updated = await api.getOrderTracking(order.id);
      if (updated) {
        setTracking(updated);
      }
    } catch {
      // Fallback
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userText = chatMessage.trim();
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatHistory(prev => [...prev, { sender: 'athlete', text: userText, time: now }]);
    setChatMessage('');

    // Simulate driver reply
    setTimeout(() => {
      const replies = [
        'Understood! I will follow those instructions when I pull up.',
        'Got it! Arriving in approximately 10-15 minutes.',
        'Acknowledged! The cold-chain temperature is stable at 3.8°C.',
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      setChatHistory(prev => [
        ...prev,
        {
          sender: 'driver',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1200);
  };

  const handleCopyTrackingLink = () => {
    navigator.clipboard?.writeText(
      `https://fitlife.pro/track/${tracking?.trackingNumber || order.id}`
    );
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const progress = tracking?.stageProgressPercent || 75;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white font-display">
                  Live Courier Dispatch Tracking
                </h3>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>LIVE GPS</span>
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                Order #{order.id} • Tracking #{tracking?.trackingNumber || 'FLT-882190'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              title="Ping GPS satellite coordinates"
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-xl transition-all"
            >
              <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
            <button
              onClick={handleCopyTrackingLink}
              title="Share tracking link"
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-xl transition-all relative"
            >
              <Share2 className="w-4 h-4" />
              {copiedLink && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-emerald-500 text-black text-[10px] font-bold rounded shadow-md whitespace-nowrap">
                  Copied!
                </span>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-xl transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Real-Time ETA Status Banner */}
        <div className="bg-emerald-950/40 border-b border-emerald-900/40 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-500/20 animate-pulse" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 block">
                Estimated Delivery Window
              </span>
              <span className="text-sm font-bold text-white">
                {tracking?.estimatedDeliveryTime || 'Today, 4:25 PM'} ({tracking?.estimatedMinutesAway || 16} mins remaining)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-neutral-300">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>{tracking?.speedMph || 28} mph</span>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-300">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Cold-Chain 4.0°C</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-neutral-950 h-1.5">
          <div
            className="bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300 h-full transition-all duration-700 shadow-sm shadow-emerald-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Tab Switcher: Live Map vs Checkpoints Timeline */}
        <div className="flex border-b border-neutral-800 bg-neutral-950 text-xs font-semibold px-4 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('map')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'map'
                ? 'border-emerald-400 text-emerald-400 font-bold'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Interactive Live Map & GPS</span>
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'timeline'
                ? 'border-emerald-400 text-emerald-400 font-bold'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Fulfillment Telemetry & Checkpoints</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'map' ? (
            <div className="space-y-4">
              {/* Real Interactive GPS Map with Live Courier & Road Telemetry */}
              <RealGpsMap
                destinationCoords={
                  order.deliveryLocation?.latitude && order.deliveryLocation?.longitude
                    ? { lat: order.deliveryLocation.latitude, lng: order.deliveryLocation.longitude }
                    : { lat: 37.7845, lng: -122.4072 }
                }
                destinationLabel={order.shippingAddress || 'Athlete Destination'}
                courierCoords={
                  tracking?.currentCoordinates || { lat: 37.7792, lng: -122.4145 }
                }
                speedMph={tracking?.speedMph || 28}
                originCoords={{ lat: 37.7680, lng: -122.4280 }}
                originLabel="FITLIFE Cold-Chain Distribution Hub"
                height="340px"
              />

              {/* Courier Profile & Direct Contact Card */}
              <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-neutral-850 border border-neutral-750 flex items-center justify-center font-bold text-base text-emerald-400 font-display overflow-hidden">
                      {tracking?.driver?.photoUrl ? (
                        <img
                          src={tracking.driver.photoUrl}
                          alt="Courier Driver"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        'MV'
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-neutral-950" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-white">
                        {tracking?.driver?.name || 'Marcus Vance'}
                      </h4>
                      <span className="text-[10px] text-amber-400 font-mono font-bold bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/20">
                        ★ {tracking?.driver?.rating || 4.96} ({tracking?.driver?.deliveriesCount || 1420} deliveries)
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      {tracking?.driver?.vehicle || 'Mercedes Sprinter EV (Cold-Chain Insulated)'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${tracking?.driver?.phone || '+15553829102'}`}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-750 text-white rounded-xl text-xs font-semibold transition-all shadow-xs"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Call Courier</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsMessagingOpen(prev => !prev)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-bold transition-all shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-black" />
                    <span>{isMessagingOpen ? 'Close Chat' : 'Message Driver'}</span>
                  </button>
                </div>
              </div>

              {/* In-app simulated direct courier chat */}
              {isMessagingOpen && (
                <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-neutral-850 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Direct Courier Dispatch Comm</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono">Encrypted Channel</span>
                  </div>

                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {chatHistory.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex flex-col ${
                          msg.sender === 'athlete' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] px-3 py-2 rounded-xl text-xs ${
                            msg.sender === 'athlete'
                              ? 'bg-emerald-500 text-black font-medium'
                              : 'bg-neutral-900 text-neutral-200 border border-neutral-800'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[9px] text-neutral-500 font-mono mt-0.5 px-1">
                          {msg.time}
                        </span>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={chatMessage}
                      onChange={e => setChatMessage(e.target.value)}
                      placeholder="e.g. Leave with concierge or call front buzzer..."
                      className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl font-bold transition-all shadow-sm"
                    >
                      <Send className="w-4 h-4 fill-black" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            /* Checkpoints Timeline Tab */
            <div className="space-y-4">
              <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl space-y-4">
                <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
                  Fulfillment Log & Chain-of-Custody
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-800">
                  {tracking?.checkpoints?.map(cp => (
                    <div key={cp.id} className="relative group">
                      {/* Checkpoint bullet */}
                      <div
                        className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border flex items-center justify-center ${
                          cp.completed
                            ? 'bg-emerald-500 border-emerald-400 text-black'
                            : 'bg-neutral-900 border-neutral-700 text-neutral-500'
                        }`}
                      >
                        {cp.completed ? (
                          <CheckCircle2 className="w-3 h-3 stroke-[3]" />
                        ) : (
                          <div className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>{cp.title}</span>
                            {cp.current && (
                              <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 text-[9px] font-mono font-bold rounded">
                                In Progress
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {cp.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400">{cp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Delivery Destination Summary Card */}
          <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl flex items-start gap-3 text-xs">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <span className="font-bold text-white block">Drop-off Destination:</span>
              <p className="text-neutral-300 font-mono text-[11px] truncate">
                {order.shippingAddress}
              </p>
              {order.deliveryLocation?.instructions && (
                <p className="text-[10px] text-neutral-400 mt-1 italic">
                  Note: "{order.deliveryLocation.instructions}"
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] text-neutral-500 block font-mono">Paid via</span>
              <span className="text-[11px] font-bold text-emerald-400 uppercase font-mono">
                {order.paymentMethod || 'Card'}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950/80 flex items-center justify-between">
          <div className="text-xs text-neutral-400">
            <span>Customer Service Hotline: </span>
            <span className="text-white font-mono">+1 (800) 555-FITPRO</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl text-xs transition-colors"
          >
            Close Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
