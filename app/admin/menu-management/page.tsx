"use client";

import React, { useEffect, useState } from "react";
import {
  Menu,
  Save,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WebsiteMenuItem } from "@/types";

export default function WebsiteMenuManagementPage() {
  const [menus, setMenus] = useState<WebsiteMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setMenus(data.config.menus || []);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "menus",
          data: menus,
          reason: "Admin updated public website navigation menu ordering and visibility",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      alert("Failed to save menu configuration.");
    }
  };

  const toggleItem = (id: string) => {
    setMenus((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const updateLabel = (id: string, label: string) => {
    setMenus((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Public Navigation Menu Management</h1>
          <p className="text-xs text-slate-400">
            Customize top navigation links, public visibility, labels, and ordering.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save Menu Layout
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Public navigation menu configuration updated successfully!</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
          Configured Website Menu Items
        </h3>

        <div className="space-y-3">
          {menus.map((item, idx) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-navy-950 border border-slate-800 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-3 flex-1">
                <span className="w-6 h-6 rounded-md bg-slate-800 text-slate-400 font-mono flex items-center justify-center font-bold">
                  {idx + 1}
                </span>

                <div className="flex-1 max-w-xs">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateLabel(item.id, e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-white text-xs font-semibold"
                  />
                </div>

                <span className="text-slate-400 font-mono text-[11px]">{item.href}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    item.enabled
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                      : "bg-slate-800 text-slate-500 border border-slate-700"
                  }`}
                >
                  {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{item.enabled ? "Visible" : "Hidden"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
