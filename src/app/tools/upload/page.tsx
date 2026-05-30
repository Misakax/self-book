"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type UploadState = {
  status: "idle" | "uploading" | "success" | "error";
  message?: string;
  url?: string;
};

export default function UploadToolPage() {
  const [folder, setFolder] = useState("assets");
  const [state, setState] = useState<UploadState>({ status: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];

    if (!file) {
      setState({ status: "error", message: "请先选择文件" });
      return;
    }

    setState({ status: "uploading", message: "上传中，请稍候..." });

    const data = new FormData();
    data.set("file", file);
    data.set("folder", folder || "assets");

    try {
      const response = await fetch("/api/r2-upload", {
        method: "POST",
        body: data,
      });

      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok) {
        setState({ status: "error", message: payload.error ?? "上传失败" });
        return;
      }

      setState({ status: "success", message: "上传成功，复制链接填入文章 assetUrl 即可。", url: payload.url });
      form.reset();
    } catch {
      setState({ status: "error", message: "网络异常，请重试" });
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 sm:px-10">
      <Link href="/" className="text-sm text-[var(--primary)] underline underline-offset-4">
        返回首页
      </Link>
      <h1 className="mt-5 text-4xl font-bold" style={{ fontFamily: "var(--font-title)" }}>
        R2 上传工具
      </h1>
      <p className="mt-4 text-[var(--ink-soft)]">
        在浏览器内上传文件到 Cloudflare R2。适合图片、PDF、压缩包等资源，上传后得到公网链接。
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-2xl bg-card p-6 shadow-[0_6px_24px_rgba(15,23,42,0.08)]">
        <div className="space-y-2">
          <label htmlFor="folder" className="text-sm font-semibold">
            存储目录（R2 key 前缀）
          </label>
          <input
            id="folder"
            type="text"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="assets"
            className="w-full rounded-xl border border-slate-200 px-3 py-2"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="file" className="text-sm font-semibold">
            选择文件（网页上传单文件 {"<="} 25MB）
          </label>
          <input id="file" name="file" type="file" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </div>

        <button
          type="submit"
          disabled={state.status === "uploading"}
          className="rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {state.status === "uploading" ? "上传中..." : "开始上传"}
        </button>
      </form>

      {state.message ? (
        <div className="mt-5 rounded-xl bg-[var(--primary-soft)] p-4 text-sm text-[var(--primary)]">
          <p>{state.message}</p>
          {state.url ? (
            <p className="mt-2 break-all">
              资源链接：
              <a href={state.url} target="_blank" rel="noreferrer" className="underline">
                {state.url}
              </a>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

