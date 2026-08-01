import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Html } from '@react-three/drei';
import { useProject } from '../context/ProjectContext';
import * as THREE from 'three';

function CameraMatrixController() {
  const { cameraView } = useProject();

  useFrame((state) => {
    const targetPos = new THREE.Vector3();
    if (cameraView === 'topDown') {
      targetPos.set(0, 15, 0.05);
    } else if (cameraView === 'isometric') {
      targetPos.set(10, 8, 10);
    } else {
      return;
    }
    state.camera.position.lerp(targetPos, 0.05);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

function AnimatedAirFlow({ roomX, roomZ, color, delayOffset, targetY }) {
  const particleRef = useRef();

  useFrame((state) => {
    if (particleRef.current) {
      const speed = 0.8;
      const t = ((state.clock.getElapsedTime() * speed + delayOffset) % 1);
      particleRef.current.position.x = roomX * t;
      particleRef.current.position.y = THREE.MathUtils.lerp(particleRef.current.position.y, targetY + 0.9, 0.08);
    }
  });

  return (
    <mesh ref={particleRef} position={[0, 1.5, roomZ]}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} transparent />
    </mesh>
  );
}

function AnimatedRoomUnit({ room, index }) {
  const { layers, currentFloor, selectedRoomId, setSelectedRoomId } = useProject();
  const groupRef = useRef();
  const hudRef = useRef();
  
  const wallMatRef = useRef();
  const topEdgeMatRef = useRef();
  const bottomEdgeMatRef = useRef();

  const [x, y, z] = room.position;
  const [w, h, d] = room.dimensions;
  const isSelected = selectedRoomId === room.id;

  const isCurrentFloor = room.floor === currentFloor;
  const targetY = isCurrentFloor ? 0 : -6; 

  const [spawnPos] = useState([x, isCurrentFloor ? 0 : -6, z]);

  useFrame((state) => {
    if (groupRef.current) {
      // 🌟 Smooth Lerp Floor Transition Animation
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05); 
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, x, 0.1);

      const currentY = groupRef.current.position.y;

      const fadeFactor = THREE.MathUtils.clamp((currentY + 4) / 4, 0, 1);

      if (wallMatRef.current) wallMatRef.current.opacity = (isSelected ? 0.28 : 0.12) * fadeFactor;
      if (topEdgeMatRef.current) topEdgeMatRef.current.opacity = 0.8 * fadeFactor;
      if (bottomEdgeMatRef.current) bottomEdgeMatRef.current.opacity = 0.8 * fadeFactor;

      groupRef.current.visible = currentY > -4.5;
    }
    
    // Floating HUD එක සජීවීකරණය කිරීම
    if (hudRef.current) {
      hudRef.current.position.y = (h / 2 + 0.4) + Math.sin(state.clock.getElapsedTime() * 2 + index) * 0.05;
    }
  });

  const cfmData = room.type === 'conference' ? '580 CFM' : room.type === 'executive' ? '320 CFM' : '750 CFM';
  const loadVal = room.type === 'conference' ? '2.5 Ton' : room.type === 'executive' ? '1.5 Ton' : '3.5 Ton';

  return (
    <group ref={groupRef} position={spawnPos}>
      
      {/* A. ARCHITECTURE LAYER: GLASS WALLS */}
      {layers.architecture && (
        <group>
          <mesh position={[0, 0.6, 0]} onClick={(e) => { e.stopPropagation(); if(isCurrentFloor) setSelectedRoomId(room.id); }}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial 
              ref={wallMatRef}
              color={room.color} 
              transparent 
              opacity={isSelected ? 0.28 : 0.12} 
              roughness={0.02} 
              metalness={0.7} 
              clearcoat={1.0} 
            />
          </mesh>
          
          <mesh position={[0, h, 0]}>
            <boxGeometry args={[w + 0.02, 0.03, d + 0.02]} />
            <meshStandardMaterial ref={topEdgeMatRef} color={isSelected ? "#22d3ee" : "#94A3B8"} metalness={0.8} transparent />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[w + 0.02, 0.03, d + 0.02]} />
            <meshStandardMaterial ref={bottomEdgeMatRef} color="#94A3B8" metalness={0.8} transparent />
          </mesh>

          {isSelected && isCurrentFloor && (
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[w/2, w/2 + 0.08, 4]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.8} side={THREE.DoubleSide} />
            </mesh>
          )}

          {room.type === 'conference' && (
            <group position={[0, 0.2, 0]}>
              <mesh><boxGeometry args={[2.0, 0.4, 0.8]} /><meshStandardMaterial color="#334155" roughness={0.2} /></mesh>
            </group>
          )}
          {room.type === 'executive' && (
            <group position={[0, 0.25, 0]}>
              <mesh position={[0, 0, -0.4]}><boxGeometry args={[1.2, 0.5, 0.4]} /><meshStandardMaterial color="#1e293b" /></mesh>
            </group>
          )}
          {room.type === 'workstation' && (
            <group position={[0, 0.3, 0]}>
              <mesh><boxGeometry args={[2.5, 0.6, 0.04]} /><meshStandardMaterial color="#334155" transparent opacity={0.7} /></mesh>
            </group>
          )}

          {/* ✨ Smooth Cinematic Fade & Scale HUD Panel */}
          <mesh ref={hudRef} position={[0, 0, 0]}>
            <Html center distanceFactor={6.5}>
              <div 
                onClick={(e) => { e.stopPropagation(); setSelectedRoomId(room.id); }}
                className={`bg-[#0F172A]/95 border backdrop-blur-md px-3 py-2 rounded-xl shadow-2xl cursor-pointer select-none font-mono text-[9px] w-40 flex flex-col gap-1 border-t-2 transition-all duration-500 ease-in-out ${isSelected ? 'border-cyan-400 scale-105 ring-2 ring-cyan-500/20' : 'border-slate-700/60'} ${!isCurrentFloor ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'}`} 
                style={{ borderTopColor: room.color }}
              >
                <div className="flex items-center justify-between font-bold border-b border-slate-800 pb-1 mb-0.5">
                  <span className="text-white uppercase tracking-wider truncate">{room.name.split(" (")[0]}</span>
                  <span className={`text-[7px] px-1.5 py-0.5 rounded border font-bold ${isSelected ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' : 'bg-slate-800 text-slate-400 border-transparent'}`}>FLOOR 0{room.floor}</span>
                </div>
                <div className="text-slate-400 flex justify-between"><span>Air Flow:</span> <span className="text-cyan-400 font-bold">{cfmData}</span></div>
                <div className="text-slate-400 flex justify-between"><span>Thermal Load:</span> <span className="text-slate-200 font-medium">{loadVal}</span></div>
              </div>
            </Html>
          </mesh>
        </group>
      )}

      {/* B. MEP LAYER: MECHANICAL DUCTS PIPES */}
      {layers.mep && (
        <group>
          <AnimatedAirFlow roomX={w/2} roomZ={0} color={room.color} delayOffset={0.0} targetY={0.6} />
          <AnimatedAirFlow roomX={w/2} roomZ={0} color={room.color} delayOffset={0.5} targetY={0.6} />

          <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.032, 0.032, 0.3, 12]} /><meshStandardMaterial color={room.color} metalness={0.8} emissive={room.color} emissiveIntensity={1.2} transparent /></mesh>
          <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.032, 0.032, w || 1, 12]} /><meshStandardMaterial color={room.color} metalness={0.8} emissive={room.color} emissiveIntensity={0.8} transparent /></mesh>
          <mesh position={[0, 1.35, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.024, 0.024, d * 0.72, 12]} /><meshStandardMaterial color={room.color} emissive={room.color} emissiveIntensity={0.6} transparent /></mesh>
        </group>
      )}
    </group>
  );
}

