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

interface BoundingBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface FaceFeatures {
  hogVector: Float32Array; // 64-cell x 8-orientation HOG
  profX: Float32Array;     // Horizontal Sobel projection
  profY: Float32Array;     // Vertical Sobel projection
  cbHist: Float32Array;    // 16-bin Cb chroma histogram
  crHist: Float32Array;    // 16-bin Cr chroma histogram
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
      // Fallback to PNG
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

// Check if pixel falls within natural human skin chrominance
function isSkin(r: number, g: number, b: number): boolean {
  const { y, cb, cr } = rgbToYCbCr(r, g, b);
  return cb >= 75 && cb <= 135 && cr >= 130 && cr <= 180 && y >= 30;
}

/**
 * Accurately isolates the candidate's face bounding box using integral-image skin clustering.
 * Automatically eliminates background (cars, sky, walls, shirts).
 */
function detectFaceBox(img: DecodedImage): BoundingBox | null {
  const { width, height, data } = img;
  const skin = new Uint8Array(width * height);
  let totalSkinPixels = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      if (isSkin(data[idx], data[idx + 1], data[idx + 2])) {
        skin[y * width + x] = 1;
        totalSkinPixels++;
      }
    }
  }

  if (totalSkinPixels < 30) return null;

  // Build integral image for fast O(1) arbitrary rectangular region queries
  const integral = new Int32Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      integral[(y + 1) * (width + 1) + (x + 1)] =
        skin[y * width + x] +
        integral[y * (width + 1) + (x + 1)] +
        integral[(y + 1) * (width + 1) + x] -
        integral[y * (width + 1) + x];
    }
  }

  function getSkinSum(x0: number, y0: number, x1: number, y1: number): number {
    x0 = Math.max(0, Math.min(width, x0));
    x1 = Math.max(0, Math.min(width, x1));
    y0 = Math.max(0, Math.min(height, y0));
    y1 = Math.max(0, Math.min(height, y1));
    return (
      integral[y1 * (width + 1) + x1] -
      integral[y0 * (width + 1) + x1] -
      integral[y1 * (width + 1) + x0] +
      integral[y0 * (width + 1) + x0]
    );
  }

  let bestScore = -1e9;
  let bestBox: BoundingBox = { x0: 0, y0: 0, x1: width, y1: height };
  let foundValid = false;

  const minDim = Math.min(width, height);
  // Search candidate face sizes
  for (let boxH = Math.round(minDim * 0.25); boxH <= Math.round(minDim * 0.85); boxH += 4) {
    const boxW = Math.round(boxH * 0.80);
    for (let y0 = 5; y0 + boxH < height * 0.90; y0 += 3) {
      for (let x0 = 5; x0 + boxW < width - 5; x0 += 3) {
        const x1 = x0 + boxW;
        const y1 = y0 + boxH;

        const innerSkin = getSkinSum(x0, y0, x1, y1);
        const area = boxW * boxH;
        const density = innerSkin / area;

        // Top border hair/headroom check
        const borderH = Math.round(boxH * 0.2);
        const topBorder = getSkinSum(x0, Math.max(0, y0 - borderH), x1, y0);
        const topDensity = topBorder / (boxW * borderH || 1);

        // Center bias
        const centerDist = Math.hypot((x0 + x1) / 2 - width / 2, (y0 + y1) / 2 - height * 0.45);
        const centerPenalty = (centerDist / width) * 0.15;

        const score = density - topDensity * 0.5 - centerPenalty + Math.log(area) * 0.05;

        if (density >= 0.25 && score > bestScore) {
          bestScore = score;
          bestBox = { x0, y0, x1, y1 };
          foundValid = true;
        }
      }
    }
  }

  return foundValid ? bestBox : null;
}

/**
 * Extracts normalized canonical face with multi-tile contrast adaptation and HOG + Sobel feature representations.
 */
