import { ENV } from "./_core/env";

function storageApi(path: string) {
  if (!ENV.forgeApiUrl || !ENV.forgeApiKey) throw new Error("التخزين الخاص غير مهيأ لهذا المشروع.");
  return `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/storage/${path}`;
}

async function signedUrl(path: string, mode: "put" | "get") {
  const url = new URL(storageApi(`presign/${mode}`));
  url.searchParams.set("path", path);
  if (mode === "get") url.searchParams.set("expires", "300");
  const response = await fetch(url, { headers: { Authorization: `Bearer ${ENV.forgeApiKey}` } });
  const payload = await response.json() as { url?: string; error?: string };
  if (!response.ok || !payload.url) throw new Error(payload.error || `تعذر الحصول على رابط التخزين (${response.status}).`);
  return payload.url;
}

export async function uploadPrivateObject(path: string, bytes: Buffer, contentType: string) {
  const url = await signedUrl(path, "put");
  const response = await fetch(url, { method: "PUT", headers: { "Content-Type": contentType }, body: new Uint8Array(bytes) });
  if (!response.ok) throw new Error(`فشل رفع الملف إلى التخزين الخاص (${response.status}).`);
}

export async function getPrivateObjectUrl(path: string) {
  return signedUrl(path, "get");
}
