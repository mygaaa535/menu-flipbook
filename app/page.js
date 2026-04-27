"use client";
import React, { useEffect, useState, useRef } from "react";
import HTMLFlipBook from "react-pageflip";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  orderBy,
  query,
  doc,
  getDoc,
} from "firebase/firestore";

// ✅ FIX: Each page MUST be a forwardRef component for react-pageflip
const Page = React.forwardRef(({ children, className = "" }, ref) => {
  return (
    <div
      ref={ref}
      className={`relative w-full h-full overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
});
Page.displayName = "Page";

export default function Home() {
  const [menuItems, setMenuItems] = useState([]);
  const [covers, setCovers] = useState({ coverUrl: "", backUrl: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const bookRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const docRef = doc(db, "settings", "general");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setCovers(docSnap.data());
        }
        const q = query(collection(db, "menu"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setMenuItems(data);
      } catch (err) {
        console.error("Дата уншихад алдаа:", err);
        setError("Өгөгдөл ачаалахад алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalPages = menuItems.length + 2; // cover + items + back

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d]">
        <div className="flex flex-col items-center gap-5">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-2 border-orange-500/20"></div>
            <div className="absolute inset-0 rounded-full border-t-2 border-orange-500 animate-spin"></div>
          </div>
          <p className="text-orange-300 font-light tracking-[0.3em] text-sm uppercase">
            Цэс ачааллаж байна
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d]">
        <div className="border border-red-800 bg-red-950/50 text-red-300 px-8 py-5 rounded-2xl text-sm">
          {error}
        </div>
      </div>
    );
  }

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen p-4"
      style={{
        background:
          "radial-gradient(ellipse at center, #1c1008 0%, #0d0d0d 70%)",
      }}
    >
      {/* Decorative top label */}
      <p className="text-orange-400/60 tracking-[0.4em] text-xs uppercase mb-6 font-light">
        Манай hha Ресторан
      </p>

      {menuItems.length > 0 ? (
        <>
          <HTMLFlipBook
            ref={bookRef}
            width={420}
            height={600}
            size="fixed"
            showCover={true}
            className="shadow-[0_40px_80px_rgba(0,0,0,0.8)]"
            onFlip={(e) => setCurrentPage(e.data)}
            mobileScrollSupport={true}
            usePortrait={false}
            startPage={0}
            drawShadow={true}
            flippingTime={700}
            style={{}}
          >
            {/* ── COVER PAGE ── */}
            <Page>
              <div
                className="w-full h-full flex flex-col items-center justify-center"
                style={{
                  // ✅ FIX: Use inline style for background so it always fills
                  background: covers.coverUrl
                    ? `linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.10)) center/cover no-repeat, url(${covers.coverUrl}) center/cover no-repeat`
                    : "linear-gradient(135deg, #b45309 0%, #92400e 50%, #78350f 100%)",
                  width: "100%",
                  height: "100%",
                }}
              >
                {/* Golden border frame */}
                <div className="absolute inset-4 border border-amber-400/40 pointer-events-none" />
                <div className="absolute inset-6 border border-amber-400/20 pointer-events-none" />
              </div>
            </Page>

            {/* ── MENU ITEM PAGES ── */}
            {menuItems.map((item, idx) => (
              <Page key={item.id}>
                <div className="w-full h-full bg-[#faf7f2] flex flex-col">
                  {/* Image section — 60% height */}
                  <div className="relative shrink-0" style={{ height: "60%" }}>
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-orange-100 to-amber-50 flex items-center justify-center">
                        <span className="text-5xl">🍽️</span>
                      </div>
                    )}
                    {/* Subtle gradient overlay at bottom of image */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-[#faf7f2] to-transparent" />

                    {/* Page number badge */}
                    <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full tracking-wider">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                  </div>

                  {/* Info section */}
                  <div className="flex flex-col grow justify-between px-8 py-6">
                    <div>
                      {/* Thin decorative top line */}
                      <div className="w-10 h-0.5 bg-orange-400 mb-4" />
                      <h3 className="text-2xl font-bold text-gray-800 uppercase tracking-wide leading-tight">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-end justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-orange-600 leading-none">
                          {item.price?.toLocaleString()}
                        </span>
                        <span className="text-base font-bold text-orange-500 mb-0.5">
                          ₮
                        </span>
                      </div>
                      {/* Subtle decorative element */}
                      <div className="text-orange-200 text-4xl font-black opacity-30 leading-none">
                        ✦
                      </div>
                    </div>
                  </div>
                </div>
              </Page>
            ))}

            {/* ── BACK COVER ── */}
            <Page>
              <div
                className="w-full h-full flex flex-col items-center justify-center"
                style={{
                  background: covers.backUrl
                    ? `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)) center/cover no-repeat, url(${covers.backUrl}) center/cover no-repeat`
                    : "linear-gradient(135deg, #92400e 0%, #78350f 50%, #451a03 100%)",
                  width: "100%",
                  height: "100%",
                }}
              >
                <div className="absolute inset-4 border border-amber-400/40 pointer-events-none" />
                <div className="absolute inset-6 border border-amber-400/20 pointer-events-none" />

                <div className="relative z-10 flex flex-col items-center px-10 text-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-px w-10 bg-amber-400/70" />
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <div className="h-px w-10 bg-amber-400/70" />
                  </div>
                  <h2
                    className="text-4xl font-bold text-white tracking-widest"
                    style={{ textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}
                  >
                    Баярлалаа!
                  </h2>
                  <p className="text-amber-200/70 text-sm tracking-[0.2em] font-light">
                    Танд амттай хоолыг хүсье
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="h-px w-10 bg-amber-400/70" />
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <div className="h-px w-10 bg-amber-400/70" />
                  </div>
                </div>
              </div>
            </Page>
          </HTMLFlipBook>

          {/* Page indicator */}
          <div className="mt-6 flex items-center gap-3 text-gray-500 text-xs tracking-widest">
            <button
              onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
              className="text-orange-400 hover:text-orange-300 transition-colors px-2 py-1"
            >
              ← Өмнөх
            </button>
            <span>
              {currentPage + 1} / {totalPages}
            </span>
            <button
              onClick={() => bookRef.current?.pageFlip()?.flipNext()}
              className="text-orange-400 hover:text-orange-300 transition-colors px-2 py-1"
            >
              Дараах →
            </button>
          </div>
        </>
      ) : (
        <div className="text-gray-500 text-sm tracking-widest">
          Цэс одоогоор хоосон байна.
        </div>
      )}
    </main>
  );
}
