"use client";

import React, { useEffect, useState } from "react";
import {
  Cloud,
  Save,
  CheckCircle2,
  ShieldCheck,
  Upload,
  RefreshCw,
  Loader2,
  Sparkles,
  HelpCircle,
  ExternalLink,
  ImageIcon,
  Check,
  AlertTriangle,
  FolderOpen,
  Key,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";
import { ApiKeysConfig } from "@/types";

export default function CloudinaryStoragePage() {
  const [cloudName, setCloudName] = useState<string>("onjsvmxe");
  const [apiKeyMasked, setApiKeyMasked] = useState<string>("16321••••••••••85");
  const [uploadPreset, setUploadPreset] = useState<string>("codathan_uploads");
  const [targetFolder, setTargetFolder] = useState<string>("codathan/student_ids");

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Live Test Upload state
  const [testFile, setTestFile] = useState<File | null>(null);
  const [isUploadingTest, setIsUploadingTest] = useState<boolean>(false);
  const [testUploadResult, setTestUploadResult] = useState<{
    url: string;
    bytes: number;
    format: string;
    width: number;
    height: number;
  } | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config?.apiKeys) {
          const keys: ApiKeysConfig = data.config.apiKeys;
          if (keys.cloudinaryCloudName) setCloudName(keys.cloudinaryCloudName);
          if (keys.cloudinaryApiKeyMasked) setApiKeyMasked(keys.cloudinaryApiKeyMasked);
          if (keys.cloudinaryUploadPreset) setUploadPreset(keys.cloudinaryUploadPreset);
        }
      })
      .catch((e) => console.error("Failed to load Cloudinary config:", e))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(null);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "apiKeys",
          data: {
            cloudinaryCloudName: cloudName,
            cloudinaryApiKeyMasked: apiKeyMasked,
            cloudinaryUploadPreset: uploadPreset,
          },
          reason: "Administrator updated Cloudinary Storage settings & upload preset",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSaveSuccess("Cloudinary storage configuration successfully saved and broadcast!");
        setTimeout(() => setSaveSuccess(null), 3500);
      } else {
        modalAlert(data.error || "Failed to update Cloudinary configuration.", "Save Failed", "error");
      }
    } catch (e: any) {
      modalAlert(e.message || "Network error updating Cloudinary settings.", "Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      modalAlert("Please select an image file (JPEG, PNG, WEBP).", "Invalid File", "warning");
      return;
    }

    setTestFile(file);
    setIsUploadingTest(true);
    setTestError(null);
    setTestUploadResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      if (targetFolder) {
        formData.append("folder", targetFolder);
      }

      const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
      const res = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error?.message || `HTTP ${res.status} from Cloudinary`);
      }

      setTestUploadResult({
        url: data.secure_url || data.url,
        bytes: data.bytes || 0,
        format: data.format || "jpg",
        width: data.width || 0,
        height: data.height || 0,
      });
    } catch (err: any) {
      setTestError(
        err.message ||
          "Failed to upload test image. Verify Cloud Name and that Upload Preset is set to Unsigned in Cloudinary Console."
      );
    } finally {
      setIsUploadingTest(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#c5a059]/30 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ffd700] font-cinzel tracking-wider flex items-center gap-2.5">
            <Cloud className="w-6 h-6 text-[#ffd700]" />
            <span>Cloudinary Storage Settings</span>
          </h1>
          <p className="text-xs text-slate-300 font-sans mt-1">
            Configure cloud object storage for participant college photo IDs, live webcam verification snapshots, and proctoring audit assets.
          </p>
        </div>

        <Button
          variant="cyan"
          size="sm"
          onClick={handleSave}
          disabled={isSaving}
          className="!bg-[#ffd700] hover:!bg-[#e6c200] !text-[#06070a] font-cinzel font-bold shadow-[0_0_20px_rgba(255,215,0,0.4)] px-5 py-2.5"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
          <span>SAVE CREDENTIALS</span>
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-sans font-medium">{saveSuccess}</span>
        </div>
      )}

      {/* Main Configuration Card */}
      <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
        <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
            <Key className="w-4 h-4 text-[#ffd700]" />
            <span>Cloudinary Cloud Account &amp; Upload Preset</span>
          </h2>
          <span className="text-[11px] font-mono text-[#c5a059] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Direct Client-to-Cloud CDN</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          <div>
            <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
              Cloudinary Cloud Name *
            </label>
            <input
              type="text"
              value={cloudName}
              onChange={(e) => setCloudName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-mono font-bold text-sm focus:border-[#ffd700] focus:outline-none"
              placeholder="e.g. onjsvmxe"
            />
            <p className="text-[10px] text-slate-400 mt-1 font-sans">
              Found on your Cloudinary dashboard overview.
            </p>
          </div>

          <div>
            <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
              Upload Preset (Unsigned) *
            </label>
            <input
              type="text"
              value={uploadPreset}
              onChange={(e) => setUploadPreset(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono font-bold text-sm focus:border-[#ffd700] focus:outline-none"
              placeholder="e.g. codathan_uploads"
            />
            <p className="text-[10px] text-slate-400 mt-1 font-sans">
              Must be configured as an <strong>Unsigned</strong> upload preset in Cloudinary Settings.
            </p>
          </div>

          <div>
            <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
              Cloudinary API Key (Masked Display)
            </label>
            <input
              type="text"
              value={apiKeyMasked}
              onChange={(e) => setApiKeyMasked(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-slate-300 font-mono text-xs focus:border-[#ffd700] focus:outline-none"
              placeholder="e.g. 16321••••••••••85"
            />
          </div>

          <div>
            <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
              Default Target Storage Folder
            </label>
            <input
              type="text"
              value={targetFolder}
              onChange={(e) => setTargetFolder(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-xs focus:border-[#ffd700] focus:outline-none"
              placeholder="e.g. codathan/student_ids"
            />
            <p className="text-[10px] text-slate-400 mt-1 font-sans">
              Prefix folder inside Cloudinary Media Library for isolating images.
            </p>
          </div>
        </div>
      </div>

      {/* HOW TO USE CLOUDINARY IN CODATHON (COMPREHENSIVE GUIDE) */}
      <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-5 shadow-xl">
        <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#ffd700]" />
            <span>How to Use Cloudinary in Codathon</span>
          </h2>
          <a
            href="https://cloudinary.com/console"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-cinzel text-[#ffd700] hover:underline flex items-center gap-1"
          >
            <span>Open Cloudinary Console</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Create a Free Cloudinary Account
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Sign up for a free tier at <strong>cloudinary.com</strong>. Your free plan includes 25GB storage and 25 monthly credits, which easily handles thousands of collegiate participant photo IDs and webcam face verification snapshots.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                2
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Create an "Unsigned" Upload Preset
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              In Cloudinary Console &gt; <strong>Settings (Gear Icon)</strong> &gt; <strong>Upload</strong> &gt; scroll down to <strong>Upload presets</strong> &gt; Click <strong>Add upload preset</strong>.
              Set <strong>Signing Mode</strong> to <strong>Unsigned</strong> and set the Name to <strong>codathan_uploads</strong>.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                3
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Participant Registration Photo Uploads
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              During team enrollment in <code className="text-[#ffd700] font-mono">/register</code>, each candidate uploads their college student photo ID card. Files are sent directly to Cloudinary CDN via your unsigned preset, storing permanent HTTPS image URLs in Firebase Firestore.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                4
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Live Webcam Face Verification Auditing
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              In <code className="text-[#ffd700] font-mono">/verify</code>, all registered squad members take live webcam photos before examination gate release. These snapshots are cross-matched against the Cloudinary photo IDs and archived for competition judges.
            </p>
          </div>
        </div>
      </div>

      {/* LIVE DIAGNOSTIC & TEST UPLOAD WIDGET */}
      <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-5 shadow-xl">
        <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#ffd700]" />
            <span>Live Cloudinary Connection &amp; Upload Test</span>
          </h2>
          <span className="text-[11px] font-mono text-[#c5a059]">Interactive Diagnostic Sandbox</span>
        </div>

        <div className="space-y-4">
          <p className="text-xs text-slate-300 font-sans">
            Select any image from your computer to test immediate direct delivery to your Cloudinary storage endpoint:
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-[#ffd700]/10 hover:bg-[#ffd700]/20 border border-[#ffd700]/50 text-[#ffd700] font-cinzel font-bold text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(255,215,0,0.15)]">
              {isUploadingTest ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>{isUploadingTest ? "Uploading to Cloudinary..." : "Choose Test Image to Upload"}</span>
              <input
                type="file"
                accept="image/*"
                disabled={isUploadingTest}
                onChange={handleTestUpload}
                className="hidden"
              />
            </label>

            {testFile && (
              <span className="text-xs font-mono text-slate-300">
                Selected: <span className="text-[#ffd700]">{testFile.name}</span> ({(testFile.size / 1024).toFixed(1)} KB)
              </span>
            )}
          </div>

          {/* Test Upload Failure */}
          {testError && (
            <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Cloudinary Upload Error:</strong>
                <p className="font-mono text-[11px] mt-0.5">{testError}</p>
              </div>
            </div>
          )}

          {/* Test Upload Success */}
          {testUploadResult && (
            <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs space-y-3 animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-bold font-cinzel text-emerald-300">
                  Cloudinary Upload Succeeded! 200 OK
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden border border-emerald-500/40 shrink-0 relative bg-black/40">
                  <img
                    src={testUploadResult.url}
                    alt="Uploaded preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1 font-mono text-[11px] break-all">
                  <div>
                    <span className="text-slate-400">Secure URL: </span>
                    <a
                      href={testUploadResult.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#ffd700] underline"
                    >
                      {testUploadResult.url}
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-400">Dimensions: </span>
                    <span>
                      {testUploadResult.width} x {testUploadResult.height} ({testUploadResult.format.toUpperCase()})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Payload Size: </span>
                    <span>{(testUploadResult.bytes / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
