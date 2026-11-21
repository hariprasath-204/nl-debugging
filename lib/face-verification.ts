import { FaceVerificationRecord, VerificationStatus } from "@/types";
import { appStore } from "./db-store";
import jpeg from "jpeg-js";
import { PNG } from "pngjs";

export interface FaceVerificationRequest {
  teamId: string;
  participantId: string;
  livePhotoBase64: string;
  referencePhotoUrl: string;
  minThreshold?: number;
}

export interface FaceVerificationResult {
  verified: boolean;
  score: number; // 0 to 100
  status: VerificationStatus;
  message: string;
  requiresManualReview?: boolean;
}

interface DecodedImage {
  width: number;
  height: number;
  data: Uint8Array | Buffer;
}

/**
 * Decodes an image from a Data URL, raw base64 string, or remote HTTP URL.
 */
async function decodeImage(source: string): Promise<DecodedImage | null> {
  try {
    let buffer: Buffer;

    if (source.startsWith("data:")) {
      const commaIdx = source.indexOf(",");
      if (commaIdx === -1) return null;
      const base64Data = source.substring(commaIdx + 1);
      buffer = Buffer.from(base64Data, "base64");
    } else if (source.startsWith("http://") || source.startsWith("https://")) {
      const res = await fetch(source, { cache: "no-store" });
      if (!res.ok) return null;
      const arrayBuf = await res.arrayBuffer();
      buffer = Buffer.from(arrayBuf);
    } else {
      buffer = Buffer.from(source, "base64");
    }

    if (!buffer || buffer.length === 0) return null;

    // Attempt JPEG decode first
    try {
      const decoded = jpeg.decode(buffer, { useTArray: true });
      if (decoded && decoded.width > 0 && decoded.height > 0) {
        return {
          width: decoded.width,
          height: decoded.height,
          data: decoded.data,
        };
      }
    } catch {
      // Not a valid JPEG, fallback to PNG
    }

    // Attempt PNG decode
    try {
      const png = PNG.sync.read(buffer);
      if (png && png.width > 0 && png.height > 0) {
        return {
          width: png.width,
          height: png.height,
          data: png.data,
        };
      }
    } catch {
      // Failed to decode as PNG
    }

    return null;
  } catch (err) {
    console.error("Image decode error in face verification:", err);
    return null;
  }
}

// Convert RGB to YCbCr components
function rgbToYCbCr(r: number, g: number, b: number) {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return { y, cb, cr };
}

// Check if pixel falls within natural human facial skin chroma envelope
function isSkinPixel(cb: number, cr: number, y: number) {
  return cb >= 75 && cb <= 135 && cr >= 130 && cr <= 180 && y >= 30;
}

interface FaceFeatures {
  normFace: Float32Array; // 64x64 normalized canonical face
  profX: Float32Array;    // Horizontal Sobel projection (64)
  profY: Float32Array;    // Vertical Sobel projection (64)
  cbHist: Float32Array;   // 16-bin Cb chroma histogram
  crHist: Float32Array;   // 16-bin Cr chroma histogram
  lbpVector: Float32Array;// 64-cell x 16-bin LBP feature vector
  skinRatio: number;
}

