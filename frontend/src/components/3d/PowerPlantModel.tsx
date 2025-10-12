import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Cylinder, Box, Cone } from "@react-three/drei";
import * as THREE from "three";

interface SmokeParticleProps {
  captureMode: boolean;
}

const SmokeParticles = ({ captureMode }: SmokeParticleProps) => {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = captureMode ? 30 : 100;
  
  const particles = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particles[i * 3] = (Math.random() - 0.5) * 0.5;
    particles[i * 3 + 1] = Math.random() * 3;
    particles[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.001;
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += captureMode ? 0.01 : 0.02;
        if (positions[i * 3 + 1] > 5) {
          positions[i * 3 + 1] = 0;
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef} position={[0, 2, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color={captureMode ? "#22c55e" : "#ef4444"}
        transparent
        opacity={captureMode ? 0.4 : 0.6}
        sizeAttenuation
      />
    </points>
  );
};

const PlantStructure = () => {
  return (
    <group>
      {/* Main building */}
      <Box args={[2, 1.5, 1.5]} position={[0, 0.75, 0]}>
        <meshStandardMaterial color="#374151" />
      </Box>
      
      {/* Chimney */}
      <Cylinder args={[0.3, 0.4, 3, 16]} position={[0, 2.5, 0]}>
        <meshStandardMaterial color="#1f2937" />
      </Cylinder>
      
      {/* Chimney top */}
      <Cylinder args={[0.35, 0.3, 0.2, 16]} position={[0, 4.1, 0]}>
        <meshStandardMaterial color="#4b5563" />
      </Cylinder>
      
      {/* Side structures */}
      <Box args={[0.8, 1, 0.8]} position={[-1.2, 0.5, 0]}>
        <meshStandardMaterial color="#4b5563" />
      </Box>
      <Box args={[0.8, 1.2, 0.8]} position={[1.2, 0.6, 0]}>
        <meshStandardMaterial color="#4b5563" />
      </Box>
      
      {/* Cooling towers */}
      <Cone args={[0.5, 1.5, 8]} position={[-2, 0.75, -1]} rotation={[Math.PI, 0, 0]}>
        <meshStandardMaterial color="#6b7280" />
      </Cone>
      <Cone args={[0.5, 1.5, 8]} position={[2, 0.75, -1]} rotation={[Math.PI, 0, 0]}>
        <meshStandardMaterial color="#6b7280" />
      </Cone>
    </group>
  );
};

interface PowerPlantModelProps {
  captureMode: boolean;
}

export const PowerPlantModel = ({ captureMode }: PowerPlantModelProps) => {
  return (
    <div className="w-full h-[400px] rounded-xl overflow-hidden glass-card">
      <Canvas camera={{ position: [5, 3, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.3} color="#22c55e" />
        
        <PlantStructure />
        <SmokeParticles captureMode={captureMode} />
        
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={4}
          maxDistance={12}
          maxPolarAngle={Math.PI / 2}
        />
        
        {/* Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#0f172a" opacity={0.5} transparent />
        </mesh>
      </Canvas>
    </div>
  );
};