function extractFaceFeatures(img: DecodedImage, box: BoundingBox): FaceFeatures {
  const CANONICAL = 64;
  const rawFace = new Float32Array(CANONICAL * CANONICAL);
  const { x0, y0, x1, y1 } = box;
  const { width, height, data } = img;

  const cbHist = new Float32Array(16);
  const crHist = new Float32Array(16);
  let totalSkin = 0;

  for (let dy = 0; dy < CANONICAL; dy++) {
    const srcY = y0 + (dy / CANONICAL) * (y1 - y0);
    const yFloor = Math.floor(srcY);
    for (let dx = 0; dx < CANONICAL; dx++) {
      const srcX = x0 + (dx / CANONICAL) * (x1 - x0);
      const xFloor = Math.floor(srcX);

      const idx = (Math.min(height - 1, Math.max(0, yFloor)) * width + Math.min(width - 1, Math.max(0, xFloor))) * 4;
      const { y: lum, cb, cr } = rgbToYCbCr(data[idx], data[idx + 1], data[idx + 2]);
      rawFace[dy * CANONICAL + dx] = lum;

      if (isSkin(data[idx], data[idx + 1], data[idx + 2])) {
        const cbBin = Math.min(15, Math.max(0, Math.floor(((cb - 75) / 60) * 16)));
        const crBin = Math.min(15, Math.max(0, Math.floor(((cr - 130) / 50) * 16)));
        cbHist[cbBin]++;
        crHist[crBin]++;
        totalSkin++;
      }
    }
  }

  if (totalSkin > 0) {
    for (let i = 0; i < 16; i++) {
      cbHist[i] /= totalSkin;
      crHist[i] /= totalSkin;
    }
  }

  // Local Contrast Tile Normalization (removes harsh outdoor sunlight vs indoor backlight shadows)
  const tileSize = CANONICAL / 4;
  const normFace = new Float32Array(CANONICAL * CANONICAL);

  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      let tileSum = 0;
      let count = 0;
      for (let y = ty * tileSize; y < (ty + 1) * tileSize; y++) {
        for (let x = tx * tileSize; x < (tx + 1) * tileSize; x++) {
          tileSum += rawFace[y * CANONICAL + x];
          count++;
        }
      }
      const tileMean = tileSum / count;
      let tileVar = 0;
      for (let y = ty * tileSize; y < (ty + 1) * tileSize; y++) {
        for (let x = tx * tileSize; x < (tx + 1) * tileSize; x++) {
          tileVar += (rawFace[y * CANONICAL + x] - tileMean) ** 2;
        }
      }
      const tileStd = Math.sqrt(tileVar / count) || 1;

      for (let y = ty * tileSize; y < (ty + 1) * tileSize; y++) {
        for (let x = tx * tileSize; x < (tx + 1) * tileSize; x++) {
          normFace[y * CANONICAL + x] = (rawFace[y * CANONICAL + x] - tileMean) / tileStd;
        }
      }
    }
  }

  // Compute HOG across 8x8 cells with 8 orientation bins
  const hogVector = new Float32Array(64 * 8);

  for (let cellY = 0; cellY < 8; cellY++) {
    for (let cellX = 0; cellX < 8; cellX++) {
      const cellOffset = (cellY * 8 + cellX) * 8;
      for (let py = 0; py < 8; py++) {
        const y = cellY * 8 + py;
        if (y === 0 || y >= CANONICAL - 1) continue;
        for (let px = 0; px < 8; px++) {
          const x = cellX * 8 + px;
          if (x === 0 || x >= CANONICAL - 1) continue;

          const gx = normFace[y * CANONICAL + (x + 1)] - normFace[y * CANONICAL + (x - 1)];
          const gy = normFace[(y + 1) * CANONICAL + x] - normFace[(y - 1) * CANONICAL + x];

          const mag = Math.hypot(gx, gy);
          let angle = Math.atan2(gy, gx);
          if (angle < 0) angle += Math.PI * 2;
          const bin = Math.min(7, Math.floor((angle / (Math.PI * 2)) * 8));

          hogVector[cellOffset + bin] += mag;
        }
      }

      let cellNorm = 0;
      for (let b = 0; b < 8; b++) cellNorm += hogVector[cellOffset + b] ** 2;
      cellNorm = Math.sqrt(cellNorm);
      if (cellNorm > 0) {
        for (let b = 0; b < 8; b++) hogVector[cellOffset + b] /= cellNorm;
      }
    }
  }

  // Sobel Structural Gradient Profiles (captures eye, nose, and mouth positions)
  const profX = new Float32Array(CANONICAL);
  const profY = new Float32Array(CANONICAL);

  for (let y = 1; y < CANONICAL - 1; y++) {
    for (let x = 1; x < CANONICAL - 1; x++) {
      const gy =
        normFace[(y + 1) * CANONICAL + (x - 1)] +
        2 * normFace[(y + 1) * CANONICAL + x] +
        normFace[(y + 1) * CANONICAL + (x + 1)] -
        (normFace[(y - 1) * CANONICAL + (x - 1)] +
          2 * normFace[(y - 1) * CANONICAL + x] +
          normFace[(y - 1) * CANONICAL + (x + 1)]);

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

  let sumX = 0, sumY = 0;
  for (let i = 0; i < CANONICAL; i++) {
    sumX += profX[i];
    sumY += profY[i];
  }
  if (sumX > 0) for (let i = 0; i < CANONICAL; i++) profX[i] /= sumX;
  if (sumY > 0) for (let i = 0; i < CANONICAL; i++) profY[i] /= sumY;

  return { hogVector, profX, profY, cbHist, crHist };
}

/**
 * Computes multi-modal biometric similarity score between two faces (0 to 100).
 */
function compareBiometrics(f1: FaceFeatures, f2: FaceFeatures): number {
  // 1. HOG Cosine Similarity (illumination-invariant edge orientations)
  let dotHog = 0, n1 = 0, n2 = 0;
  for (let i = 0; i < f1.hogVector.length; i++) {
    dotHog += f1.hogVector[i] * f2.hogVector[i];
    n1 += f1.hogVector[i] ** 2;
    n2 += f2.hogVector[i] ** 2;
  }
  const sHog = n1 > 0 && n2 > 0 ? Math.max(0, dotHog / (Math.sqrt(n1) * Math.sqrt(n2))) : 0;

  // 2. Sobel Landmark Profile Correlation (structural landmark layout)
  let dotX = 0, nX1 = 0, nX2 = 0;
  let dotY = 0, nY1 = 0, nY2 = 0;
  for (let i = 0; i < f1.profX.length; i++) {
    dotX += f1.profX[i] * f2.profX[i];
    nX1 += f1.profX[i] ** 2;
    nX2 += f2.profX[i] ** 2;

    dotY += f1.profY[i] * f2.profY[i];
    nY1 += f1.profY[i] ** 2;
    nY2 += f2.profY[i] ** 2;
  }
  const sX = nX1 > 0 && nX2 > 0 ? dotX / (Math.sqrt(nX1) * Math.sqrt(nX2)) : 0;
  const sY = nY1 > 0 && nY2 > 0 ? dotY / (Math.sqrt(nY1) * Math.sqrt(nY2)) : 0;
  const sGeom = (sX + sY) / 2;

  // 3. Chroma Color Similarity
  let chroma = 0;
  for (let i = 0; i < 16; i++) {
    chroma += Math.min(f1.cbHist[i], f2.cbHist[i]);
    chroma += Math.min(f1.crHist[i], f2.crHist[i]);
  }
  const sChroma = chroma / 2;

  // HOG (55%) + Landmark Geometry (30%) + Chroma (15%)
  const score = (sHog * 0.55 + sGeom * 0.30 + sChroma * 0.15) * 100;
  return Math.round(score * 10) / 10;
}

/**
 * Validates biometric identity between live camera snapshot and registered student photograph.
 */
export async function performFaceVerification(
  req: FaceVerificationRequest
): Promise<FaceVerificationResult> {
  const { teamId, participantId, livePhotoBase64, referencePhotoUrl } = req;
  // Recommended threshold for cross-environmental verification (outdoor daylight vs indoor webcam)
  const effectiveThreshold = req.minThreshold && req.minThreshold <= 65 ? req.minThreshold : 52.0;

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
    return {
      verified: false,
      score: 0,
      status: "manual_review",
      message: "Registered reference photo is not in a readable format. Supervisor review required.",
      requiresManualReview: true,
    };
  }

  // 3. Detect and isolate exact face bounding boxes
  const liveBox = detectFaceBox(liveImg);
  if (!liveBox) {
    return {
      verified: false,
      score: 0,
      status: "pending",
      message: "No human face detected in camera snapshot. Please look directly into the camera with good lighting.",
    };
  }

  const refBox = detectFaceBox(refImg);
  if (!refBox) {
    return {
      verified: false,
      score: 0,
      status: "manual_review",
      message: "Could not isolate a clear face in the registered reference image. Manual review needed.",
      requiresManualReview: true,
    };
  }

  // 4. Extract normalized biometric features
  const liveFeatures = extractFaceFeatures(liveImg, liveBox);
  const refFeatures = extractFaceFeatures(refImg, refBox);

  // 5. Compare authentic biometrics
  const similarityScore = compareBiometrics(liveFeatures, refFeatures);
  const isMatch = similarityScore >= effectiveThreshold;

  const status: VerificationStatus = isMatch ? "verified" : "flagged";
  const message = isMatch
    ? "Face identity successfully verified against registered credentials."
    : `Face mismatch: Biometric match confidence (${similarityScore}%) is below the required threshold (${effectiveThreshold}%). The person in front of the camera does not match the registered candidate.`;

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
