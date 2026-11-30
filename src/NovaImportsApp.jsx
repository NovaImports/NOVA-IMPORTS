import React, { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, onSnapshot } from "firebase/firestore";
import { ShoppingBag, Globe, Sparkles, CheckCircle2 } from "lucide-react";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "nova-imports-81dae.firebaseapp.com",
  projectId: "nova-imports-81dae",
  storageBucket: "nova-imports-81dae.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SAMPLE_PRODUCTS = [
  {
    id: "1",
    name: "Wireless ANC Studio Headphones",
    category: "Tech & Audio",
    priceGHS: 680,
    priceNGN: 82000,
    badge: "Fast Air Cargo",
  },
  {
    id: "2",
    name: "Portable Solar Power Bank 30,000mAh",
    category: "Power & Essentials",
    priceGHS: 520,
    priceNGN: 63000,
    badge: "Best Seller",
  },
  {
    id: "3",
    name: "Smart Fitness Band Pro",
    category: "Wearables",
    priceGHS: 390,
    priceNGN: 47000,
    badge: "New Arrival",
  },
];

export default function NovaImportsApp() {
  const [region, setRegion] = useState("GH");
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        signInAnonymously(auth).catch(() => {});
      }
    });

    const unsubProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        if (!snapshot.empty) {
          setProducts(
            snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
          );
        }
      },
      () => {}
    );

    return () => {
      unsubAuth();
      unsubProducts();
    };
  }, []);

  const formatPrice = (item) => {
    if (region === "GH") {
      return `₵${Number(item.priceGHS || 0).toLocaleString()}`;
    }
    return `₦${Number(item.priceNGN || 0).toLocaleString()}`;
  };

  const addToCart = (item) => {
    setOrderPlaced(false);
    setCart((prev) => [...prev, item]);
  };

  const totalAmount = cart.reduce((sum, item) => {
    return sum + Number(region === "GH" ? item.priceGHS || 0 : item.priceNGN || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-24">
      <header className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="font-bold tracking-wide text-lg">Nova Imports</span>
        </div>

        <button
          onClick={() => setRegion(region === "GH" ? "NG" : "GH")}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-full text-xs font-medium"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-400" />
          <span>{region === "GH" ? "Ghana (GHS)" : "Nigeria (NGN)"}</span>
        </button>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-5 space-y-5">
        <section className="rounded-2xl bg-gradient-to-br from-indigo-600/30 via-slate-900 to-amber-500/20 border border-slate-800 p-4">
          <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
            {region === "GH" ? "Accra & Kumasi Delivery" : "Lagos & Abuja Delivery"}
          </p>
          <h1 className="text-xl font-bold mt-1">
            Curated Global Imports for {region === "GH" ? "Ghana" : "Nigeria"}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Reliable sourcing, transparent pricing, and fast mobile checkout.
          </p>
          {user && (
            <p className="text-[11px] text-emerald-400 mt-2">
              Connected • Session Active
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Featured Imports
          </h2>
          {products.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between gap-3"
            >
              <div>
                <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 mb-1">
                  {item.badge || item.category || "Import"}
                </span>
                <h3 className="font-semibold text-base">{item.name}</h3>
                <p className="text-emerald-400 font-bold mt-1">
                  {formatPrice(item)}
                </p>
              </div>

              <button
                onClick={() => addToCart(item)}
                className="shrink-0 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm px-3.5 py-2 rounded-xl"
              >
                Add
              </button>
            </div>
          ))}
        </section>

        {orderPlaced && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 p-3.5 flex items-center gap-2.5 text-emerald-300 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Order summary ready! We can wire live Firestore orders next.</span>
          </div>
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span>{cart.length} items</span>
            <span className="text-slate-500">•</span>
            <span className="font-bold text-white">
              {region === "GH"
                ? `₵${totalAmount.toLocaleString()}`
                : `₦${totalAmount.toLocaleString()}`}
            </span>
          </div>

          <button
            onClick={() => cart.length > 0 && setOrderPlaced(true)}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold text-sm px-4 py-2 rounded-xl"
            disabled={cart.length === 0}
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
