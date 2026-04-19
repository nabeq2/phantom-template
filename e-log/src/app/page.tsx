"use client";

import React, { useState } from "react";
import { Header } from "@/components/Header";
import { Navigation } from "@/components/Navigation";
import { Container } from "@/components/ui/Container";
import { DailyForm } from "@/components/daily/DailyForm";
import { LabForm } from "@/components/lab/LabForm";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [activeMode, setActiveMode] = useState<"daily" | "lab">("daily");

  const handleDailySubmit = async (formData: any) => {
    try {
      const { data: beanData, error: beanError } = await supabase
        .from('beans')
        .insert([{
          shop_name: formData.shopName,
          country: formData.country,
          process: formData.process,
          roast_level: formData.roastLevel
        }])
        .select()
        .single();

      if (beanError) throw beanError;

      const { error: logError } = await supabase
        .from('logs')
        .insert([{
          bean_id: beanData.id,
          mode: 'daily',
          grinder: formData.grinder,
          grind_size: formData.grindSize,
          water_temp: parseInt(formData.waterTemp) || null,
          bean_weight: parseFloat(formData.beanWeight) || null,
          total_weight: parseInt(formData.waterWeight) || null,
          evaluation: formData.evaluation,
          memo: formData.memo
        }]);

      if (logError) throw logError;

      alert("Daily Logを保存しました！☕️");
      window.location.reload();
    } catch (error: any) {
      console.error("Error saving daily log:", error);
      alert("保存に失敗しました: " + error.message);
    }
  };

  const handleLabSubmit = async (formData: any) => {
    try {
      // 1. 豆情報を保存
      const { data: beanData, error: beanError } = await supabase
        .from('beans')
        .insert([{
          shop_name: formData.shopName || "Lab Experiment",
          country: formData.country,
          process: formData.process,
          roast_level: formData.roastLevel
        }])
        .select()
        .single();

      if (beanError) throw beanError;

      // 2. 抽出ログ（Lab Mode）を保存
      const { error: logError } = await supabase
        .from('logs')
        .insert([{
          bean_id: beanData.id,
          mode: 'lab',
          grinder: formData.grinder,
          grind_size: formData.grindSize,
          water_temp: parseInt(formData.waterTemp) || null,
          bean_weight: parseFloat(formData.beanWeight) || null,
          total_weight: parseInt(formData.waterWeight) || null,
          pour_steps: formData.steps, // JSONデータ
          sensory_eval: {
            high: formData.evalHigh,
            mid: formData.evalMid,
            low: formData.evalLow
          },
          memo: "Lab Mode Experiment"
        }]);

      if (logError) throw logError;

      alert("Lab Experimentを保存しました！🧪");
      window.location.reload();
    } catch (error: any) {
      console.error("Error saving lab log:", error);
      alert("保存に失敗しました: " + error.message);
    }
  };

  return (
    <main className="min-h-screen bg-nordic-beige pb-32">
      <Header />
      
      <Container className="pt-6">
        <div className="flex flex-col gap-1 px-1 mb-6">
          <h2 className="text-2xl font-bold text-nordic-roasted">
            {activeMode === "daily" ? "Daily Log" : "Lab Mode"}
          </h2>
          <p className="text-sm text-nordic-muted">
            {activeMode === "daily" ? "今日の一杯を、いつものリズムで。" : "ストイックな抽出実験と官能評価。"}
          </p>
        </div>

        {activeMode === "daily" ? (
          <DailyForm onSubmit={handleDailySubmit} />
        ) : (
          <LabForm onSubmit={handleLabSubmit} />
        )}
      </Container>

      <Navigation activeMode={activeMode} onModeChange={setActiveMode} />
    </main>
  );
}