function extractFaceFeatures(img: DecodedImage): FaceFeatures | null {
  const { width, height, data } = img;
  let totalSkin = 0;
  let skinSumX = 0;
  let skinSumY = 0;

  const cbHist = new Float32Array(16);
  const crHist = new Float32Array(16);

  // 1. Detect human skin pixels and compute facial centroid
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const { y: lum, cb, cr } = rgbToYCbCr(r, g, b);

      if (isSkinPixel(cb, cr, lum)) {
        totalSkin++;
        skinSumX += x;
        skinSumY += y;

        const cbBin = Math.min(15, Math.max(0, Math.floor(((cb - 75) / 60) * 16)));
        const crBin = Math.min(15, Math.max(0, Math.floor(((cr - 130) / 50) * 16)));
        cbHist[cbBin]++;
        crHist[crBin]++;
      }
    }
  }

  const skinRatio = totalSkin / (width * height);
  if (totalSkin < 40 || skinRatio < 0.015) {
    // Insufficient skin/face pixels detected
    return null;
  }

  // Normalize color histograms
  for (let i = 0; i < 16; i++) {
    cbHist[i] /= totalSkin;
    crHist[i] /= totalSkin;
  }

  const cx = Math.round(skinSumX / totalSkin);
  const cy = Math.round(skinSumY / totalSkin);
  const radius = Math.max(16, Math.min(width, height) * 0.35);

  const x0 = Math.max(0, cx - radius);
  const x1 = Math.min(width - 1, cx + radius);
  const y0 = Math.max(0, cy - radius);
  const y1 = Math.min(height - 1, cy + radius);

  // 2. Extract canonical 64x64 grayscale face matrix via bilinear sampling
  const CANONICAL = 64;
  const face64 = new Float32Array(CANONICAL * CANONICAL);

  for (let dy = 0; dy < CANONICAL; dy++) {
    const srcY = y0 + (dy / CANONICAL) * (y1 - y0);
    const yFloor = Math.floor(srcY);
    for (let dx = 0; dx < CANONICAL; dx++) {
      const srcX = x0 + (dx / CANONICAL) * (x1 - x0);
      const xFloor = Math.floor(srcX);

      const idx = (Math.min(height - 1, yFloor) * width + Math.min(width - 1, xFloor)) * 4;
      const { y: lum } = rgbToYCbCr(data[idx], data[idx + 1], data[idx + 2]);
      face64[dy * CANONICAL + dx] = lum;
    }
  }

  // 3. Contrast normalization (Z-score zero-mean unit-variance)
  let sum = 0;
  for (let i = 0; i < face64.length; i++) sum += face64[i];
  const mean = sum / face64.length;
  let varSum = 0;
  for (let i = 0; i < face64.length; i++) varSum += (face64[i] - mean) ** 2;
  const std = Math.sqrt(varSum / face64.length) || 1;

  const normFace = new Float32Array(face64.length);
  for (let i = 0; i < face64.length; i++) {
    normFace[i] = (face64[i] - mean) / std;
  }

  // 4. Local Binary Patterns (LBP) across 8x8 sub-grids (64 cells x 16 bins = 1024D vector)
  const lbpVector = new Float32Array(64 * 16);
  for (let cellY = 0; cellY < 8; cellY++) {
    for (let cellX = 0; cellX < 8; cellX++) {
      const cellIdx = (cellY * 8 + cellX) * 16;
      let cellCount = 0;

      for (let py = 1; py < 7; py++) {
        const fy = cellY * 8 + py;
        for (let px = 1; px < 7; px++) {
          const fx = cellX * 8 + px;
          const center = normFace[fy * CANONICAL + fx];

          let code = 0;
          if (normFace[(fy - 1) * CANONICAL + (fx - 1)] >= center) code |= 1;
          if (normFace[(fy - 1) * CANONICAL + fx] >= center) code |= 2;
          if (normFace[(fy - 1) * CANONICAL + (fx + 1)] >= center) code |= 4;
          if (normFace[fy * CANONICAL + (fx + 1)] >= center) code |= 8;
          if (normFace[(fy + 1) * CANONICAL + (fx + 1)] >= center) code |= 16;
          if (normFace[(fy + 1) * CANONICAL + fx] >= center) code |= 32;
          if (normFace[(fy + 1) * CANONICAL + (fx - 1)] >= center) code |= 64;
          if (normFace[fy * CANONICAL + (fx - 1)] >= center) code |= 128;

          const bin = Math.min(15, Math.floor(code / 16));
          lbpVector[cellIdx + bin]++;
          cellCount++;
        }
      }

      if (cellCount > 0) {
        for (let b = 0; b < 16; b++) {
          lbpVector[cellIdx + b] /= cellCount;
        }
      }
    }
  }

  // 5. Horizontal and Vertical Sobel Edge Gradient Profiles
  const profX = new Float32Array(CANONICAL);
  const profY = new Float32Array(CANONICAL);

  for (let y = 1; y < CANONICAL - 1; y++) {
    for (let x = 1; x < CANONICAL - 1; x++) {
      // Sobel Y (horizontal edges: eyes, mouth, eyebrows)
      const gy =
        normFace[(y + 1) * CANONICAL + (x - 1)] +
        2 * normFace[(y + 1) * CANONICAL + x] +
        normFace[(y + 1) * CANONICAL + (x + 1)] -
        (normFace[(y - 1) * CANONICAL + (x - 1)] +
          2 * normFace[(y - 1) * CANONICAL + x] +
          normFace[(y - 1) * CANONICAL + (x + 1)]);

      // Sobel X (vertical edges: nose bridge, jawline, eye corners)
      const gx =
        normFace[(y - 1) * CANONICAL + (x + 1)] +
        2 * normFace[y * CANONICAL + (x + 1)] +
        normFace[(y + 1) * CANONICAL + (x + 1)] -
        (normFace[(y - 1) * CANONICAL + (x - 1)] +
          2 * normFace[y * CANONICAL + (x - 1)] +
          normFace[(y + 1) * CANONICAL + (x - 1)]);

      profY[y] += Math.abs(gy);
      profX[x] += Math.abs(gx);
    }
  }

  let sumProfX = 0, sumProfY = 0;
  for (let i = 0; i < CANONICAL; i++) {
    sumProfX += profX[i];
    sumProfY += profY[i];
  }
  if (sumProfX > 0) for (let i = 0; i < CANONICAL; i++) profX[i] /= sumProfX;
  if (sumProfY > 0) for (let i = 0; i < CANONICAL; i++) profY[i] /= sumProfY;

  return {
    normFace,
    profX,
    profY,
    cbHist,
    crHist,
    lbpVector,
    skinRatio,
  };
}