function SceneModels() {
  const { rooms, isClashDetected, layers, currentFloor } = useProject();
  const clashRef = useRef();

  useFrame((state) => {
    if (clashRef.current) {
      clashRef.current.material.emissiveIntensity = 2.5 + Math.sin(state.clock.getElapsedTime() * 8) * 1.8;
      const s = 1 + Math.sin(state.clock.getElapsedTime() * 8) * 0.12;
      clashRef.current.scale.set(s, s, s);
    }
  });

  return (
    <>
      <CameraMatrixController />
      <ambientLight intensity={1.4} /> 
      <directionalLight position={[15, 25, 15]} intensity={3.0} />
      <directionalLight position={[-15, 15, -15]} intensity={1.2} color="#06b6d4" />

      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[16, 0.04, 12]} />
        <meshStandardMaterial color="#141B2D" opacity={0.7} transparent roughness={0.6} metalness={0.2} />
      </mesh>

      {layers.structural && (
        <group>
          <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.35, 2.0, 0.35]} /><meshStandardMaterial color="#475569" roughness={0.4} /></mesh>
          <mesh position={[0, 1.9, 0]}><boxGeometry args={[16, 0.2, 0.3]} /><meshStandardMaterial color="#475569" roughness={0.4} /></mesh>
        </group>
      )}

      {layers.mep && (
        <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 14, 16]} />
          <meshStandardMaterial color="#64748B" metalness={0.95} roughness={0.1} clearcoat={1.0} />
        </mesh>
      )}

      {rooms.map((room, index) => (
        <AnimatedRoomUnit key={room.id} room={room} index={index} />
      ))}

      {isClashDetected && rooms.filter(r => r.floor === currentFloor).length > 0 && layers.mep && layers.structural && (
        <mesh ref={clashRef} position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.22, 32, 32]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={3} transparent opacity={0.9} />
        </mesh>
      )}
    </>
  );
}

export default function DesignCanvas() {
  const { cameraView } = useProject();

  return (
    <div className="w-full h-full min-h-[460px] relative">
      <Canvas camera={{ position: [9, 8, 11], fov: 38 }} shadows className="w-full h-full cursor-grab active:cursor-grabbing">
        <color attach="background" args={["#0B111E"]} />
        <Grid
          renderOrder={-1}
          position={[0, -0.01, 0]}
          args={[24, 24]}
          cellSize={0.6}
          cellThickness={0.6}
          cellColor="#223154"
          sectionSize={2.4}
          sectionThickness={1.2}
          sectionColor="#3B528A"
          fadeDistance={28}
        />
        <SceneModels />
        <OrbitControls enabled={cameraView === 'orbit'} enableDamping dampingFactor={0.05} maxPolarAngle={Math.PI / 2.05} minDistance={4} maxDistance={18} />
      </Canvas>
    </div>
  );
}