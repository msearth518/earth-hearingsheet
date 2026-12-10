import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  Save,
  Send,
  X,
  Plus,
  Trash2,
  Lock,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Check,
  HelpCircle,
  Link2
} from "lucide-react";

// ==========================================
// 1. 【重要】ステップ2で新しく発行したGASのURLを貼り付けてください
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxT8gtFmQcllETdBuyVfEuZwO_KgE6qZy_i-OS9ihGtGo_yCReo3bXQfVGsW9HECxwe/exec";

// 2. 【お客様用】アプリを開くための「合言葉（パスワード）」
const APP_PASSWORD = "earth";

// 3. 【裏側の鍵】GAS側と一致させる秘密の文字列
const SECRET_TOKEN = "EarthSecret2026";
// ==========================================

const TABS = ["ネット防犯", "家電", "家具", "設備", "外構", "照明", "ｽｲｯﾁ・ｺﾝｾﾝﾄ"];
const STAFF_LIST = ["不明", "露木", "佐々木", "佐藤"];

// ① 選択肢は短く保ち、上部のガイドで説明する仕様
const defaultOptions = ["未選択", "新調(購入)", "提案希望", "持込", "検討中", "不要"];
const equipmentOptions = ["未選択", "採用希望", "検討中", "不要"];
const exteriorOptions = ["未選択", "必要", "検討中", "不要"];
const customLightingOptions = ["提案希望", "新調(購入)", "持込", "検討中"];