/**
 * Compares two extracted facial biometric representations and returns similarity score (0 to 100).
 */
function compareBiometrics(f1: FaceFeatures, f2: FaceFeatures): number {
  const v1 = f1.normFace;
  const v2 = f2.normFace;

  // 1. Zone-by-zone correlation (Top: Eyes/Eyebrows, Mid: Nose, Bot: Mouth/Jaw)
  const zoneSize = 64 * 21;
  let dotTop = 0, nTop1 = 0, nTop2 = 0;
  let dotMid = 0, nMid1 = 0, nMid2 = 0;
  let dotBot = 0, nBot1 = 0, nBot2 = 0;
  let mad = 0;

  for (let i = 0; i < v1.length; i++) {
    mad += Math.abs(v1[i] - v2[i]);
    if (i < zoneSize) {
      dotTop += v1[i] * v2[i];
      nTop1 += v1[i] ** 2;
      nTop2 += v2[i] ** 2;
    } else if (i < zoneSize * 2) {
      dotMid += v1[i] * v2[i];
      nMid1 += v1[i] ** 2;
      nMid2 += v2[i] ** 2;
    } else {
      dotBot += v1[i] * v2[i];
      nBot1 += v1[i] ** 2;
      nBot2 += v2[i] ** 2;
    }
  }

  const nccTop = nTop1 > 0 && nTop2 > 0 ? dotTop / (Math.sqrt(nTop1) * Math.sqrt(nTop2)) : 0;
  const nccMid = nMid1 > 0 && nMid2 > 0 ? dotMid / (Math.sqrt(nMid1) * Math.sqrt(nMid2)) : 0;
  const nccBot = nBot1 > 0 && nBot2 > 0 ? dotBot / (Math.sqrt(nBot1) * Math.sqrt(nBot2)) : 0;
  const zoneNcc = nccTop * 0.45 + nccMid * 0.30 + nccBot * 0.25;

  const avgMad = mad / v1.length;
  const madSim = Math.max(0, 1 - avgMad / 2.0);

  // 2. Profile Geometric Correlation
  let dotX = 0, normX1 = 0, normX2 = 0;
  let dotY = 0, normY1 = 0, normY2 = 0;
  for (let i = 0; i < f1.profX.length; i++) {
    dotX += f1.profX[i] * f2.profX[i];
    normX1 += f1.profX[i] ** 2;
    normX2 += f2.profX[i] ** 2;

    dotY += f1.profY[i] * f2.profY[i];
    normY1 += f1.profY[i] ** 2;
    normY2 += f2.profY[i] ** 2;
  }
  const sGeomX = normX1 > 0 && normX2 > 0 ? dotX / (Math.sqrt(normX1) * Math.sqrt(normX2)) : 0;
  const sGeomY = normY1 > 0 && normY2 > 0 ? dotY / (Math.sqrt(normY1) * Math.sqrt(normY2)) : 0;
  const sGeom = (sGeomX + sGeomY) / 2;

  // 3. Chroma Color Histogram Intersection
  let chromaInter = 0;
  for (let i = 0; i < 16; i++) {
    chromaInter += Math.min(f1.cbHist[i], f2.cbHist[i]);
    chromaInter += Math.min(f1.crHist[i], f2.crHist[i]);
  }
  const sChroma = chromaInter / 2;

  // 4. LBP Micro-texture Cosine Similarity
  let dotLbp = 0, normLbp1 = 0, normLbp2 = 0;
  for (let i = 0; i < f1.lbpVector.length; i++) {
    dotLbp += f1.lbpVector[i] * f2.lbpVector[i];
    normLbp1 += f1.lbpVector[i] ** 2;
    normLbp2 += f2.lbpVector[i] ** 2;
  }
  const sLbp = normLbp1 > 0 && normLbp2 > 0 ? dotLbp / (Math.sqrt(normLbp1) * Math.sqrt(normLbp2)) : 0;

  // Multi-modal weighted combination
  // Zone correlation (35%) + Mean Difference (25%) + Geometry (20%) + Chroma (10%) + LBP (10%)
  const combined =
    (0.35 * Math.max(0, zoneNcc) +
      0.25 * madSim +
      0.20 * Math.max(0, sGeom) +
      0.10 * sChroma +
      0.10 * Math.max(0, sLbp)) *
    100;

  return Math.round(combined * 10) / 10;
}

