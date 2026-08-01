import React, { createContext, useContext, useState } from 'react';

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const [rooms, setRooms] = useState([]);
  const [isClashDetected, setIsClashDetected] = useState(false);
  const [cameraView, setCameraView] = useState('orbit');
  
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const [sidebarLocked, setSidebarLocked] = useState(false);

  const [currentFloor, setCurrentFloor] = useState(1);
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  // NEW LAYOUT MODE STATE: 'auto' | 'manual' (Default එක Auto AI Routing)
  const [layoutMode, setLayoutMode] = useState('auto');

  const [layers, setLayers] = useState({ architecture: true, structural: true, mep: true });
  
  const [projectData, setProjectData] = useState({
    baseBudget: 45000,
    durationDays: 14,
    boq: [
      { id: 'b1', item: "Main Chilled Water Pipeline", qty: 1, cost: 12000, zone: "Core" },
      { id: 'b2', item: "Primary VAV Boxes", qty: 2, cost: 4500, zone: "Core" },
      { id: 'b3', item: "Main Fire Command Panel", qty: 1, cost: 3200, zone: "Core" },
    ]
  });

  const roomTemplates = {
    conference: {
      name: "Conference Room",
      cost: 14500,
      color: "#06b6d4",
      items: [
        { item: "Heavy Duty Linear Slot Diffusers", qty: 2, cost: 1800 },
        { item: "Acoustic Wall Paneling (Fitout)", qty: 12, cost: 6500 },
        { item: "Smart Thermostat Pro", qty: 1, cost: 450 },
        { item: "Dual-Action Fire Sprinklers", qty: 2, cost: 600 }
      ]
    },
    executive: {
      name: "Executive Suite",
      cost: 18500,
      color: "#f59e0b",
      items: [
        { item: "Premium Concealed Fan Coil Unit", qty: 1, cost: 3200 },
        { item: "Solid Walnut Wall Elevations", qty: 8, cost: 9500 },
        { item: "Ambient HVAC Grid Controller", qty: 1, cost: 600 },
        { item: "Recessed Fire Suppression Node", qty: 1, cost: 400 }
      ]
    },
    workstation: {
      name: "Open Workstation Grid",
      cost: 22000,
      color: "#a855f7",
      items: [
        { item: "Exposed Spiral Duct Network", qty: 1, cost: 4500 },
        { item: "Linear LED Integrated Fitout", qty: 6, cost: 3800 },
        { item: "Zone Air Flow Dampers", qty: 4, cost: 2200 },
        { item: "High-Density Sprinkler Matrix", qty: 4, cost: 1200 }
      ]
    }
  };

  const toggleLayer = (layerName) => setLayers(prev => ({ ...prev, [layerName]: !prev[layerName] }));

  // Manual Override එකෙන් කාමරේ එහා මෙහා කිරීම
  const updateRoomPosition = (id, newX) => {
    setRooms(prev => prev.map(room => {
      if (room.id === id) {
        const deltaX = Math.abs(newX - room.position[0]);
        if (deltaX > 0.1) {
          setProjectData(p => ({ ...p, baseBudget: p.baseBudget + Math.round(deltaX * 120) }));
        }
        return { ...room, position: [newX, room.position[1], room.position[2]] };
      }
      return room;
    }));
  };

  // Auto Mode එක දැම්මම සියලුම කාමර AI මඟින් නියමිත පරිපූර්ණ ග්‍රිඩ් එකට ඔටෝ සැකසීමේ ෆන්ක්ෂන් එක
  const triggerAiAutoLayout = () => {
    setRooms(prev => prev.map((room, index) => {
      const floorRooms = prev.filter(r => r.floor === room.floor);
      const roomFloorIndex = floorRooms.findIndex(r => r.id === room.id);
      const optimizedX = -3 + (roomFloorIndex * 3.5); // AI Optimized Coordinates
      return { ...room, position: [optimizedX, room.position[1], room.position[2]] };
    }));
  };

  const addDynamicRoom = (type) => {
    const template = roomTemplates[type];
    if (!template) return;

    const floorRooms = rooms.filter(r => r.floor === currentFloor);
    const index = floorRooms.length;
    
    // මෝඩ් එක අනුව මුල් පිහිටීම තීරණය කිරීම
    const xPos = layoutMode === 'auto' ? -3 + (index * 3.5) : -4 + (Math.random() * 2);
    const zPos = index % 2 === 0 ? -1.2 : 1.2;

    const zoneName = `${template.name} (F0${currentFloor} - Zone ${String.fromCharCode(65 + index)})`;

    const newRoom = {
      id: `room-${Date.now()}`,
      type,
      name: zoneName,
      color: template.color,
      dimensions: type === 'conference' ? [4, 1.2, 3] : type === 'executive' ? [3, 1.2, 2.5] : [5, 1.2, 4],
      position: [xPos, 0.6, zPos],
      cost: template.cost,
      floor: currentFloor
    };

    setRooms(prev => [...prev, newRoom]);
    setSelectedRoomId(newRoom.id);

    setProjectData(prev => {
      const updatedBoq = [...prev.boq];
      template.items.forEach((item, i) => {
        updatedBoq.push({
          id: `boq-${Date.now()}-${i}`,
          item: item.item,
          qty: item.qty,
          cost: item.cost,
          zone: zoneName
        });
      });

      return {
        baseBudget: prev.baseBudget + template.cost,
        durationDays: prev.durationDays + 4,
        boq: updatedBoq
      };
    });
  };

  const resetAll = () => {
    setRooms([]);
    setIsClashDetected(false);
    setCameraView('orbit');
    setLeftSidebarOpen(true);
    setRightSidebarOpen(true);
    setSidebarLocked(false);
    setCurrentFloor(1);
    setSelectedRoomId(null);
    setLayoutMode('auto');
    setLayers({ architecture: true, structural: true, mep: true });
    setProjectData({
      baseBudget: 45000,
      durationDays: 14,
      boq: [
        { id: 'b1', item: "Main Chilled Water Pipeline", qty: 1, cost: 12000, zone: "Core" },
        { id: 'b2', item: "Primary VAV Boxes", qty: 2, cost: 4500, zone: "Core" },
        { id: 'b3', item: "Main Fire Command Panel", qty: 1, cost: 3200, zone: "Core" },
      ]
    });
  };

  return (
    <ProjectContext.Provider value={{ 
      rooms, isClashDetected, setIsClashDetected, projectData, addDynamicRoom,
      cameraView, setCameraView, layers, toggleLayer,
      leftSidebarOpen, setLeftSidebarOpen, rightSidebarOpen, setRightSidebarOpen,
      sidebarLocked, setSidebarLocked,
      currentFloor, setCurrentFloor,
      selectedRoomId, setSelectedRoomId,
      updateRoomPosition,
      layoutMode, setLayoutMode, // NEW
      triggerAiAutoLayout, // NEW
      resetAll 
    }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => useContext(ProjectContext);