const INITIAL_DATA = {
  ネット防犯: [
    { id: "n1", name: "光回線", type: "request", status: "未選択", options: ["未選択", "導入予定", "検討中", "導入なし"], multiple: false, url: "", note: "" },
    { id: "n2", name: "ルーター・Wi-Fi機器", type: "request", status: "未選択", options: ["未選択", "導入予定", "検討中", "導入なし"], multiple: false, url: "", note: "" },
    { id: "n3", name: "インターホン（複数選択可）", type: "request", status: ["未選択"], options: ["未選択", "特に希望なし", "子機あり", "スマホ応対可", "宅配ボックス連携", "防犯カメラ連携", "屋外から解施錠可能"], multiple: true, url: "", note: "" },
    { id: "n6", name: "室内防犯カメラ", type: "request", status: "未選択", options: defaultOptions, multiple: false, url: "", note: "" },
    { id: "n4", name: "屋外防犯カメラ", type: "request", status: "未選択", options: defaultOptions, multiple: false, wireType: "", url: "", note: "" },
    { id: "n5", name: "スマートロック(電子錠)", type: "request", status: "未選択", options: ["未選択", "玄関ドア付属品", "別途機器用意", "検討中", "不要"], multiple: false, url: "", note: "" },
    {
      id: "n7",
      name: "IoT機器",
      subLabel: "例：アレクサ、スイッチボット（スマートリモコン・自動カーテン等）",
      type: "request",
      status: "未選択",
      options: defaultOptions,
      multiple: false,
      url: "",
      note: ""
    },
  ],
  家電: [
    {
      id: "e1", name: "テレビ", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "",
      broadcasts: [],
      hdmiDevices: [
        { id: "hdmi_1", name: "レコーダー", model: "", image: null, imageName: "" },
        { id: "hdmi_2", name: "ゲーム機", model: "", image: null, imageName: "" }
      ]
    },
    { id: "e2", name: "冷蔵庫", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e3", name: "冷凍庫", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e4", name: "洗濯機", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e5", name: "電子レンジ", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e6", name: "炊飯器", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e7", name: "掃除機", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e8", name: "ロボット掃除機", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
    { id: "e9", name: "空気清浄機", type: "appliance", status: "未選択", options: defaultOptions, w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "" },
  ],
  家具: [
    { id: "f1", name: "ソファ", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
    { id: "f2", name: "ダイニングテーブル", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
    { id: "f3", name: "ダイニングチェア", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
    { id: "f4", name: "テレビボード", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
    { id: "f5", name: "ベッド", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
    { id: "f6", name: "デスク・学習机", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
    { id: "f7", name: "収納棚・本棚", type: "furniture", status: "未選択", options: defaultOptions, w: "", d: "", h: "", url: "", note: "", image: null, imageName: "" },
  ],
  設備: [
    { id: "s1", name: "衣類乾燥機", type: "equipment", status: "未選択", options: equipmentOptions, dryerType: "", url: "", note: "" },
    { id: "s2", name: "床暖房", type: "equipment", status: "未選択", options: equipmentOptions, url: "", note: "" },
    { id: "s3", name: "脱衣室暖房", type: "equipment", status: "未選択", options: equipmentOptions, url: "", note: "" },
  ],
  外構: [
    { id: "g1", name: "EV充電コンセント(200V)", type: "request", status: "未選択", options: exteriorOptions, url: "", note: "" },
    { id: "g2", name: "屋外防水コンセント", type: "request", status: "未選択", options: exteriorOptions, url: "", note: "" },
    { id: "g3", name: "外部水栓", type: "request", status: "未選択", options: exteriorOptions, url: "", note: "" },
    { id: "g4", name: "宅配ボックス", type: "request", status: "未選択", options: exteriorOptions, url: "", note: "" },
  ],
  照明: [
    { id: "l1", name: "玄関", type: "request", status: "未選択", options: ["未選択", "おまかせ", "人感センサー", "手動スイッチ", "間接照明"], multiple: false, url: "", note: "" },
    { id: "l6", name: "階段・ホール", type: "request", status: "未選択", options: ["未選択", "おまかせ", "人感センサー", "手動ｽｲｯﾁ"], multiple: false, url: "", note: "" },
    { id: "l2", name: "リビング（複数選択可）", type: "request", status: ["未選択"], options: ["未選択", "おまかせ", "間接照明", "調光", "調色", "リモコン"], multiple: true, url: "", note: "" },
    { id: "l7", name: "寝室（複数選択可）", type: "request", status: ["未選択"], options: ["未選択", "おまかせ", "間接照明", "調光", "調色", "リモコン"], multiple: true, url: "", note: "" },
    { id: "l8", name: "居室・子供部屋（複数選択可）", type: "request", status: ["未選択"], options: ["未選択", "おまかせ", "間接照明", "調光", "調色", "リモコン"], multiple: true, url: "", note: "" },
  ],
  "ｽｲｯﾁ・ｺﾝｾﾝﾄ": [
    { id: "c1", name: "ダイニング (ホットプレート等)", type: "request", status: "未選択", options: ["未選択", "必要", "検討中", "不要"], multiple: false, url: "", note: "" },
    { id: "c2", name: "ソファ脇 (スマホ充電等)", type: "request", status: "未選択", options: ["未選択", "必要", "検討中", "不要"], multiple: false, url: "", note: "" },
    { id: "c5", name: "ベッド枕元 (スマホ充電・照明等)", type: "request", status: "未選択", options: ["未選択", "必要", "検討中", "不要"], multiple: false, url: "", note: "" },
  ],
};

// ==========================================
// 大容量一時保存（IndexedDB：写真数十枚でも余裕で保存可能）
// ==========================================
const DB_NAME = "EarthPlanSheetDB";
const STORE_NAME = "drafts";
const DRAFT_KEY = "plan_draft_v2";

const openDraftDB = () => {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (err) => reject(err);
  });
};

const saveDraftToDB = async (draftObj) => {
  const db = await openDraftDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(draftObj, DRAFT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = (err) => reject(err);
  });
};

const loadDraftFromDB = async () => {
  const db = await openDraftDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(DRAFT_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = (err) => reject(err);
  });
};

const clearDraftFromDB = async () => {
  try {
    const db = await openDraftDB();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(DRAFT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (e) {
    console.warn(e);
  }
};

// スマホ写真を自動でリサイズ・軽量化する関数
const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_SIZE = 1280;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// 回答済み判定ヘルパー
const isItemAnswered = (item) => {
  if (item.multiple) {
    return Array.isArray(item.status) && item.status.length > 0 && !item.status.includes("未選択");
  }
  return item.status !== "未選択";
};

export default function PlanSheet() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [staffName, setStaffName] = useState(STAFF_LIST[0]);
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [data, setData] = useState(INITIAL_DATA);
  const [showGuide, setShowGuide] = useState(true);
  const [toastMessage, setToastMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRefs = useRef({});
  const tabButtonRefs = useRef({});

  // 初回読み込み時に認証状態とIndexedDBの一時保存データを復元
  useEffect(() => {
    const savedAuth = localStorage.getItem("earth_plan_auth");
    if (savedAuth === "true") setIsAuthenticated(true);

    loadDraftFromDB()
      .then((draft) => {
        if (draft) {
          if (draft.data) setData(draft.data);
          if (draft.customerName) setCustomerName(draft.customerName);
          if (draft.staffName) setStaffName(draft.staffName);
        }
      })
      .catch((err) => console.warn("一時保存データの読み込みスキップ:", err));
  }, []);

  // タブ切り替え時に選択中タブを自動で見える位置へ横スクロール＆画面上部へ移動
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tabButtonRefs.current[tab]) {
      tabButtonRefs.current[tab].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === APP_PASSWORD) {
      setIsAuthenticated(true);
      localStorage.setItem("earth_plan_auth", "true");
    } else {
      setLoginError("合言葉が正しくありません");
      setTimeout(() => setLoginError(""), 3000);
    }
  };

  // 全体の進捗率計算
  let totalCount = 0;
  let answeredCount = 0;
  TABS.forEach((tab) => {
    const items = data[tab] || [];
    totalCount += items.length;
    answeredCount += items.filter(isItemAnswered).length;
  });
  const progressPercent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  const updateStatus = (category, id, newStatus, isMultiple) => {
    setData((prev) => ({
      ...prev,
      [category]: prev[category].map((item) => {
        if (item.id !== id) return item;
        if (isMultiple) {
          let currentStatus = Array.isArray(item.status) ? item.status : [];
          if (newStatus === "未選択") return { ...item, status: ["未選択"] };
          currentStatus = currentStatus.filter((s) => s !== "未選択");
          if (currentStatus.includes(newStatus)) {
            currentStatus = currentStatus.filter((s) => s !== newStatus);
            if (currentStatus.length === 0) currentStatus = ["未選択"];
          } else {
            currentStatus = [...currentStatus, newStatus];
          }
          return { ...item, status: currentStatus };
        } else {
          return { ...item, status: newStatus };
        }
      }),
    }));
  };

  const updateField = (category, id, field, value) => {
    setData((prev) => ({
      ...prev,
      [category]: prev[category].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateHdmi = (itemId, hdmiId, field, value) => {
    setData((prev) => ({
      ...prev,
      家電: prev["家電"].map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          hdmiDevices: item.hdmiDevices.map((h) => (h.id === hdmiId ? { ...h, [field]: value } : h)),
        };
      }),
    }));
  };

  const addHdmi = (itemId) => {
    setData((prev) => ({
      ...prev,
      家電: prev["家電"].map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          hdmiDevices: [...item.hdmiDevices, { id: `hdmi_${Date.now()}`, name: "", model: "", image: null, imageName: "" }],
        };
      }),
    }));
  };

  const removeHdmi = (itemId, hdmiId) => {
    setData((prev) => ({
      ...prev,
      家電: prev["家電"].map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          hdmiDevices: item.hdmiDevices.filter((h) => h.id !== hdmiId),
        };
      }),
    }));
  };

  const handleHdmiImage = async (itemId, hdmiId, event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      setToastMessage("画像を最適化しています...");
      const compressedDataUrl = await compressImage(file);
      const safeFileName = file.name.replace(/\.[^/.]+$/, "") + ".jpg";
      setData((prev) => ({
        ...prev,
        家電: prev["家電"].map((item) => {
          if (item.id !== itemId) return item;
          return {
            ...item,
            hdmiDevices: item.hdmiDevices.map((h) => (h.id === hdmiId ? { ...h, image: compressedDataUrl, imageName: safeFileName } : h)),
          };
        }),
      }));
      setToastMessage("");
    } catch (err) {
      setToastMessage("画像の読み込みに失敗しました。");
      setTimeout(() => setToastMessage(""), 4000);
    }
  };

  // 家電・家具・照明の自由追加機能
  const addCustomItem = (category) => {
    const isLighting = category === "照明";
    const newItem = {
      id: `custom_${Date.now()}`,
      name: "",
      type: isLighting ? "lighting_custom" : category === "家電" ? "appliance" : "furniture",
      status: isLighting ? "提案希望" : "未選択",
      options: isLighting ? customLightingOptions : defaultOptions,
      w: "", d: "", h: "", model: "", url: "", note: "", image: null, imageName: "",
      isCustom: true,
    };
    setData((prev) => ({
      ...prev,
      [category]: [...prev[category], newItem],
    }));
  };

  const removeCustomItem = (category, id) => {
    setData((prev) => ({
      ...prev,
      [category]: prev[category].filter((item) => item.id !== id),
    }));
  };

  const handleImageUpload = async (category, id, event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      setToastMessage("画像を最適化しています...");
      const compressedDataUrl = await compressImage(file);
      const safeFileName = file.name.replace(/\.[^/.]+$/, "") + ".jpg";
      updateField(category, id, "image", compressedDataUrl);
      updateField(category, id, "imageName", safeFileName);
      setToastMessage("");
    } catch (err) {
      setToastMessage("画像の読み込みに失敗しました。");
      setTimeout(() => setToastMessage(""), 4000);
    }
  };

  const removeImage = (category, id) => {
    updateField(category, id, "image", null);
    updateField(category, id, "imageName", "");
  };

  // IndexedDBを使った大容量一時保存
  const handleSave = async () => {
    try {
      await saveDraftToDB({
        data,
        customerName,
        staffName,
        updatedAt: Date.now()
      });
      setToastMessage("データを一時保存しました！（ページを閉じても再開できます）");
    } catch (e) {
      console.error(e);
      setToastMessage("一時保存に失敗しました。プライベートブラウズを解除してお試しください。");
    }
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleSubmit = async () => {
    if (!window.confirm("この内容でデータを送信しますか？")) return;
    setIsSubmitting(true);
    setToastMessage("データを送信・控えPDFを作成中...（数秒〜1分ほどかかります）");

    try {
      const formattedData = {};
      for (let key in data) {
        formattedData[key] = [];
        data[key].forEach((item) => {
          let finalNote = item.note || "";
          const finalName = item.isCustom && !item.name.trim() ? "（名称未入力の追加項目）" : item.name;

          if (item.id === "n4" && item.wireType) finalNote = `[接続方式: ${item.wireType}] ` + finalNote;
          if (item.id === "s1" && item.dryerType) finalNote = `[乾燥機タイプ: ${item.dryerType}] ` + finalNote;
          if (item.id === "e1" && item.broadcasts && item.broadcasts.length > 0) {
            finalNote = `[視聴放送: ${item.broadcasts.join(" / ")}] ` + finalNote;
          }

          formattedData[key].push({
            ...item,
            name: finalName,
            status: Array.isArray(item.status) ? item.status.join(" / ") : item.status,
            url: item.url || "",
            note: finalNote,
          });

          if (item.id === "e1" && item.hdmiDevices && item.hdmiDevices.length > 0) {
            item.hdmiDevices.forEach((hdmi) => {
              if (hdmi.name.trim() || hdmi.model.trim() || hdmi.image) {
                formattedData[key].push({
                  id: hdmi.id,
                  name: ` └ [TV接続] ${hdmi.name || "名称未定"}`,
                  type: "appliance",
                  status: "付帯機器",
                  w: "", d: "", h: "",
                  model: hdmi.model || "",
                  url: "",
                  note: "",
                  image: hdmi.image,
                  imageName: hdmi.imageName,
                });
              }
            });
          }
        });
      }

      const payload = {
        customerName,
        staffName,
        data: formattedData,
        secretToken: SECRET_TOKEN
      };

      await fetch(GAS_WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(payload),
      });

      setToastMessage("送信完了！担当者へ通知し、控えデータを保存しました。");
      await clearDraftFromDB();
    } catch (e) {
      console.error(e);
      setToastMessage("通信エラーが発生しました。電波の良いところで再度お試しください。");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setToastMessage(""), 6000);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] text-[#4A4A4A] font-sans flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E5E5E5] w-full max-w-sm text-center">
          <Lock className="mx-auto text-[#8C867B] mb-4" size={32} />
          <h1 className="text-lg tracking-widest text-[#8C867B] font-bold mb-6">
            EARTH INC.<br />PLAN SHEET
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            担当者からお伝えした<br />合言葉を入力してください
          </p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="合言葉を入力"
              className="w-full border-b-2 border-[#DCD9D4] bg-transparent text-xl text-center focus:outline-none focus:border-[#8C867B] py-2 mb-4"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
            {loginError && <p className="text-red-500 text-sm mb-4">{loginError}</p>}
            <button
              type="submit"
              className="w-full bg-[#8C867B] text-white py-3 rounded-xl font-bold shadow-md hover:bg-[#7a746a] transition-colors mt-2"
            >
              ログイン
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentTabIndex = TABS.indexOf(activeTab);
  const nextTab = currentTabIndex < TABS.length - 1 ? TABS[currentTabIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#4A4A4A] font-sans pb-32 relative">
      {toastMessage && (
        <div className="fixed top-28 left-1/2 transform -translate-x-1/2 bg-[#8C867B] text-white px-5 py-3 rounded-full shadow-xl z-[100] text-xs sm:text-sm max-w-[92vw] text-center transition-opacity">
          {toastMessage}
        </div>
      )}

      {/* 上部固定ヘッダー＋全体進捗バー＋タブナビゲーション */}
      <div className="sticky top-0 z-40 bg-white shadow-sm">
        <header className="px-4 pt-3 pb-2 text-center">
          <h1 className="text-xs tracking-widest text-[#8C867B] mb-2 font-bold">EARTH INC. PLAN SHEET</h1>
          <div className="flex flex-wrap justify-center items-center gap-3 mb-2">
            <div className="text-xs text-gray-500 flex items-center gap-1">
              担当者：
              <select className="border rounded p-1 bg-gray-50 outline-none" value={staffName} onChange={(e) => setStaffName(e.target.value)}>
                {STAFF_LIST.map((staff) => <option key={staff} value={staff}>{staff}</option>)}
              </select>
            </div>
            <div className="flex items-end gap-1">
              <input
                type="text"
                className="border-b-2 border-[#DCD9D4] bg-transparent text-base sm:text-lg text-center focus:outline-none focus:border-[#8C867B] w-36 sm:w-44"
                placeholder="お名前"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <span className="text-sm sm:text-base">様邸</span>
            </div>
          </div>

          {/* 全体の入力進捗バー */}
          <div className="max-w-md mx-auto mt-2">
            <div className="flex justify-between items-center text-[11px] text-gray-500 mb-1 px-1">
              <span>全体の入力進捗</span>
              <span className="font-bold text-[#8C867B]">{progressPercent}% （{answeredCount} / {totalCount} 項目）</span>
            </div>
            <div className="w-full bg-[#ECEAE5] h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#8C867B] h-full transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </header>

        {/* タブ一覧（完了チェック＆横スクロール見落とし防止インジケーター付き） */}
        <div className="relative border-t border-b border-[#E5E5E5] bg-white">
          <div className="overflow-x-auto flex whitespace-nowrap px-2 pr-10 scrollbar-hide">
            {TABS.map((tab) => {
              const tabItems = data[tab] || [];
              const tabAnswered = tabItems.filter(isItemAnswered).length;
              const isTabComplete = tabItems.length > 0 && tabAnswered === tabItems.length;
              const isActive = activeTab === tab;

              return (
                <button
                  key={tab}
                  ref={(el) => (tabButtonRefs.current[tab] = el)}
                  onClick={() => handleTabChange(tab)}
                  className={`px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 border-b-2 ${
                    isActive
                      ? "border-[#8C867B] text-[#8C867B] font-bold"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <span>{tab}</span>
                  {isTabComplete ? (
                    <span className="bg-[#8C867B] text-white rounded-full p-0.5 inline-flex items-center justify-center">
                      <Check size={10} />
                    </span>
                  ) : (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? "bg-[#F2F0EB] text-[#8C867B]" : "bg-gray-100 text-gray-400"}`}>
                      {tabAnswered}/{tabItems.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {/* 右端にまだタブがあることを示すグラデーション＋矢印 */}
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-9 bg-gradient-to-l from-white via-white/80 to-transparent flex items-center justify-end pr-1.5 text-[#8C867B]">
            <ChevronRight size={16} />
          </div>
        </div>
      </div>

      <div className="p-4 max-w-2xl mx-auto space-y-4">
        {/* ① 上部に選択肢の意味（ガイド）を表示（開閉可能） */}
        <div className="bg-white rounded-xl border border-[#E5E2DC] shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="w-full px-4 py-2.5 bg-[#F4F2ED] flex items-center justify-between text-xs sm:text-sm font-bold text-[#6E685F]"
          >
            <span className="flex items-center gap-1.5">
              <HelpCircle size={16} className="text-[#8C867B]" />
              選択肢の目安について（タップで開閉）
            </span>
            {showGuide ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {showGuide && (
            <div className="p-3.5 text-xs text-gray-600 space-y-1.5 leading-relaxed">
              <div><span className="font-bold text-[#8C867B] inline-block w-20">・新調(購入)</span>：お客様ご自身で新しく購入されるもの</div>
              <div><span className="font-bold text-[#8C867B] inline-block w-20">・提案希望</span>：アースからの商品提案をご希望されるもの</div>
              <div><span className="font-bold text-[#8C867B] inline-block w-20">・持込</span>：今お持ちのものを新居でも引き続き使うもの</div>
              <div><span className="font-bold text-[#8C867B] inline-block w-20">・検討中</span>：新調か持込か、または設置自体を迷っているもの</div>
              <div><span className="font-bold text-[#8C867B] inline-block w-20">・不要</span>：設置しないもの</div>
            </div>
          )}
        </div>

        {/* 各質問項目カード */}
        {data[activeTab].map((item) => {
          const isUnselected = item.multiple ? item.status.includes("未選択") : item.status === "未選択";
          const isUnnecessary = item.multiple ? false : ["不要", "導入なし"].includes(item.status);
          const showDetails = !isUnselected && !isUnnecessary;
          const hasImageAttachment = item.type === "appliance" || item.type === "furniture" || item.type === "lighting_custom";
          const hasDimensions = item.type === "appliance" || item.type === "furniture";

          return (
            <div key={item.id} className={`bg-white rounded-xl p-4 shadow-sm transition-all border border-[#F0EFEF] ${isUnnecessary ? "opacity-55 bg-gray-50" : ""}`}>
              {item.isCustom ? (
                <div className="flex justify-between items-center mb-3 border-b pb-2 gap-2">
                  <input
                    type="text"
                    placeholder={
                      activeTab === "照明"
                        ? "場所・照明名を入力 (例: ダイニング ペンダントライト)"
                        : activeTab === "家電"
                        ? "機器名を入力 (例: ワインセラー)"
                        : "家具名を入力 (例: チェスト・ドレッサー)"
                    }
                    className="font-bold text-base sm:text-lg border-b border-transparent focus:border-[#8C867B] outline-none flex-1 bg-transparent p-1"
                    value={item.name}
                    onChange={(e) => updateField(activeTab, item.id, "name", e.target.value)}
                  />
                  <button onClick={() => removeCustomItem(activeTab, item.id)} className="text-red-400 text-xs sm:text-sm flex items-center gap-1 shrink-0">
                    <Trash2 size={15} /> 削除
                  </button>
                </div>
              ) : (
                <div className="mb-3">
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  {item.subLabel && (
                    <p className="text-xs text-gray-500 mt-0.5">{item.subLabel}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-x-4 gap-y-2.5 mb-2">
                {item.options.map((opt) => {
                  const isChecked = item.multiple ? item.status.includes(opt) : item.status === opt;
                  return (
                    <label key={opt} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type={item.multiple ? "checkbox" : "radio"}
                        name={item.multiple ? `status-${item.id}-${opt}` : `status-${item.id}`}
                        className="accent-[#8C867B] w-4 h-4"
                        checked={isChecked}
                        onChange={() => updateStatus(activeTab, item.id, opt, item.multiple)}
                      />
                      <span className={`text-sm ${isChecked ? "font-bold text-[#8C867B]" : "text-gray-500"}`}>{opt}</span>
                    </label>
                  );
                })}
              </div>

              {item.id === "n4" && showDetails && (
                <div className="flex gap-4 mt-3 mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-gray-700">接続方式:</span>
                  {["未定", "無線", "有線"].map((wire) => (
                    <label key={wire} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`wire-${item.id}`} className="accent-[#8C867B] w-4 h-4" checked={item.wireType === wire} onChange={() => updateField(activeTab, item.id, "wireType", wire)} />
                      <span className={`text-sm ${item.wireType === wire ? "font-bold text-[#8C867B]" : "text-gray-500"}`}>{wire}</span>
                    </label>
                  ))}
                </div>
              )}

              {item.id === "s1" && showDetails && (
                <div className="flex flex-wrap gap-4 mt-3 mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-gray-700">タイプ:</span>
                  {["未定", "ガス式", "電気式"].map((dType) => (
                    <label key={dType} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`dryer-${item.id}`} className="accent-[#8C867B] w-4 h-4" checked={item.dryerType === dType} onChange={() => updateField(activeTab, item.id, "dryerType", dType)} />
                      <span className={`text-sm ${item.dryerType === dType ? "font-bold text-[#8C867B]" : "text-gray-500"}`}>{dType}</span>
                    </label>
                  ))}
                </div>
              )}

              {item.id === "e1" && showDetails && (
                <div className="flex flex-wrap gap-4 mt-3 mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-gray-700">視聴放送:</span>
                  {["地上", "BS", "CS"].map((bType) => {
                    const isChecked = item.broadcasts?.includes(bType);
                    return (
                      <label key={bType} className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          className="accent-[#8C867B] w-4 h-4"
                          checked={isChecked}
                          onChange={(e) => {
                            const current = item.broadcasts || [];
                            const next = e.target.checked ? [...current, bType] : current.filter((b) => b !== bType);
                            updateField(activeTab, item.id, "broadcasts", next);
                          }}
                        />
                        <span className={`text-sm ${isChecked ? "font-bold text-[#8C867B]" : "text-gray-500"}`}>{bType}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className={`transition-all duration-300 overflow-hidden ${showDetails ? "max-h-fit opacity-100 mt-4" : "max-h-0 opacity-0"}`}>
                {hasImageAttachment && (
                  <div className="space-y-2.5 mb-3 bg-[#FBFBFB] p-3 rounded-lg border border-gray-100">
                    {hasDimensions && (
                      <div className="flex gap-2">
                        <input type="number" placeholder="幅(W)mm (任意)" className="w-1/3 border rounded p-2 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#8C867B]" value={item.w} onChange={(e) => updateField(activeTab, item.id, "w", e.target.value)} />
                        <input type="number" placeholder="奥行(D)mm (任意)" className="w-1/3 border rounded p-2 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#8C867B]" value={item.d} onChange={(e) => updateField(activeTab, item.id, "d", e.target.value)} />
                        <input type="number" placeholder="高さ(H)mm (任意)" className="w-1/3 border rounded p-2 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#8C867B]" value={item.h} onChange={(e) => updateField(activeTab, item.id, "h", e.target.value)} />
                      </div>
                    )}

                    {(item.type === "appliance" || item.type === "lighting_custom") && (
                      <input
                        type="text"
                        placeholder="品番 または 商品名・メーカー名（わかる範囲でOK・任意）"
                        className="w-full border rounded p-2 text-sm bg-white focus:outline-none focus:border-[#8C867B]"
                        value={item.model}
                        onChange={(e) => updateField(activeTab, item.id, "model", e.target.value)}
                      />
                    )}

                    <div>
                      <input type="file" accept="image/*" className="hidden" ref={(el) => (fileInputRefs.current[item.id] = el)} onChange={(e) => handleImageUpload(activeTab, item.id, e)} />
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[item.id].click()}
                        className={`w-full p-2.5 rounded border text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 ${
                          item.image ? "bg-[#F2F0EB] text-[#8C867B] border-[#8C867B] font-bold" : "bg-white text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <Camera size={16} />
                        {item.image ? "添付した画像を変更する" : "写真・ECサイトのスクショ等を添付（任意）"}
                      </button>
                    </div>

                    {item.image && (
                      <div className="relative inline-block mt-2">
                        <img src={item.image} alt="添付プレビュー" className="h-20 w-auto rounded border shadow-sm" />
                        <button onClick={() => removeImage(activeTab, item.id)} className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full p-1 shadow hover:bg-gray-600">
                          <X size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ③ 参考・検討中商品ページのURL専用欄 */}
                <div className="flex items-center border rounded-lg bg-white px-2.5 py-2 mb-2 focus-within:border-[#8C867B]">
                  <Link2 size={16} className="text-gray-400 mr-2 shrink-0" />
                  <input
                    type="url"
                    placeholder="購入検討中・参考商品のページURL（任意）"
                    className="w-full text-sm bg-transparent focus:outline-none"
                    value={item.url || ""}
                    onChange={(e) => updateField(activeTab, item.id, "url", e.target.value)}
                  />
                </div>

                <textarea
                  placeholder="特記事項・こだわり・ご要望をご記入ください"
                  className="w-full border rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:border-[#8C867B] h-20"
                  value={item.note}
                  onChange={(e) => updateField(activeTab, item.id, "note", e.target.value)}
                />

                {/* ④ HDMI接続機器（商品名・メーカー例を追加） */}
                {item.id === "e1" && (
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-bold text-[#8C867B] mb-2">HDMI接続機器 (レコーダー・ゲーム機など)</h4>
                    {item.hdmiDevices?.map((hdmi) => (
                      <div key={hdmi.id} className="flex flex-col gap-2 mb-3 bg-[#FBFBFB] p-3 rounded border border-[#E5E5E5]">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="機器名 (例: レコーダー、ゲーム機)"
                            className="flex-1 border rounded p-2 text-sm bg-white focus:border-[#8C867B] outline-none"
                            value={hdmi.name}
                            onChange={(e) => updateHdmi(item.id, hdmi.id, "name", e.target.value)}
                          />
                          <input
                            type="text"
                            placeholder="品番または商品名 (例: Switch、SONY等・任意)"
                            className="flex-1 border rounded p-2 text-sm bg-white focus:border-[#8C867B] outline-none"
                            value={hdmi.model}
                            onChange={(e) => updateHdmi(item.id, hdmi.id, "model", e.target.value)}
                          />
                        </div>
                        <div className="flex gap-2 items-center mt-1">
                          <input type="file" accept="image/*" className="hidden" ref={(el) => (fileInputRefs.current[hdmi.id] = el)} onChange={(e) => handleHdmiImage(item.id, hdmi.id, e)} />
                          <button
                            type="button"
                            onClick={() => fileInputRefs.current[hdmi.id].click()}
                            className={`flex-[4] p-2 rounded border text-xs sm:text-sm transition-colors flex items-center justify-center gap-1 ${
                              hdmi.image ? "bg-[#F2F0EB] text-[#8C867B] border-[#8C867B] font-bold" : "bg-white text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            <Camera size={16} /> {hdmi.image ? "画像変更" : "写真・ECスクショ等を添付"}
                          </button>
                          <button type="button" onClick={() => removeHdmi(item.id, hdmi.id)} className="flex-[1] p-2 text-red-400 border rounded bg-white hover:bg-red-50 flex items-center justify-center">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        {hdmi.image && (
                          <div className="relative inline-block mt-2">
                            <img src={hdmi.image} alt="プレビュー" className="h-20 w-auto rounded border shadow-sm" />
                            <button onClick={() => updateHdmi(item.id, hdmi.id, "image", null)} className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full p-1 shadow hover:bg-gray-600">
                              <X size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                    <button type="button" onClick={() => addHdmi(item.id)} className="w-full border border-dashed border-[#8C867B] text-[#8C867B] p-3 rounded-lg text-sm flex items-center justify-center gap-1 mt-2 hover:bg-gray-50 transition-colors">
                      <Plus size={16} /> 接続機器を追加する
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* ⑦ 家電・家具に加えて「照明」でも自由項目追加（画像・URL対応）が可能に */}
        {(activeTab === "家電" || activeTab === "家具" || activeTab === "照明") && (
          <button
            type="button"
            onClick={() => addCustomItem(activeTab)}
            className="w-full border-2 border-dashed border-[#DCD9D4] text-[#8C867B] p-4 rounded-xl flex flex-col items-center justify-center gap-1 hover:bg-white transition-colors mt-4"
          >
            <span className="flex items-center gap-1.5 font-bold text-sm sm:text-base">
              <Plus size={20} />
              {activeTab === "照明" ? "照明の希望を追加する" : `${activeTab}の項目を追加する`}
            </span>
            {activeTab === "照明" && (
              <span className="text-xs text-gray-500">（ペンダントライト・ブラケットライト等の写真やURLも添付できます）</span>
            )}
          </button>
        )}

        {/* ⑥ 見落とし防止：ページ下部から次のタブへ直接進めるナビゲーションボタン */}
        <div className="pt-4 pb-2">
          {nextTab ? (
            <button
              type="button"
              onClick={() => handleTabChange(nextTab)}
              className="w-full bg-white border-2 border-[#8C867B] text-[#8C867B] py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-[#F4F2ED] transition-colors"
            >
              <span>次のタブ「{nextTab}」へ進む</span>
              <ChevronRight size={18} />
            </button>
          ) : (
            <div className="text-center text-xs text-gray-500 bg-white border border-[#E5E2DC] rounded-xl p-4">
              最後のタブです。入力内容をご確認のうえ、画面下の<strong>「データを送信」</strong>を押してください。
            </div>
          )}
        </div>
      </div>

      {/* 下部固定アクションバー */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t p-3 flex gap-3 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-50">
        <button onClick={handleSave} disabled={isSubmitting} className="flex-1 border border-[#8C867B] text-[#8C867B] py-3 rounded-lg flex items-center justify-center gap-2 font-bold bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm sm:text-base">
          <Save size={18} /> 一時保存
        </button>
        <button onClick={handleSubmit} disabled={isSubmitting} className="flex-[2] bg-[#8C867B] text-white py-3 rounded-lg flex items-center justify-center gap-2 font-bold shadow-md hover:bg-[#7a746a] transition-colors disabled:opacity-50 text-sm sm:text-base">
          <Send size={18} /> {isSubmitting ? "送信中..." : "データを送信"}
        </button>
      </div>
    </div>
  );
}
