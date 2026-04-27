"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, deleteDoc } from "firebase/firestore";
import Link from "next/link";

export default function Preview() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const deleteDish = async (id) => {
    // if (!confirm("Та энэ хоолыг устгахдаа итгэлтэй байна уу?")) return;

    try {
      setDeletingId(id);
      await deleteDoc(doc(db, "menu", id));
      setMenuItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError("Хоолыг устгахад алдаа гарлаа");
      console.error("Delete error:", err);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError(null);
        const querySnapshot = await getDocs(collection(db, "menu"));
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMenuItems(data);
      } catch (err) {
        setError("Цэсийг ачаалахад алдаа гарлаа");
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-orange-600 text-center">
          Манай Рестораны Цэс
        </h1>
        <Link href="/admin" className="text-blue-600 hover:underline">
          Admin
        </Link>

        {loading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow bg-white"
                >
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    {item.name}
                  </h2>
                  <p className="text-2xl font-bold text-orange-600 mb-4">
                    {item.price} ₮
                  </p>
                  <button
                    onClick={() => deleteDish(item.id)}
                    disabled={deletingId === item.id}
                    className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    {deletingId === item.id ? "Устгаж байна..." : "Устгах"}
                  </button>
                </div>
              ))}
            </div>

            {menuItems.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">
                  Одоогоор цэс хоосон байна.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