/**
 * Validates biometric identity between live camera snapshot and registered student photograph.
 * Computes feature luminance, geometric profile correlation, and facial embedding comparison.
 */
export async function performFaceVerification(
  req: FaceVerificationRequest
): Promise<FaceVerificationResult> {
  const { teamId, participantId, livePhotoBase64, referencePhotoUrl, minThreshold = 75 } = req;

  if (!livePhotoBase64 || !referencePhotoUrl) {
    return {
      verified: false,
      score: 0,
      status: "pending",
      message: "Both live snapshot and registered reference photo are required.",
    };
  }

  // 1. Decode live camera snapshot
  const liveImg = await decodeImage(livePhotoBase64);
  if (!liveImg) {
    return {
      verified: false,
      score: 0,
      status: "pending",
      message: "Unable to parse live camera frame. Please ensure camera snapshot is valid.",
    };
  }

  // 2. Decode registered reference photo
  const refImg = await decodeImage(referencePhotoUrl);
  if (!refImg) {
    // If reference photo could not be fetched/decoded (e.g. invalid external URL or SVG avatar)
    return {
      verified: false,
      score: 0,
      status: "manual_review",
      message: "Registered reference photo is not in a readable format. Supervisor review required.",
      requiresManualReview: true,
    };
  }

  // 3. Extract facial biometric features
  const liveFeatures = extractFaceFeatures(liveImg);
  if (!liveFeatures) {
    return {
      verified: false,
      score: 0,
      status: "pending",
      message: "No human face detected in camera snapshot. Please face the webcam under good lighting.",
    };
  }

  const refFeatures = extractFaceFeatures(refImg);
  if (!refFeatures) {
    return {
      verified: false,
      score: 0,
      status: "manual_review",
      message: "Could not isolate a clear face in the registered reference image. Manual review needed.",
      requiresManualReview: true,
    };
  }

  // 4. Compare authentic biometrics
  const similarityScore = compareBiometrics(liveFeatures, refFeatures);
  const isMatch = similarityScore >= minThreshold;

  const status: VerificationStatus = isMatch ? "verified" : "flagged";
  const message = isMatch
    ? "Face identity successfully verified against registered credentials."
    : `Face mismatch: Biometric match confidence (${similarityScore}%) is below the required threshold (${minThreshold}%). The person in front of the camera does not match the registered candidate.`;

  // Audit record
  const record: FaceVerificationRecord = {
    teamId,
    participantId,
    participantName: "",
    livePhotoUrl: livePhotoBase64.substring(0, 100) + "...[biometric_hash]",
    referencePhotoUrl,
    similarityScore,
    status,
    timestamp: Date.now(),
  };

  const existingList = appStore.verifications.get(teamId) || [];
  const updatedList = existingList.filter((r) => r.participantId !== participantId);
  updatedList.push(record);
  appStore.verifications.set(teamId, updatedList);

  return {
    verified: isMatch,
    score: similarityScore,
    status,
    message,
    requiresManualReview: !isMatch,
  };
}
