"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
} from "firebase/firestore";
import Link from "next/link";

const API_KEY = "ece69aeff9c38513c660aea911429a4e";

const uploadToImgBB = async (imageFile) => {
  const formData = new FormData();
  formData.append("image", imageFile);
  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${API_KEY}`,
    {
      method: "POST",
      body: formData,
    },
  );
  const result = await response.json();
  if (!result.success) throw new Error("ImgBB upload failed");
  return result.data.url;
};

function ImagePreview({ file, label }) {
  const [url, setUrl] = useState(null);
  useState(() => {
    if (file) setUrl(URL.createObjectURL(file));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  });

  if (!file) return null;
  const objectUrl = URL.createObjectURL(file);
  return (
    <div className="mt-2 rounded-xl overflow-hidden border border-amber-800/30">
      <img src={objectUrl} alt={label} className="w-full h-36 object-cover" />
    </div>
  );
}

export default function AdminPage() {
  const [dishName, setDishName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [menuSuccess, setMenuSuccess] = useState(false);

  const [coverImg, setCoverImg] = useState(null);
  const [backImg, setBackImg] = useState(null);
  const [loadingCovers, setLoadingCovers] = useState(false);
  const [coverSuccess, setCoverSuccess] = useState(false);

  const handleAddMenu = async (e) => {
    e.preventDefault();
    if (!dishName || !price || !image)
      return alert("Хоолны мэдээллийг гүйцэд оруулна уу!");

    setLoadingMenu(true);
    setMenuSuccess(false);
    try {
      const imageUrl = await uploadToImgBB(image);
      await addDoc(collection(db, "menu"), {
        name: dishName,
        price: Number(price),
        imageUrl,
        createdAt: serverTimestamp(),
      });
      setMenuSuccess(true);
      setDishName("");
      setPrice("");
      setImage(null);
      setTimeout(() => setMenuSuccess(false), 3000);
    } catch {
      alert("Алдаа гарлаа! Дахин оролдоно уу.");
    } finally {
      setLoadingMenu(false);
    }
  };

  const handleUpdateCovers = async (e) => {
    e.preventDefault();
    if (!coverImg && !backImg)
      return alert("Ядаж нэг хавтасны зураг сонгоно уу!");

    setLoadingCovers(true);
    setCoverSuccess(false);
    try {
      let updates = {};
      if (coverImg) updates.coverUrl = await uploadToImgBB(coverImg);
      if (backImg) updates.backUrl = await uploadToImgBB(backImg);
      await setDoc(doc(db, "settings", "general"), updates, { merge: true });
      setCoverSuccess(true);
      setCoverImg(null);
      setBackImg(null);
      setTimeout(() => setCoverSuccess(false), 3000);
    } catch {
      alert("Хавтас солиход алдаа гарлаа.");
    } finally {
      setLoadingCovers(false);
    }
  };

  const inputClass =
    "w-full bg-[#1a1208] border border-amber-900/40 text-amber-50 placeholder-amber-900/60 p-3 rounded-xl outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all text-sm";

  return (
    <div
      className="min-h-screen p-6 pb-24"
      style={{
        background: "radial-gradient(ellipse at top, #1c1008 0%, #0d0d0d 70%)",
      }}
    >
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-10 pt-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-px w-12 bg-amber-700/60" />
            <span className="text-amber-500 text-xs tracking-[0.4em] uppercase">
              Удирдлага
            </span>
            <div className="h-px w-12 bg-amber-700/60" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-wide">
            Admin Panel
          </h1>
          <Link
            href="/"
            className="inline-block mt-3 text-orange-400 hover:text-orange-300 text-xs tracking-widest uppercase transition-colors"
          >
            ← Цэс харах
          </Link>
        </div>

        {/* ADD MENU ITEM */}
        <div className="bg-[#120d05] border border-amber-900/30 rounded-3xl p-7 mb-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-orange-500/15 rounded-lg flex items-center justify-center text-lg">
              🍽️
            </div>
            <h2 className="text-lg font-bold text-amber-100 tracking-wide">
              Шинэ хоол нэмэх
            </h2>
          </div>

          <form onSubmit={handleAddMenu} className="space-y-4">
            <input
              type="text"
              placeholder="Хоолны нэр"
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              className={inputClass}
            />
            <div className="relative">
              <input
                type="number"
                placeholder="Үнэ (₮)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={inputClass + " pr-10"}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-orange-500 font-bold text-sm">
                ₮
              </span>
            </div>

            <div>
              <label className="block text-amber-500/80 text-xs tracking-widest uppercase mb-2">
                Хоолны зураг
              </label>
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-amber-900/40 rounded-xl p-5 cursor-pointer hover:border-orange-500/50 transition-colors bg-[#1a1208]">
                <input
                  type="file"
                  onChange={(e) => setImage(e.target.files[0])}
                  className="hidden"
                  accept="image/*"
                />
                {image ? (
                  <div className="w-full">
                    <img
                      src={URL.createObjectURL(image)}
                      alt="preview"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <p className="text-center text-amber-600 text-xs mt-2">
                      {image.name}
                    </p>
                  </div>
                ) : (
                  <>
                    <span className="text-3xl mb-2">📷</span>
                    <span className="text-amber-700 text-sm">Зураг сонгох</span>
                    <span className="text-amber-900 text-xs mt-1">
                      JPG, PNG, WEBP
                    </span>
                  </>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={loadingMenu}
              className="w-full py-4 rounded-xl font-bold tracking-widest text-sm uppercase transition-all
                bg-linear-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400
                text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-900/30"
            >
              {loadingMenu ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Хуулж байна...
                </span>
              ) : menuSuccess ? (
                "✓ Амжилттай нэмэгдлээ!"
              ) : (
                "Цэс рүү нэмэх"
              )}
            </button>
          </form>
        </div>

        {/* COVER IMAGES */}
        <div className="bg-[#120d05] border border-amber-900/30 rounded-3xl p-7 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-amber-500/15 rounded-lg flex items-center justify-center text-lg">
              📖
            </div>
            <h2 className="text-lg font-bold text-amber-100 tracking-wide">
              Хавтас тохируулах
            </h2>
          </div>

          <form onSubmit={handleUpdateCovers} className="space-y-5">
            {/* Cover */}
            <div>
              <label className="block text-amber-500/80 text-xs tracking-widest uppercase mb-2">
                Нүүр хавтас
              </label>
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-amber-900/40 rounded-xl p-4 cursor-pointer hover:border-orange-500/50 transition-colors bg-[#1a1208]">
                <input
                  type="file"
                  onChange={(e) => setCoverImg(e.target.files[0])}
                  className="hidden"
                  accept="image/*"
                />
                {coverImg ? (
                  <div className="w-full">
                    <img
                      src={URL.createObjectURL(coverImg)}
                      alt="cover preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <p className="text-center text-amber-600 text-xs mt-2">
                      {coverImg.name}
                    </p>
                  </div>
                ) : (
                  <>
                    <span className="text-2xl mb-1">🖼️</span>
                    <span className="text-amber-700 text-sm">
                      Нүүр зураг сонгох
                    </span>
                  </>
                )}
              </label>
            </div>

            {/* Back Cover */}
            <div>
              <label className="block text-amber-500/80 text-xs tracking-widest uppercase mb-2">
                Арын хавтас
              </label>
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-amber-900/40 rounded-xl p-4 cursor-pointer hover:border-orange-500/50 transition-colors bg-[#1a1208]">
                <input
                  type="file"
                  onChange={(e) => setBackImg(e.target.files[0])}
                  className="hidden"
                  accept="image/*"
                />
                {backImg ? (
                  <div className="w-full">
                    <img
                      src={URL.createObjectURL(backImg)}
                      alt="back cover preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <p className="text-center text-amber-600 text-xs mt-2">
                      {backImg.name}
                    </p>
                  </div>
                ) : (
                  <>
                    <span className="text-2xl mb-1">🖼️</span>
                    <span className="text-amber-700 text-sm">
                      Арын зураг сонгох
                    </span>
                  </>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={loadingCovers}
              className="w-full py-4 rounded-xl font-bold tracking-widest text-sm uppercase transition-all
                bg-lanier-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500
                text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-900/30"
            >
              {loadingCovers ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Хуулж байна...
                </span>
              ) : coverSuccess ? (
                "✓ Хавтас шинэчлэгдлээ!"
              ) : (
                "Хавтас шинэчлэх"
              )}
            </button>
          </form>
        </div>

        {/* Link to preview */}
        <div className="text-center mt-6">
          <Link
            href="/preview"
            className="text-amber-600 hover:text-amber-400 text-xs tracking-widest uppercase transition-colors"
          >
            Цэсийн жагсаалт харах →
          </Link>
        </div>
      </div>
    </div>
  );
}
