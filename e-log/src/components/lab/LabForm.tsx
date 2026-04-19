"use client";

import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

interface PourStep {
  time: number; // 秒
  weight: number; // 累計重量 (g)
  flowRate: number; // 前回からの秒あたりの重量 (g/s)
}

interface LabFormProps {
  onSubmit: (data: any) => Promise<void>;
}

export const LabForm: React.FC<LabFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    shopName: "",
    country: "",
    process: "",
    roastLevel: "medium",
    grinder: "",
    grindSize: "",
    waterTemp: "",
    beanWeight: "15",
    waterWeight: "225",
    evalHigh: { flavor: [] as string[], acidity: 3, sweetness: 3, body: 3, memo: "" },
    evalMid: { flavor: [] as string[], acidity: 3, sweetness: 3, body: 3, memo: "" },
    evalLow: { flavor: [] as string[], acidity: 3, sweetness: 3, body: 3, memo: "" },
  });

  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [steps, setSteps] = useState<PourStep[]>([]);
  const [currentWeight, setCurrentWeight] = useState("");
  const timerRef = useRef<any>(null); // 型エラー回避のため any に修正

  const flavorOptions = ["Floral", "Fruity", "Berry", "Citrus", "Nutty", "Chocolate", "Caramel", "Spices", "Earthly"];

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimer(0);
    setSteps([]);
  };

  const handleAddStep = () => {
    const weight = parseFloat(currentWeight);
    if (isNaN(weight)) return;

    const prevWeight = steps.length > 0 ? steps[steps.length - 1].weight : 0;
    const prevTime = steps.length > 0 ? steps[steps.length - 1].time : 0;
    const timeDiff = timer - prevTime;
    const flowRate = timeDiff > 0 ? (weight - prevWeight) / timeDiff : 0;

    const newStep: PourStep = {
      time: timer,
      weight: weight,
      flowRate: parseFloat(flowRate.toFixed(1))
    };

    setSteps([...steps, newStep]);
    setCurrentWeight("");
  };

  const handleFlavorToggle = (zone: "evalHigh" | "evalMid" | "evalLow", flavor: string) => {
    setFormData(prev => {
      const currentFlavors = (prev[zone] as any).flavor;
      const newFlavors = currentFlavors.includes(flavor)
        ? currentFlavors.filter((f: any) => f !== flavor)
        : [...currentFlavors, flavor];
      return { ...prev, [zone]: { ...prev[zone], flavor: newFlavors } };
    });
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="bg-nordic-roasted rounded-[40px] p-8 text-nordic-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 text-[120px] font-black -mr-8 -mt-8 leading-none">🧪</div>
        
        <div className="flex flex-col items-center gap-2 mb-8 relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-nordic-muted">Brewing Timer</p>
          <h3 className="text-6xl font-black tabular-nums">{formatTime(timer)}</h3>
          <button 
            type="button"
            onClick={toggleTimer}
            className={`px-8 py-2 rounded-full font-bold text-sm transition-all ${
              isActive ? "bg-nordic-accent text-nordic-white" : "bg-nordic-sand text-nordic-roasted"
            }`}
          >
            {isActive ? "PAUSE" : timer === 0 ? "START" : "RESUME"}
          </button>
        </div>

        <div className="space-y-4 relative z-10">
          <div className="flex gap-2">
            <input
              type="number"
              value={currentWeight}
              onChange={(e) => setCurrentWeight(e.target.value)}
              placeholder="Next Weight (g)"
              className="flex-1 bg-white/10 border-none rounded-2xl p-4 text-white font-bold placeholder:text-white/30 focus:ring-1 focus:ring-nordic-accent"
            />
            <button 
              type="button"
              onClick={handleAddStep}
              className="bg-nordic-accent px-6 rounded-2xl font-black shadow-lg active:scale-95 transition-transform"
            >
              MARK
            </button>
          </div>

          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2">
            {steps.map((step, i) => (
              <div key={i} className="flex justify-between items-center bg-white/5 rounded-xl p-3 border border-white/10">
                <div className="flex flex-col">
                  <span className="text-[10px] text-white/50 font-bold uppercase">Time</span>
                  <span className="text-sm font-bold">{formatTime(step.time)}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-white/50 font-bold uppercase">Total</span>
                  <span className="text-sm font-bold">{step.weight}g</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-nordic-accent font-bold uppercase">Flow</span>
                  <span className="text-sm font-black text-nordic-accent">{step.flowRate}g/s</span>
                </div>
              </div>
            ))}
          </div>
          
          {timer > 0 && (
            <button type="button" onClick={resetTimer} className="w-full text-[10px] font-bold text-white/30 uppercase tracking-widest pt-2 text-center">Reset Experiment</button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-nordic-muted px-1">Sensory Evolution</h3>
        
        {(["evalHigh", "evalMid", "evalLow"] as const).map((zone) => (
          <div key={zone} className="bg-nordic-white rounded-3xl p-6 shadow-sm border border-nordic-sand/30 space-y-4">
            <div className="flex justify-between items-center border-b border-nordic-sand/30 pb-2">
              <h4 className="text-sm font-bold text-nordic-roasted">
                {zone === "evalHigh" ? "🔥 高温 (High)" : zone === "evalMid" ? "☀️ 中温 (Mid)" : "❄️ 低温 (Low)"}
              </h4>
              <span className="text-[10px] font-bold text-nordic-muted">
                {zone === "evalHigh" ? "> 70°C" : zone === "evalMid" ? "50-60°C" : "< 40°C"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {flavorOptions.map(flavor => (
                <button
                  key={flavor}
                  type="button"
                  onClick={() => handleFlavorToggle(zone, flavor)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border ${
                    (formData[zone] as any).flavor.includes(flavor)
                      ? "bg-nordic-accent border-nordic-accent text-white shadow-md shadow-nordic-accent/20"
                      : "bg-transparent border-nordic-sand text-nordic-muted"
                  }`}
                >
                  {flavor}
                </button>
              ))}
            </div>
            
            <textarea
              value={(formData[zone] as any).memo}
              onChange={(e) => setFormData({...formData, [zone]: {...(formData[zone] as any), memo: e.target.value}})}
              className="w-full bg-nordic-beige border-none rounded-xl p-3 text-sm focus:ring-1 focus:ring-nordic-accent min-h-[60px]"
              placeholder={`${zone === "evalHigh" ? "香りの第一印象..." : "甘みとボディの変化..."}`}
            />
          </div>
        ))}
      </section>

      <button
        type="button"
        onClick={() => onSubmit({ ...formData, steps })}
        className="w-full bg-nordic-roasted text-nordic-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-nordic-roasted/20 active:scale-[0.98] transition-all"
      >
        SAVE EXPERIMENT
      </button>
    </div>
  );
};
