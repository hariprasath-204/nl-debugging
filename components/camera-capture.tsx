"use client";

import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { Button } from "./ui/button";

interface CameraCaptureProps {
  participantName: string;
  referencePhotoUrl: string;
  onCapture: (base64: string) => void;
  isVerifying?: boolean;
}

export function CameraCapture({
  participantName,
  referencePhotoUrl,
  onCapture,
  isVerifying = false,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
      });
      setStream(media);
      if (videoRef.current) {
        videoRef.current.srcObject = media;
      }
    } catch (err: any) {
      setCameraError(
        err.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access in your browser settings to verify identity."
          : `Unable to access webcam: ${err.message}`
      );
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const takeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedImage(dataUrl);
  };

  const retake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const confirmVerification = () => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-xl mx-auto ww-card p-6 sm:p-8">
      <div className="text-center space-y-1">
        <div className="ww-category-badge">
          <span>✦ BIOMETRIC SCRUTINY ✦</span>
        </div>
        <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#ffd700]">
          Verifying: {participantName}
        </h3>
        <p className="text-xs text-slate-300 font-sans">
          Position your face directly within the frame. Ensure clear lighting and look directly into the camera.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {/* Reference registered photo */}
        <div className="flex flex-col items-center p-3 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30">
          <span className="font-cinzel text-xs font-bold text-[#e7ca7a] mb-2 tracking-wider">
            Registered Photo
          </span>
          <div className="w-40 h-44 rounded-lg overflow-hidden bg-[#131722] border border-[#c5a059]/40 relative shadow-inner">
            {referencePhotoUrl ? (
              <img
                src={referencePhotoUrl}
                alt={participantName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 font-sans">
                No Photo
              </div>
            )}
          </div>
        </div>

        {/* Live camera view or captured snapshot */}
        <div className="flex flex-col items-center p-3 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30">
          <span className="font-cinzel text-xs font-bold text-[#e7ca7a] mb-2 tracking-wider">
            {capturedImage ? "Live Snapshot Captured" : "Live Camera Feed"}
          </span>
          <div className="w-40 h-44 rounded-lg overflow-hidden bg-[#131722] border-2 border-[#ffd700]/60 relative flex items-center justify-center shadow-[0_0_15px_rgba(255,215,0,0.2)]">
            {cameraError ? (
              <div className="p-2 text-center text-rose-300 text-xs">
                <AlertTriangle className="w-6 h-6 mx-auto mb-1 text-rose-400" />
                {cameraError}
              </div>
            ) : capturedImage ? (
              <img
                src={capturedImage}
                alt="Live Snapshot"
                className="w-full h-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror-mode"
              />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        </div>
      </div>

      {/* Camera Action Buttons */}
      <div className="flex items-center gap-3 w-full justify-center pt-2">
        {!capturedImage ? (
          <Button
            type="button"
            variant="cyan"
            size="md"
            onClick={takeSnapshot}
            disabled={!!cameraError}
            className="w-full sm:w-auto"
          >
            <Camera className="w-4 h-4 mr-2" /> Capture Live Face
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={retake}
              disabled={isVerifying}
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Retake Photo
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              loading={isVerifying}
              onClick={confirmVerification}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" /> Verify Face Match
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
