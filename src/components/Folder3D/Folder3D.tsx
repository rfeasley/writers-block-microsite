'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { FolderData } from '@/lib/constants';

interface FolderMeshProps {
  isHovered: boolean;
  isOpen: boolean;
  title: string;
}

function FolderMesh({ isHovered, isOpen, title }: FolderMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const papersRef = useRef<THREE.Group>(null);
  const [targetRotation, setTargetRotation] = useState({ x: 0, y: 0 });

  // Dark folder - lighter for visibility
  const folderColor = '#333333';
  const folderColorLight = '#424242';
  const paperColor = '#e8e8e8';
  const labelBgColor = '#111111';
  const labelTextColor = '#bbbbbb'; // Bright text for legibility

  useFrame((state) => {
    if (groupRef.current) {
      // Subtle idle animation
      const idleY = Math.sin(state.clock.elapsedTime * 0.8) * 0.008;
      
      // Hover lift effect
      const targetY = isHovered ? 0.06 : idleY;
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.1;

      // Smooth rotation from mouse
      groupRef.current.rotation.x += (targetRotation.x - groupRef.current.rotation.x) * 0.08;
      groupRef.current.rotation.y += (targetRotation.y - groupRef.current.rotation.y) * 0.08;
    }

    if (papersRef.current) {
      const paperLift = isOpen ? 0.2 : isHovered ? 0.1 : 0;
      papersRef.current.position.y += (paperLift - papersRef.current.position.y) * 0.12;
    }
  });

  const handlePointerMove = (e: THREE.Event) => {
    if (!isHovered) return;
    const point = (e as unknown as { point: THREE.Vector3 }).point;
    setTargetRotation({
      x: point.y * 0.12,
      y: -point.x * 0.12,
    });
  };

  const handlePointerLeave = () => {
    setTargetRotation({ x: 0, y: 0 });
  };

  return (
    <group ref={groupRef} onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
      {/* Main folder body */}
      <RoundedBox args={[1.2, 0.8, 0.75]} radius={0.07} smoothness={4} position={[0, 0, 0]}>
        <meshStandardMaterial 
          color={folderColor} 
          roughness={0.85} 
          metalness={0.05}
        />
      </RoundedBox>

      {/* Folder front face for depth */}
      <RoundedBox args={[1.22, 0.82, 0.02]} radius={0.07} smoothness={4} position={[0, 0, 0.38]}>
        <meshStandardMaterial 
          color={folderColorLight} 
          roughness={0.8} 
          metalness={0.05}
        />
      </RoundedBox>

      {/* Papers sticking out the top */}
      <group ref={papersRef} position={[0, 0.4, 0.02]}>
        <RoundedBox args={[0.95, 0.4, 0.012]} radius={0.02} smoothness={2} position={[0, 0, -0.12]}>
          <meshStandardMaterial color={paperColor} roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[0.95, 0.35, 0.012]} radius={0.02} smoothness={2} position={[0.01, -0.02, 0]}>
          <meshStandardMaterial color="#f0f0f0" roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[0.95, 0.3, 0.012]} radius={0.02} smoothness={2} position={[-0.01, -0.04, 0.08]}>
          <meshStandardMaterial color="#f8f8f8" roughness={0.85} />
        </RoundedBox>
      </group>

      {/* Label at bottom - larger */}
      <RoundedBox args={[1.0, 0.22, 0.025]} radius={0.03} smoothness={2} position={[0, -0.22, 0.39]}>
        <meshStandardMaterial color={labelBgColor} roughness={0.9} />
      </RoundedBox>

      {/* Label icon */}
      <mesh position={[-0.38, -0.22, 0.41]}>
        <circleGeometry args={[0.04, 16]} />
        <meshBasicMaterial color={labelTextColor} />
      </mesh>

      {/* Label text - much larger for legibility */}
      <Text
        position={[0.05, -0.22, 0.41]}
        fontSize={0.09}
        color={labelTextColor}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.03}
        fontWeight="bold"
      >
        {title.toUpperCase()}
      </Text>
    </group>
  );
}

interface Folder3DProps {
  folder: FolderData;
  onHover: (isHovered: boolean) => void;
  onClick: (event: React.MouseEvent) => void;
  isOpen: boolean;
}

export function Folder3D({ folder, onHover, onClick, isOpen }: Folder3DProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHover(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHover(false);
  };

  return (
    <motion.div
      className="relative aspect-square w-full cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Canvas
        camera={{ position: [0, 0.25, 2.1], fov: 45 }}
        style={{ background: 'transparent' }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 4, 3]} intensity={1.0} color="#ffffff" />
        <directionalLight position={[-2, 2, 2]} intensity={0.5} color="#e8e8ff" />
        <directionalLight position={[0, 2, -2]} intensity={0.3} color="#ffffff" />

        <FolderMesh 
          isHovered={isHovered} 
          isOpen={isOpen} 
          title={folder.title}
        />
      </Canvas>
    </motion.div>
  );
}
