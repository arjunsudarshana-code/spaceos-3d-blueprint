import React, { useState, useEffect } from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import DesignCanvas from './components/DesignCanvas';
import { Plus, RefreshCw, AlertTriangle, ShieldAlert, Layers, DollarSign, Clock, LayoutGrid, Activity, Video, Download, CheckCircle, Eye, Lock, Unlock, Leaf, Move, Cpu, Sliders } from 'lucide-react';

// =========================================================
// ✨ NEW SMART COMPONENT: HIGH-PERFORMANCE NUMBER TICKER ANIMATION
// =========================================================
function AnimatedNumber({ value, duration = 400, format = false }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    let startTimestamp = null;
    const startValue = displayValue;
    const endValue = value;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Smooth easeOutQuad function for the numbers deceleration
      const easeProgress = progress * (2 - progress);
      const current = Math.floor(easeProgress * (endValue - startValue) + startValue);
      
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [value]);

  return <span>{format ? displayValue.toLocaleString() : displayValue}</span>;
}

function DashboardContent() {
  const { 
    rooms, isClashDetected, setIsClashDetected, projectData, addDynamicRoom, 
    cameraView, setCameraView, layers, toggleLayer,
    leftSidebarOpen, setLeftSidebarOpen, rightSidebarOpen, setRightSidebarOpen,
    sidebarLocked, setSidebarLocked,
    currentFloor, setCurrentFloor,
    selectedRoomId, setSelectedRoomId,
    updateRoomPosition,
    layoutMode, setLayoutMode,         
    triggerAiAutoLayout,       
    resetAll 
  } = useProject();

  const totalRoomsAdded = rooms.length;
  const currentFloorRooms = rooms.filter(r => r.floor === currentFloor);
  const selectedRoom = rooms.find(r => r.id === selectedRoomId);

  // Accordion State
  const [expandedZones, setExpandedZones] = useState({ "Core": true });
  const toggleZoneAccordion = (zone) => setExpandedZones(prev => ({ ...prev, [zone]: !prev[zone] }));

  // Sustainability Maths
  const baseEnergy = 35; 
  const energyLoad = baseEnergy + rooms.filter(r => r.floor === currentFloor).reduce((acc, r) => acc + (r.type === 'conference' ? 12 : r.type === 'executive' ? 8 : 18), 0);
  const daylightEff = Math.max(55, 96 - rooms.filter(r => r.floor === currentFloor).length * 8);
  const greenScore = Math.min(100, 78 + (rooms.filter(r => r.type === 'executive').length * 5) - (isClashDetected ? 12 : 0));

  // Accordion Master Grouping Logic
  const groupedBoq = projectData.boq.reduce((acc, item) => {
    const baseCategory = item.zone.includes(" (") ? item.zone.split(" (")[0] : item.zone;
    if (!acc[baseCategory]) acc[baseCategory] = [];
    acc[baseCategory].push(item);
    return acc;
  }, {});

  const handleCanvasFocus = () => {
    if (!sidebarLocked) {
      setLeftSidebarOpen(false);
      setRightSidebarOpen(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#060911] text-slate-200 overflow-hidden flex flex-col font-sans antialiased selection:bg-cyan-500/30 relative">
      
      {/* TOP HEADER BAR */}
      <header className="h-16 border-b border-slate-800/40 bg-[#0A0E1A]/90 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-30 relative">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span></div>
          <h1 className="text-md font-bold tracking-wider text-white uppercase font-mono">SpaceOS <span className="text-[10px] text-cyan-400 font-mono bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20 ml-2">v1.0 Pro Blueprint</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setSidebarLocked(!sidebarLocked)} className={`p-2 rounded-lg border transition-all ${sidebarLocked ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.15)]' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`} title={sidebarLocked ? "Unlock Sidebar Auto-Hide" : "Lock Sidebar Workspace Mode"}>{sidebarLocked ? <Lock size={14} /> : <Unlock size={14} />}</button>
          <div className="text-xs text-slate-400 font-mono bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800/60">Region: <span className="text-amber-400 font-semibold">MENA (Dubai HQ)</span></div>
        </div>
      </header>

      {/* MAIN WORKSPACE WRAPPER */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* ABSOLUTE 3D ENGINE VIEWPORT */}
        <div className="absolute inset-0 z-0" onMouseEnter={handleCanvasFocus} onClick={() => setSelectedRoomId(null)}>
          <DesignCanvas />
        </div>

        {/* FLOATING MULTI-FLOOR ELEVATOR STACK */}
        <div className={`absolute top-20 z-20 flex flex-col gap-1.5 bg-[#0A0F1D]/80 backdrop-blur-xl border border-slate-800/80 p-1.5 rounded-xl shadow-2xl transition-all duration-500 ${leftSidebarOpen ? 'left-[340px]' : 'left-20'}`}>
          <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest text-center block mb-1">Floor</span>
          {[3, 2, 1].map(f => (
            <button key={f} onClick={() => { setCurrentFloor(f); setSelectedRoomId(null); }} className={`w-8 h-8 rounded-lg font-mono text-xs border transition-all flex items-center justify-center ${currentFloor === f ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)] border-cyan-400' : 'border-slate-800/60 text-slate-400 hover:text-white bg-slate-950/40'}`}>0{f}</button>
          ))}
        </div>

        {/* FLOATING TOP CONTROLS BAR */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex gap-3 pointer-events-auto">
          
          {/* BIM LAYER VISIBILITY MATRIX */}
          <div className="flex gap-1.5 bg-[#0A0F1D]/80 backdrop-blur-xl border border-slate-800/80 p-1 rounded-xl shadow-2xl items-center px-2">
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 border-r border-slate-800 pr-2 mr-0.5"><Eye size={10}/> Layers:</span>
            <button onClick={() => toggleLayer('architecture')} className={`px-2 py-0.5 rounded text-[9px] font-mono border transition-all ${layers.architecture ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_12px_rgba(6,182,212,0.15)]' : 'border-transparent text-slate-500'}`}>Architecture</button>
            <button onClick={() => toggleLayer('structural')} className={`px-2 py-0.5 rounded text-[9px] font-mono border transition-all ${layers.structural ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.15)]' : 'border-transparent text-slate-500'}`}>Structural</button>
            <button onClick={() => toggleLayer('mep')} className={`px-2 py-0.5 rounded text-[9px] font-mono border transition-all ${layers.mep ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 font-bold shadow-[0_0_12px_rgba(168,85,247,0.15)]' : 'border-transparent text-slate-500'}`}>MEP</button>
          </div>

          {/* CAMERA CONTROLS MATRIX */}
          <div className="flex gap-1 bg-[#0A0F1D]/80 backdrop-blur-xl border border-slate-800/80 p-1 rounded-xl shadow-2xl">
            <button onClick={() => setCameraView('orbit')} className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all flex items-center gap-1 ${cameraView === 'orbit' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}><Video size={10} /> 3D Orbit</button>
            <button onClick={() => setCameraView('topDown')} className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all flex items-center gap-1 ${cameraView === 'topDown' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}><Layers size={10} /> Top HVAC</button>
            <button onClick={() => setCameraView('isometric')} className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all flex items-center gap-1 ${cameraView === 'isometric' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}><LayoutGrid size={10} /> Isometric</button>
          </div>
        </div>

        {/* CLASH WARNING BANNER */}
        {isClashDetected && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-[500px] bg-amber-950/85 backdrop-blur-xl border border-amber-600/40 p-3.5 rounded-xl flex items-start gap-3 text-amber-200 shadow-2xl border-l-4 border-l-amber-500">
            <ShieldAlert className="shrink-0 text-amber-400 mt-0.5" size={18} />
            <div>
              <h4 className="text-xs font-bold font-mono uppercase tracking-wide text-amber-300">BIM Critical Warning: Intersection Logged</h4>
              <p className="text-[11px] text-amber-200/80 mt-0.5 leading-relaxed">Spatial automated HVAC Duct path is intersecting with static structural concrete cross-beams in Zone A.</p>
            </div>
          </div>
        )}

        {/* WAM PAS SIDEBAR (Design Studio) */}
        <div 
          onMouseEnter={() => setLeftSidebarOpen(true)}
          className={`h-full border-r border-slate-800/40 bg-[#080C16]/60 backdrop-blur-2xl p-5 flex flex-col gap-4 z-10 transition-all duration-500 ease-out shadow-[10px_0_30px_rgba(0,0,0,0.5)] ${
            leftSidebarOpen ? 'w-80 translate-x-0 opacity-100' : 'w-80 -translate-x-[260px] bg-transparent border-transparent opacity-30'
          }`}
        >
          <div className={leftSidebarOpen ? "opacity-100 transition-opacity duration-300" : "opacity-0 pointer-events-none"}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 font-mono">Design Studio</h3>
            <p className="text-[11px] text-slate-500">Floor 0{currentFloor} Generative Layout Architecture</p>
          </div>

          {/* AUTO AI ROUTING VS MANUAL OVERRIDE TOGGLE */}
          <div className={`p-1 bg-slate-950/80 rounded-xl border border-slate-800/60 flex transition-all ${leftSidebarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
            <button onClick={() => { setLayoutMode('auto'); triggerAiAutoLayout(); }} className={`flex-1 py-1.5 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all ${layoutMode === 'auto' ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10' : 'text-slate-500 hover:text-slate-300'}`}><Cpu size={12}/> Auto AI Routing</button>
            <button onClick={() => setLayoutMode('manual')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all ${layoutMode === 'manual' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10' : 'text-slate-500 hover:text-slate-300'}`}><Sliders size={12}/> Manual Override</button>
          </div>
          
          {/* ROOM INJECTOR */}
          <div className={`border border-slate-800/60 bg-slate-950/40 rounded-xl p-4 flex flex-col gap-3 shadow-2xl transition-all ${leftSidebarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block border-b border-slate-800/40 pb-1.5">🚀 Generative Room Injector</span>
            <button onClick={() => addDynamicRoom('conference')} disabled={currentFloorRooms.length >= 4} className="w-full py-2.5 px-4 rounded-lg font-medium text-xs flex items-center justify-between transition-all bg-cyan-950/10 hover:bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 disabled:opacity-20"><div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>Conference Room</div><Plus size={14} /></button>
            <button onClick={() => addDynamicRoom('executive')} disabled={currentFloorRooms.length >= 4} className="w-full py-2.5 px-4 rounded-lg font-medium text-xs flex items-center justify-between transition-all bg-amber-950/10 hover:bg-amber-500/10 text-amber-400 border border-amber-500/20 disabled:opacity-20"><div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>Executive Suite</div><Plus size={14} /></button>
            <button onClick={() => addDynamicRoom('workstation')} disabled={currentFloorRooms.length >= 4} className="w-full py-2.5 px-4 rounded-lg font-medium text-xs flex items-center justify-between transition-all bg-purple-950/10 hover:bg-purple-500/10 text-purple-400 border border-purple-500/20 disabled:opacity-20"><div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>Workstation Grid</div><Plus size={14} /></button>
          </div>

          {/* DYNAMIC SPATIAL MANIPULATOR */}
          {leftSidebarOpen && (
            layoutMode === 'manual' ? (
              selectedRoom ? (
                <div className="border border-amber-500/30 bg-amber-950/10 rounded-xl p-3.5 shadow-xl animate-fade-in flex flex-col gap-2">
                  <span className="text-[10px] font-mono text-amber-400 font-bold tracking-wider flex items-center gap-1.5"><Move size={12}/> Spatial Override Unlocked</span>
                  <div className="text-[10px] text-slate-300 font-mono truncate">{selectedRoom.name.split(" (")[0]}</div>
                  <div className="mt-1">
                    <div className="flex justify-between text-[9px] font-mono text-slate-500 mb-1"><span>X-Coordinate Shift</span><span className="text-amber-400 font-bold">{selectedRoom.position[0].toFixed(2)}m</span></div>
                    <input type="range" min="-5" max="5" step="0.05" value={selectedRoom.position[0]} onChange={(e) => updateRoomPosition(selectedRoom.id, parseFloat(e.target.value))} className="w-full accent-amber-500 bg-slate-800 h-1 rounded-lg outline-none cursor-pointer" />
                  </div>
                </div>
              ) : (
                <div className="border border-slate-800/40 bg-slate-950/20 rounded-xl p-3 text-center text-[10px] font-mono text-slate-500 italic">Select a 3D room to unlock manual horizontal vector coordinates override slide control.</div>
              )
            ) : (
              <div className="border border-cyan-500/20 bg-cyan-950/5 rounded-xl p-3 flex items-center gap-2.5 shadow-md">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0"></div>
                <div className="font-mono text-[10px]">
                  <span className="text-cyan-400 font-bold block uppercase tracking-wide">AI Autonomous Flow Engaged</span>
                  <p className="text-[8px] text-slate-500 font-sans mt-0.5 leading-relaxed">System architecture locks down room configurations to absolute mathematically optimized vector coordinates grid matrices automatically.</p>
                </div>
              </div>
            )
          )}

          {/* MODULE 3: NEXUS AI RADAR CARD */}
          <div className={`border border-slate-800/60 bg-slate-950/40 rounded-xl p-4 flex flex-col gap-2.5 shadow-2xl transition-all ${leftSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block border-b border-slate-800/40 pb-1.5 flex items-center gap-1.5"><Activity size={12} className="text-purple-400"/> Module 3: Nexus AI Radar</span>
            {isClashDetected ? (
              <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 animate-pulse"><div className="text-[10px] font-bold uppercase tracking-wide font-mono text-rose-400">⚠️ CRITICAL ANOMALY IDENTIFIED</div><p className="text-[10px] mt-1 font-sans leading-relaxed">Predictive Analysis: <span className="font-bold text-white">84% probability</span> of drywall delays due to local beam clash in Zone A.</p></div>
            ) : totalRoomsAdded > 0 ? (
              <div className="p-3 rounded-lg bg-emerald-950/10 border border-emerald-500/20 text-emerald-400"><div className="text-[10px] font-bold uppercase tracking-wide font-mono">✓ SYSTEMS OPTIMIZED</div><p className="text-[10px] mt-1 font-sans text-slate-400">MEP generative routing complies with regional regulations. Flow matrix efficient.</p></div>
            ) : (
              <div className="text-[11px] font-mono text-slate-600 italic text-center py-2">Awaiting grid layout data...</div>
            )}
          </div>

          {/* ESTIDAMA REAL-TIME SUSTAINABILITY METRICS */}
          <div className={`border border-slate-800/80 bg-slate-950/40 rounded-xl p-4 flex flex-col gap-3 shadow-2xl mt-auto ${leftSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block border-b border-slate-800/40 pb-1.5 flex items-center gap-1.5"><Leaf size={12}/> Estidama Green Analytics</span>
            <div className="flex flex-col gap-2.5 font-mono text-[10px]">
              <div>
                <div className="flex justify-between text-[9px] text-slate-400 mb-1"><span>HVAC Grid Thermal Load:</span><span className="text-amber-400 font-bold">{energyLoad} kW</span></div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800"><div className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-500" style={{ width: `${Math.min(100, (energyLoad / 120) * 100)}%` }}></div></div>
              </div>
              <div>
                <div className="flex justify-between text-[9px] text-slate-400 mb-1"><span>Daylight Penetration Score:</span><span className="text-cyan-400 font-bold">{daylightEff}%</span></div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800"><div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full transition-all duration-500" style={{ width: `${daylightEff}%` }}></div></div>
              </div>
              <div>
                <div className="flex justify-between text-[9px] text-slate-400 mb-1"><span>Dubai Green Building Rating:</span><span className="text-emerald-400 font-bold">{greenScore}/100</span></div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800"><div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-500" style={{ width: `${greenScore}%` }}></div></div>
              </div>
            </div>
          </div>

          {/* INTERACTIVE PLATFORM TRIGGERS */}
          {totalRoomsAdded > 0 && (
            <div className={`border border-slate-800/60 bg-slate-950/40 rounded-xl p-3 flex flex-col gap-2 shadow-2xl ${leftSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <button onClick={() => setIsClashDetected(!isClashDetected)} className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${isClashDetected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800/60 text-slate-300 border border-slate-700/50'}`}><AlertTriangle size={14} />{isClashDetected ? "Clear Structural Clash" : "Run AI Clash Detection"}</button>
              <button onClick={resetAll} className="w-full py-1.5 px-3 rounded-lg font-medium text-xs bg-rose-950/20 text-rose-400 border border-rose-900/40 flex items-center justify-center gap-2 transition-all"><RefreshCw size={11} />Reset SpaceOS Platform</button>
            </div>
          )}
        </div>

        {/* DAKUNU PAS SIDEBAR (Orbit ERP) */}
        <div 
          onMouseEnter={() => setRightSidebarOpen(true)}
          className={`h-full border-l border-slate-800/40 bg-[#080C16]/60 backdrop-blur-2xl p-5 flex flex-col gap-4 z-10 ml-auto transition-all duration-500 ease-out shadow-[10px_0_30px_rgba(0,0,0,0.5)] ${
            rightSidebarOpen ? 'w-85 translate-x-0 opacity-100' : 'w-85 translate-x-[280px] bg-transparent border-transparent opacity-30'
          }`}
        >
          <div className={rightSidebarOpen ? "opacity-100 transition-opacity duration-300" : "opacity-0 pointer-events-none"}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 font-mono">Orbit ERP</h3>
            <p className="text-[11px] text-slate-500">Procurement Matrix & Financials</p>
          </div>

          {/* ✨ FINANCE CARDS WITH LIVE NUMBER ANIMATIONS */}
          <div className={`grid grid-cols-2 gap-3 transition-all ${rightSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3.5 shadow-xl relative overflow-hidden">
              <span className="text-[9px] uppercase font-mono text-slate-500 tracking-wider block mb-0.5">Total Est. Budget</span>
              <span className={`text-md font-bold font-mono tracking-tight transition-all ${totalRoomsAdded > 0 ? 'text-cyan-400 shadow-glow' : 'text-white'}`}>
                $<AnimatedNumber value={projectData.baseBudget} format={true} />
              </span>
            </div>
            <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3.5 shadow-xl relative overflow-hidden">
              <span className="text-[9px] uppercase font-mono text-slate-500 tracking-wider block mb-0.5">Project Duration</span>
              <span className="text-md font-bold font-mono tracking-tight text-white">
                <AnimatedNumber value={projectData.durationDays} /> Days
              </span>
            </div>
          </div>

          {/* BOQ LIST CONTAINER */}
          <div className={`flex-1 flex flex-col gap-2 min-h-0 transition-all ${rightSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5"><LayoutGrid size={11} className="text-slate-500"/> Live Bill of Quantities (BOQ)</span>
            
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2 shadow-inner custom-scrollbar">
              {Object.keys(groupedBoq).map((categoryName) => (
                <div key={categoryName} className="border border-slate-800/50 rounded-xl bg-slate-950/20 overflow-hidden shadow-md">
                  <button onClick={() => toggleZoneAccordion(categoryName)} className="w-full px-3 py-2 bg-slate-900/40 hover:bg-slate-900/80 transition-all flex items-center justify-between border-b border-slate-800/40 font-mono text-[9px] font-bold text-slate-400 tracking-wide">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: categoryName === 'Core' ? '#475569' : rooms.find(r => r.name.startsWith(categoryName))?.color || '#22d3ee' }}></span>
                      {categoryName} Matrix
                    </span>
                    <span className="text-[8px] bg-slate-800/60 px-1.5 py-0.5 rounded text-slate-500">{expandedZones[categoryName] ? "COLLAPSE" : `VIEW (${groupedBoq[categoryName].length})`}</span>
                  </button>

                  {expandedZones[categoryName] && (
                    <div className="p-2 flex flex-col gap-1.5 bg-[#080C14]/30 animate-slide-down">
                      {groupedBoq[categoryName].map((item) => {
                        const associatedRoom = rooms.find(r => r.name === item.zone);
                        const isItemFromSelectedRoom = associatedRoom && associatedRoom.id === selectedRoomId;

                        return (
                          <div key={item.id} className={`p-2 rounded-lg text-xs font-mono flex justify-between items-center transition-all border ${isItemFromSelectedRoom ? 'border-cyan-400 bg-cyan-950/20 text-cyan-300' : item.zone !== "Core" ? 'bg-cyan-950/5 border-cyan-800/20 text-cyan-300' : 'bg-slate-900/20 border-slate-800/40 text-slate-400'}`}>
                            <div className="max-w-[70%]">
                              <div className="font-semibold text-[10px] tracking-wide text-slate-200 truncate">{item.item}</div>
                              <div className="text-[8px] text-slate-500 font-sans">
                                Qty: {item.qty} {item.zone !== "Core" && `• ${item.zone.includes("Zone ") ? "Zone " + item.zone.split("Zone ")[1].replace(")", "") : ""}`}
                              </div>
                            </div>
                            <div className="font-bold text-[10px] text-slate-300">${item.cost.toLocaleString()}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* COMPLIANCE FOOTER HUB */}
          <div className={`border-t border-slate-800/60 pt-3 flex flex-col gap-2.5 transition-all ${rightSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className="flex items-center justify-between bg-emerald-950/10 border border-emerald-500/20 px-3 py-2 rounded-xl text-[10px] text-emerald-400 font-mono"><span className="flex items-center gap-1.5"><CheckCircle size={12} /> MENA Smart Code Check</span><span className="font-bold text-white bg-emerald-500/20 px-1.5 py-0.5 rounded border border-emerald-500/30">PASSED (Dubai)</span></div>
            <button 
              onClick={() => {
                let csvContent = "data:text/csv;charset=utf-8,Item Description,Quantity,Estimated Cost (USD),Zone/Location\n";
                projectData.boq.forEach(item => { csvContent += `${item.item.replace(/,/g, "")},${item.qty},${item.cost},${item.zone.replace(/,/g, "")}\n`; });
                const link = document.createElement("a"); link.setAttribute("href", encodeURI(csvContent)); link.setAttribute("download", `SpaceOS_Official_BOQ_MENA_Report.csv`); document.body.appendChild(link); link.click(); document.body.removeChild(link);
              }} 
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-lg shadow-cyan-950/20 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Download size={14} /> Export Official BOQ Report
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <ProjectProvider>
      <DashboardContent />
    </ProjectProvider>
  );
}