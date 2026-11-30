// Compressão de mídia no dispositivo antes do upload, para economizar Storage.
// Imagens: reduz resolução e recodifica. Vídeos: re-encoda em 720p com bitrate baixo.

export type MediaKind = "imagem" | "video" | "arquivo";

export function kindOf(file: File): MediaKind {
  if (file.type.startsWith("image/")) return "imagem";
  if (file.type.startsWith("video/")) return "video";
  return "arquivo";
}

const IMG_MAX = 1600;
const VIDEO_MAX_H = 720;
const VIDEO_BITRATE = 1_200_000;

export async function comprimirImagem(file: File): Promise<File> {
  if (file.type === "image/gif" || file.type === "image/svg+xml") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const escala = Math.min(1, IMG_MAX / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * escala);
    const h = Math.round(bitmap.height * escala);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.72),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], trocarExtensao(file.name, "webp"), { type: "image/webp" });
  } catch {
    return file;
  }
}

export async function comprimirVideo(file: File): Promise<File> {
  if (typeof MediaRecorder === "undefined") return file;
  const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(
    (m) => MediaRecorder.isTypeSupported(m),
  );
  if (!mime) return file;

  try {
    const video = document.createElement("video");
    video.src = URL.createObjectURL(file);
    video.muted = true;
    video.playsInline = true;
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("vídeo inválido"));
    });

    const escala = Math.min(1, VIDEO_MAX_H / (video.videoHeight || VIDEO_MAX_H));
    const w = Math.round((video.videoWidth || 640) * escala) & ~1;
    const h = Math.round((video.videoHeight || 360) * escala) & ~1;

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: VIDEO_BITRATE });
    const pedacos: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) pedacos.push(e.data);
    };

    const pronto = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start(500);
    await video.play();

    let raf = 0;
    const desenhar = () => {
      ctx.drawImage(video, 0, 0, w, h);
      raf = requestAnimationFrame(desenhar);
    };
    desenhar();

    await new Promise<void>((resolve) => {
      video.onended = () => resolve();
    });
    cancelAnimationFrame(raf);
    recorder.stop();
    await pronto;
    URL.revokeObjectURL(video.src);

    const blob = new Blob(pedacos, { type: "video/webm" });
    if (!blob.size || blob.size >= file.size) return file;
    return new File([blob], trocarExtensao(file.name, "webm"), { type: "video/webm" });
  } catch {
    return file;
  }
}

export async function comprimir(file: File): Promise<File> {
  const tipo = kindOf(file);
  if (tipo === "imagem") return comprimirImagem(file);
  if (tipo === "video") return comprimirVideo(file);
  return file;
}

function trocarExtensao(nome: string, ext: string) {
  const base = nome.replace(/\.[^.]+$/, "") || "arquivo";
  return `${base}.${ext}`;
}

export function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
