"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface Bean {
  id?: string;
  shop_name: string;
  country: string;
  process: string;
  roast_level: string;
}

interface DailyFormProps {
  onSubmit: (data: any) => Promise<void>;
}

export const DailyForm: React.FC<DailyFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    shopName: "",
    country: "",
    process: "",
    roastLevel: "medium",
    grinder: "",
    grindSize: "",
    waterTemp: "",
    beanWeight: "15", // デフォルト値
    waterWeight: "225", // デフォルト値
    evaluation: 3,
    memo: ""
  });

  const [recentBeans, setRecentBeans] = useState<Bean[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 比率の計算 (1:XX)
  const ratio = (parseFloat(formData.waterWeight) / parseFloat(formData.beanWeight)).toFixed(1);

  // 直近の豆履歴を取得
  useEffect(() => {
    const fetchRecentBeans = async () => {
      const { data, error } = await supabase
        .from('beans')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3);

      if (data && !error) {
        setRecentBeans(data);
      }
    };

    fetchRecentBeans();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRatingChange = (rating: number) => {
    setFormData(prev => ({ ...prev, evaluation: rating }));
  };

  const handleHistorySelect = (bean: Bean) => {
    setFormData(prev => ({
      ...prev,
      shopName: bean.shop_name,
      country: bean.country,
      process: bean.process,
      roastLevel: bean.roast_level
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 最近の豆履歴 */}
      <section className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-nordic-muted px-1">最近の豆履歴</p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {recentBeans.length > 0 ? (
            recentBeans.map((bean, i) => (
              <button
                key={bean.id || i}
                onClick={() => handleHistorySelect(bean)}
                className="flex-shrink-0 bg-nordic-white border border-nordic-sand rounded-xl px-4 py-3 text-left min-w-[140px] hover:bg-nordic-sand/30 transition-colors shadow-sm active:scale-95 transition-transform"
              >
                <p className="text-[10px] text-nordic-muted font-bold truncate">{bean.shop_name}</p>
                <p className="text-sm font-bold text-nordic-roasted line-clamp-1">{bean.country}</p>
              </button>
            ))
          ) : (
            <div className="px-1 text-sm text-nordic-muted italic">履歴がまだありません</div>
          )}
        </div>
      </section>

      {/* 豆情報フォーム */}
      <section className="bg-nordic-white rounded-3xl p-6 shadow-sm border border-nordic-sand/30 space-y-4">
        <h3 className="text-sm font-bold text-nordic-roasted border-b border-nordic-sand/30 pb-2">豆情報</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">購入店</label>
            <input name="shopName" value={formData.shopName} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent" placeholder="Shop" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">生産国</label>
            <input name="country" value={formData.country} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent" placeholder="Country" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">精製プロセス</label>
            <input name="process" value={formData.process} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent" placeholder="Natural/Washed" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">焙煎度</label>
            <select name="roastLevel" value={formData.roastLevel} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent">
              <option value="light">Light</option>
              <option value="medium">Medium</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </div>
      </section>

      {/* 抽出レシピフォーム */}
      <section className="bg-nordic-white rounded-3xl p-6 shadow-sm border border-nordic-sand/30 space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-nordic-accent/10 px-4 py-2 rounded-bl-2xl">
          <p className="text-[10px] font-bold text-nordic-accent uppercase tracking-tighter">Ratio</p>
          <p className="text-sm font-black text-nordic-accent">1 : {isNaN(parseFloat(ratio)) ? "0" : ratio}</p>
        </div>

        <h3 className="text-sm font-bold text-nordic-roasted border-b border-nordic-sand/30 pb-2">抽出レシピ</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">グラインダー</label>
            <input name="grinder" value={formData.grinder} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent" placeholder="C40/EK43" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">目盛り</label>
            <input name="grindSize" value={formData.grindSize} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent" placeholder="24 clicks" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">水温 (°C)</label>
            <input type="number" name="waterTemp" value={formData.waterTemp} onChange={handleChange} className="w-full bg-nordic-beige border-none rounded-lg p-3 text-sm focus:ring-1 focus:ring-nordic-accent" placeholder="92" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">粉量 (g)</label>
            <input type="number" name="beanWeight" value={formData.beanWeight} onChange={handleChange} className="w-full bg-nordic-accent/5 border-none rounded-lg p-3 text-sm font-bold focus:ring-1 focus:ring-nordic-accent" placeholder="15" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-nordic-muted">注湯量 (g)</label>
            <input type="number" name="waterWeight" value={formData.waterWeight} onChange={handleChange} className="w-full bg-nordic-accent/5 border-none rounded-lg p-3 text-sm font-bold focus:ring-1 focus:ring-nordic-accent" placeholder="225" />
          </div>
        </div>
      </section>

      {/* 評価セクション */}
      <section className="bg-nordic-white rounded-3xl p-6 shadow-sm border border-nordic-sand/30 space-y-4">
        <h3 className="text-sm font-bold text-nordic-roasted border-b border-nordic-sand/30 pb-2">官能評価</h3>
        <div className="flex justify-between items-center py-2 px-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleRatingChange(star)}
              className={`w-10 h-10 rounded-full transition-all flex items-center justify-center ${
                formData.evaluation >= star ? "bg-nordic-accent text-nordic-white shadow-lg shadow-nordic-accent/30" : "bg-nordic-sand/30 text-nordic-muted"
              }`}
            >
              ★
            </button>
          ))}
        </div>
        <textarea
          name="memo"
          value={formData.memo}
          onChange={handleChange}
          className="w-full bg-nordic-beige border-none rounded-xl p-4 text-sm focus:ring-1 focus:ring-nordic-accent min-h-[100px]"
          placeholder="味の感想やメモを自由に..."
        />
      </section>

      {/* 保存ボタン */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className={`w-full bg-nordic-roasted text-nordic-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-nordic-roasted/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${
          isSubmitting ? "opacity-70 grayscale" : ""
        }`}
      >
        {isSubmitting ? (
          <span className="w-5 h-5 border-2 border-nordic-white/30 border-t-nordic-white rounded-full animate-spin" />
        ) : null}
        {isSubmitting ? "SAVING..." : "SAVE LOG"}
      </button>
    </div>
  );
};
