import React, { useState } from "react";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader";

export default function App() {
  const [fileName, setFileName] = useState(null);
  const [weight, setWeight] = useState(null);
  const [price, setPrice] = useState(null);
  const [material, setMaterial] = useState("PLA");

  const MATERIALS = {
    PLA: { pricePerGram: 0.5, density: 1.24 },
    PETG: { pricePerGram: 0.6, density: 1.27 },
    TPU: { pricePerGram: 0.8, density: 1.21 }
  };

  const handleFile = (file, selectedMaterial = material) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const loader = new STLLoader();
      const geometry = loader.parse(e.target.result);

      let volumeMm3 = 0;
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 3) {
        const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
        const bx = pos.getX(i+1), by = pos.getY(i+1), bz = pos.getZ(i+1);
        const cx = pos.getX(i+2), cy = pos.getY(i+2), cz = pos.getZ(i+2);

        volumeMm3 +=
          ax * (by * cz - bz * cy) +
          bx * (cy * az - cz * ay) +
          cx * (ay * bz - az * by);
      }

      volumeMm3 = Math.abs(volumeMm3) / 6;
      const volumeCm3 = volumeMm3 / 1000;

      const estimatedWeight = volumeCm3 * MATERIALS[selectedMaterial].density;
      const estimatedPrice = estimatedWeight * MATERIALS[selectedMaterial].pricePerGram;

      setWeight(estimatedWeight.toFixed(1));
      setPrice(estimatedPrice.toFixed(2));
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "#f3f4f6" }}>
      <div style={{ background: "white", padding: 24, borderRadius: 16, width: 360 }}>
        <h2>Instant 3D Print Quote</h2>

        <label>Material</label>
        <select value={material} onChange={(e) => setMaterial(e.target.value)}>
          <option value="PLA">PLA ($0.50/g)</option>
          <option value="PETG">PETG ($0.60/g)</option>
          <option value="TPU">TPU ($0.80/g)</option>
        </select>

        <input type="file" accept=".stl" onChange={(e) => {
          setFileName(e.target.files[0].name);
          handleFile(e.target.files[0]);
        }} />

        {fileName && (
          <>
            <p><strong>File:</strong> {fileName}</p>
            <p><strong>Estimated weight:</strong> {weight} g</p>
            <p><strong>Quote:</strong> ${price}</p>
            <small>Final price confirmed after slicing.</small>
          </>
        )}
      </div>
    </div>
  );
}
