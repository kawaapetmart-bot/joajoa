import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  User as UserIcon, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Heart, 
  Trash2, 
  Upload, 
  X, 
  ChevronRight, 
  Sparkles, 
  Check, 
  FileSpreadsheet, 
  BookOpen, 
  Info, 
  Camera, 
  ArrowRight,
  LogOut,
  Sliders,
  AlertCircle,
  QrCode,
  Package,
  Ruler,
  Lightbulb
} from 'lucide-react';
import { Product, CartItem, Look, Section, User } from './types';

// Declare Firebase global for compatibility scripts
declare const firebase: any;

// ============================================================================
// Firebase SDK Initialization & Config (Google Login Integration)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyCHFORWKNv1f8OJQFI1xnZXNuAWYoiRhfk",
  authDomain: "joajoa-faffc.firebaseapp.com",
  projectId: "joajoa-faffc",
  storageBucket: "joajoa-faffc.firebasestorage.app",
  messagingSenderId: "424265311002",
  appId: "1:424265311002:web:7bfaf239fa7146641342a3",
  measurementId: "G-PCLKW8JHE4"
};

// 初始化 Firebase
if (typeof window !== 'undefined' && typeof firebase !== 'undefined') {
  if (!firebase.apps || firebase.apps.length === 0) {
    firebase.initializeApp(firebaseConfig);
  }
}

// Default initial product catalog
const DEFAULT_PRODUCTS: Product[] = [
  { 
    id: 1, 
    category: 'dress', 
    zhName: '大人系極簡純白襯衫裙', 
    enName: 'Minimalist Fine Cotton Shirt Dress', 
    price: 420,
    imgSrc: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800',
    thumbs: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&q=80&w=800'
    ]
  },
  { 
    id: 2, 
    category: 'dress', 
    zhName: '高雅莫蘭迪棉麻修身裙', 
    enName: 'Elegant Linen Tailored Midi Dress', 
    price: 480,
    imgSrc: 'https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&q=80&w=800',
    thumbs: [
      'https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800'
    ]
  },
  { 
    id: 3, 
    category: 'tops', 
    zhName: '法式經典一字領條紋上衣', 
    enName: 'Classic Breton Striped Knit Top', 
    price: 290,
    imgSrc: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800',
    thumbs: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=800'
    ]
  },
  { 
    id: 4, 
    category: 'tops', 
    zhName: '日系高腰輕盈透氣棉麻寬褲', 
    enName: 'High-Waisted Linen Breezy Wide Trousers', 
    price: 360,
    imgSrc: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=800',
    thumbs: [
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?auto=format&fit=crop&q=80&w=800'
    ]
  },
  { 
    id: 5, 
    category: 'acc', 
    zhName: '復古拋光真皮帶扣古銅細腰帶', 
    enName: 'Vintage Polished Leather Skinny Belt', 
    price: 150,
    imgSrc: 'https://images.unsplash.com/photo-1624222247344-550fb805296f?auto=format&fit=crop&q=80&w=800',
    thumbs: [
      'https://images.unsplash.com/photo-1624222247344-550fb805296f?auto=format&fit=crop&q=80&w=800'
    ]
  },
  { 
    id: 6, 
    category: 'acc', 
    zhName: '法式文藝天然編織草編度假包', 
    enName: 'Artisan Woven Straw Vacation Tote Bag', 
    price: 240,
    imgSrc: 'https://images.unsplash.com/photo-1527385352018-3c26dd6c38cd?auto=format&fit=crop&q=80&w=800',
    thumbs: [
      'https://images.unsplash.com/photo-1527385352018-3c26dd6c38cd?auto=format&fit=crop&q=80&w=800'
    ]
  }
];

export default function App() {
  // Routing & Sections
  const [section, setSection] = useState<Section>('home');
  const [shopCategory, setShopCategory] = useState<string>('all');

  // Persistence States
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('joa_products');
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('joa_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('joa_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('joa_admin_mode');
    return saved === 'true';
  });

  // Lookbook images that are editable in admin mode
  const [lookbookImages, setLookbookImages] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('joa_lookbook_imgs');
    return saved ? JSON.parse(saved) : {
      'look-1-on': 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=800',
      'look-1-off': 'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&q=80&w=800',
      'look-2-on': 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
      'look-2-off': 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800'
    };
  });

  // Product detail view state
  const [selectedProduct, setSelectedProduct] = useState<Product>(DEFAULT_PRODUCTS[0]);
  const [activeThumbIndex, setActiveThumbIndex] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>('奶白色 / Cream');
  const [selectedSize, setSelectedSize] = useState<string>('S');
  const [detailQty, setDetailQty] = useState<number>(1);

  // Product modal view state (for non-admin users)
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalColor, setModalColor] = useState<string>('奶白色 / Cream');
  const [modalSize, setModalSize] = useState<string>('S');
  const [modalQty, setModalQty] = useState<number>(1);

  // Checkout info
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [city, setCity] = useState<string>('Hong Kong');
  const [phone, setPhone] = useState<string>('');
  const [shippingMethod, setShippingMethod] = useState<string>('sf');
  const [receiptImg, setReceiptImg] = useState<string | null>(null);
  const [paymeQrError, setPaymeQrError] = useState<boolean>(true);
  const [alipayQrError, setAlipayQrError] = useState<boolean>(true);
  const [paymentTab, setPaymentTab] = useState<'fps' | 'payme' | 'alipay'>('fps');

  // Wix-style manual product addition state
  const [manualEnName, setManualEnName] = useState<string>('');
  const [manualZhName, setManualZhName] = useState<string>('');
  const [manualPrice, setManualPrice] = useState<string>('');
  const [manualCategory, setManualCategory] = useState<string>('dress');
  const [manualImageFile, setManualImageFile] = useState<File | null>(null);
  const [manualPreviewUrl, setManualPreviewUrl] = useState<string | null>(null);

  // Image editing target tracking
  const [imageUploadTarget, setImageUploadTarget] = useState<{
    type: 'product' | 'lookbook' | 'product-thumb';
    id: number | string;
    index?: number;
  } | null>(null);

  // DOM Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  const [excelDragOver, setExcelDragOver] = useState<boolean>(false);

  // Sync to localstorage
  useEffect(() => {
    localStorage.setItem('joa_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('joa_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('joa_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('joa_admin_mode', String(isAdminMode));
  }, [isAdminMode]);

  useEffect(() => {
    localStorage.setItem('joa_lookbook_imgs', JSON.stringify(lookbookImages));
  }, [lookbookImages]);

  // Handle Switch Section with scroll top
  const handleSectionSwitch = (target: Section) => {
    setSection(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add Item to Cart
  const handleAddToCart = (product: Product, quantity: number, size: string, color: string) => {
    const existingIndex = cart.findIndex(
      item => item.product.id === product.id && item.size === size && item.color === color
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += quantity;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity, size, color }]);
    }
    alert(`【JOA JOA】${product.zhName} (尺寸: ${size}, 顏色: ${color.split(' / ')[0]}) 已成功加入購物車！`);
  };

  // Remove Item from Cart
  const handleRemoveFromCart = (index: number) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
  };

  // Login handler
  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const isSpecialAdmin = email.toLowerCase() === 'admin@joa-global.com';
    const name = isSpecialAdmin ? 'Admin' : email.split('@')[0];

    const loggedUser = { name, email };
    setUser(loggedUser);

    if (isSpecialAdmin) {
      setIsAdminMode(true);
      alert(`【JOA JOA 管理員】解鎖成功！已為您開放「編輯模式」開關。`);
    } else {
      setIsAdminMode(false);
      alert(`【JOA JOA】歡迎您登入，${name}！`);
    }
    handleSectionSwitch('home');
  };

  // Google Single Sign-In Handler
  const handleGoogleLogin = () => {
    if (typeof firebase === 'undefined') {
      alert('Firebase SDK 載入中或未正確引入，請確保 index.html 中有載入 Firebase CDN！');
      return;
    }

    if (!firebase.apps || firebase.apps.length === 0) {
      try {
        firebase.initializeApp(firebaseConfig);
      } catch (e) {
        console.error("Firebase initialization failed:", e);
      }
    }

    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      firebase.auth().signInWithPopup(provider)
        .then((result: any) => {
          const loggedUser = result.user;
          const email = loggedUser.email || '';
          const name = loggedUser.displayName || email.split('@')[0] || 'Google User';
          
          const isSpecialAdmin = email.toLowerCase() === 'admin@joa-global.com';
          const joaUser = { name, email };
          setUser(joaUser);
          
          if (isSpecialAdmin) {
            setIsAdminMode(true);
            alert(`【JOA JOA 管理員】解鎖成功！已為您開放「編輯模式」開關。`);
          } else {
            setIsAdminMode(false);
            alert(`【JOA JOA】使用 Google 帳戶登入成功！歡迎您，${name}！`);
          }
          handleSectionSwitch('home');
        })
        .catch((error: any) => {
          console.error('Google Sign In Error:', error);
          alert(`Google 登入失敗：${error.message}\n（請確認您的 Firebase Config 已填入，且在 Firebase Console 啟用了 Google 登入功能，並已在此預覽環境的授權網域中加入了當前網域）`);
        });
    } catch (err: any) {
      console.error('Firebase Auth Exec Error:', err);
      alert(`登入發生異常錯誤：${err.message}`);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const isSpecialAdmin = name.toLowerCase() === 'admin' || email.toLowerCase() === 'admin@joa-global.com';

    const loggedUser = { name, email };
    setUser(loggedUser);

    if (isSpecialAdmin) {
      setIsAdminMode(true);
      alert(`【JOA JOA 管理員】解鎖成功！已為您開放「編輯模式」開關。`);
    } else {
      setIsAdminMode(false);
      alert(`【JOA JOA】歡迎您註冊加入，${name}！`);
    }
    handleSectionSwitch('home');
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdminMode(false);
    setReceiptImg(null);
    alert('已安全登出。');
    handleSectionSwitch('home');
  };

  // Excel Bulk upload file handler
  const handleExcelUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        if (rawRows.length <= 1) {
          alert("Excel 檔案為空或僅有標題列！");
          return;
        }

        const parsedProducts: Product[] = [];
        // First row is header: ID | Category | ZhName | EnName | Price
        for (let i = 1; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (row && row.length > 0 && row[0] !== undefined && row[0] !== null) {
            const id = parseInt(row[0]) || i;
            const category = String(row[1] || 'dress').toLowerCase().trim();
            const zhName = String(row[2] || '未命名商品').trim();
            const enName = String(row[3] || 'Unnamed Product').trim();
            const price = parseFloat(row[4] || '0');

            parsedProducts.push({
              id,
              category,
              zhName,
              enName,
              price,
              imgSrc: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
              thumbs: [
                'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800'
              ]
            });
          }
        }

        if (parsedProducts.length > 0) {
          // Merge or replace
          setProducts(parsedProducts);
          alert(`🎉 成功從 Excel 批量匯入 ${parsedProducts.length} 件新商品！`);
        } else {
          alert("未能解析出有效的商品資料。");
        }
      } catch (err: any) {
        alert("讀取 Excel 失敗: " + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Wix-style single product manual uploader
  const initializeShopGrid = () => {
    setShopCategory('all');
  };

  const handleManualAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualZhName.trim() || !manualEnName.trim() || !manualPrice) {
      alert('請填寫所有必填欄位！');
      return;
    }

    const priceNum = parseFloat(manualPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('價格必須是有效且大於 0 的數字！');
      return;
    }

    // Default image if no file was uploaded
    let imgSrc = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800';
    if (manualPreviewUrl) {
      imgSrc = manualPreviewUrl;
    }

    // Generate unique random product ID (large integer)
    const newId = Math.floor(100000 + Math.random() * 900000);

    const newProduct: Product = {
      id: newId,
      category: manualCategory,
      zhName: manualZhName.trim(),
      enName: manualEnName.trim(),
      price: priceNum,
      imgSrc: imgSrc,
      thumbs: [imgSrc]
    };

    setProducts(prev => [newProduct, ...prev]);

    // Reset fields
    setManualEnName('');
    setManualZhName('');
    setManualPrice('');
    setManualCategory('dress');
    setManualImageFile(null);
    setManualPreviewUrl(null);

    alert(`🎉 商品「${newProduct.zhName}」已成功上架！`);
    initializeShopGrid();
  };

  // Helper to trigger Lookbook or Product image changes
  const handleImageClick = (
    type: 'product' | 'lookbook' | 'product-thumb',
    id: number | string,
    index?: number
  ) => {
    if (!isAdminMode) return;
    setImageUploadTarget({ type, id, index });
    fileInputRef.current?.click();
  };

  // Handle uploaded local image URL
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !imageUploadTarget) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (imageUploadTarget.type === 'lookbook') {
        const lookId = imageUploadTarget.id as string;
        setLookbookImages(prev => ({
          ...prev,
          [lookId]: base64Url
        }));
        alert('【後台提示】穿搭誌圖片已更新！');
      } else if (imageUploadTarget.type === 'product') {
        const prodId = imageUploadTarget.id as number;
        setProducts(prev => prev.map(p => {
          if (p.id === prodId) {
            // Also update the thumbnail at 0 or update thumbs array
            const currentThumbs = p.thumbs ? [...p.thumbs] : [];
            if (currentThumbs.length === 0) {
              currentThumbs.push(base64Url);
            } else {
              currentThumbs[0] = base64Url;
            }
            return { ...p, imgSrc: base64Url, thumbs: currentThumbs };
          }
          return p;
        }));
        alert('【後台提示】商品主圖與縮圖已更新！');
      } else if (imageUploadTarget.type === 'product-thumb') {
        const prodId = imageUploadTarget.id as number;
        const thumbIdx = imageUploadTarget.index ?? 0;
        setProducts(prev => prev.map(p => {
          if (p.id === prodId && p.thumbs) {
            const updatedThumbs = [...p.thumbs];
            updatedThumbs[thumbIdx] = base64Url;
            // if we are editing the index that matches current main, update main as well
            const isMain = thumbIdx === activeThumbIndex;
            return {
              ...p,
              thumbs: updatedThumbs,
              imgSrc: isMain ? base64Url : p.imgSrc
            };
          }
          return p;
        }));
        alert('【後台提示】商品細節輪播圖已更新！');
      }
      setImageUploadTarget(null);
    };
    reader.readAsDataURL(file);
  };

  // Download Demo Excel template helper
  const handleDownloadTemplate = () => {
    const data = [
      ['ID', 'Category', 'ZhName', 'EnName', 'Price'],
      [101, 'dress', '經典優雅蕾絲滾邊長洋裝', 'Classic Elegant Lace Trim Maxi Dress', 550],
      [102, 'tops', '法式澎澎袖純棉抓縐上衣', 'French Puff Sleeve Cotton Ruffle Top', 320],
      [103, 'acc', '日系復古琥珀圓扣金屬手環', 'Retro Amber Resin Buckle Metallic Bangle', 180]
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'joa_bulk_products_template.xlsx');
  };

  // Filter products for catalog
  const filteredProducts = shopCategory === 'all' 
    ? products 
    : products.filter(p => p.category === shopCategory);

  // Cart total computation
  const cartSubtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = cartSubtotal >= 500 ? 0 : 30;
  const cartTotal = cartSubtotal + shippingFee;

  // View item detail
  const handleViewProduct = (prodId: number) => {
    const prod = products.find(p => p.id === prodId);
    if (prod) {
      if (isAdminMode) {
        setSelectedProduct(prod);
        setActiveThumbIndex(0);
        setDetailQty(1);
        handleSectionSwitch('product-detail');
      } else {
        setModalProduct(prod);
        setModalColor('奶白色 / Cream');
        setModalSize('S');
        setModalQty(1);
      }
    }
  };

  // Complete Order Checkout
  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !address || !phone) {
      alert('請完整填寫收件人基本聯絡資訊。');
      return;
    }
    if (!receiptImg) {
      alert('請先上傳/貼上您完成 FPS / PayMe / 支付寶 的轉帳交易截圖照片。');
      return;
    }

    alert(`🎉【JOA JOA】訂單提交成功！\n我們已收到您的轉帳截圖明細，核對確認後會立刻為您發貨！`);
    setCart([]);
    setReceiptImg(null);
    setFirstName('');
    setLastName('');
    setAddress('');
    setPhone('');
    handleSectionSwitch('home');
  };

  // Helper to handle receipt file select
  const handleReceiptChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setReceiptImg(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#faf7f2] selection:bg-[#0097b2] selection:text-white ${isAdminMode ? 'admin-mode-on' : ''}`}>
      {/* Hidden inputs for uploads */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* 頂部導航欄 */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e6e0d8] shadow-sm transition-all duration-300">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex justify-between items-center">
          
          {/* Logo */}
          <div 
            onClick={() => handleSectionSwitch('home')} 
            className="logo text-3xl font-semibold tracking-[4px] text-[#0097b2] uppercase cursor-pointer hover:opacity-85 transition-opacity"
            id="app-header-logo"
          >
            JOA JOA
          </div>

          {/* Navigation Menu */}
          <nav className="hidden md:block">
            <ul className="flex items-center gap-10">
              <li>
                <button 
                  onClick={() => handleSectionSwitch('home')} 
                  className={`group flex flex-col items-center py-1 font-sans ${section === 'home' ? 'text-[#0097b2]' : 'text-[#2c2c2c] hover:text-[#0097b2]'}`}
                  id="nav-lookbook-btn"
                >
                  <span className="text-sm font-medium tracking-[2px]">LOOKBOOK</span>
                  <span className="text-[10px] text-[#666666] group-hover:text-[#0097b2] transition-colors tracking-wider mt-0.5">穿搭誌</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleSectionSwitch('shop')} 
                  className={`group flex flex-col items-center py-1 font-sans ${section === 'shop' || section === 'product-detail' ? 'text-[#0097b2]' : 'text-[#2c2c2c] hover:text-[#0097b2]'}`}
                  id="nav-shop-btn"
                >
                  <span className="text-sm font-medium tracking-[2px]">SHOP</span>
                  <span className="text-[10px] text-[#666666] group-hover:text-[#0097b2] transition-colors tracking-wider mt-0.5">選品目錄</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleSectionSwitch('about')} 
                  className={`group flex flex-col items-center py-1 font-sans ${section === 'about' ? 'text-[#0097b2]' : 'text-[#2c2c2c] hover:text-[#0097b2]'}`}
                  id="nav-story-btn"
                >
                  <span className="text-sm font-medium tracking-[2px]">OUR STORY</span>
                  <span className="text-[10px] text-[#666666] group-hover:text-[#0097b2] transition-colors tracking-wider mt-0.5">關於店舖</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleSectionSwitch('policy')} 
                  className={`group flex flex-col items-center py-1 font-sans ${section === 'policy' ? 'text-[#0097b2]' : 'text-[#2c2c2c] hover:text-[#0097b2]'}`}
                  id="nav-terms-btn"
                >
                  <span className="text-sm font-medium tracking-[2px]">TERMS</span>
                  <span className="text-[10px] text-[#666666] group-hover:text-[#0097b2] transition-colors tracking-wider mt-0.5">購物須知</span>
                </button>
              </li>
            </ul>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            
            {/* Admin Switch Indicator (Only visible if admin is authenticated) */}
            {user && (user.email.toLowerCase() === 'admin@joa-global.com' || user.name.toLowerCase() === 'admin') && (
              <button 
                onClick={() => setIsAdminMode(!isAdminMode)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                  isAdminMode 
                    ? 'bg-[#e27c7c] text-white hover:bg-[#d16c6c] shadow-sm' 
                    : 'bg-[#f0eae1] text-[#2c2c2c] hover:bg-[#e6ded3]'
                }`}
                title="切換後台編輯與相片修改模式"
                id="admin-toggle-btn"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>編輯模式: {isAdminMode ? 'ON' : 'OFF'}</span>
              </button>
            )}

            {/* Account Icon */}
            <button 
              onClick={() => handleSectionSwitch('account')}
              className={`action-btn flex items-center gap-2 text-[#2c2c2c] hover:text-[#0097b2] px-3 py-1.5 rounded-full hover:bg-[#f0eae1] transition-all ${section === 'account' ? 'bg-[#f0eae1] text-[#0097b2]' : ''}`}
              id="header-account-btn"
            >
              <UserIcon className="w-4 h-4" />
              <span className="text-xs font-medium uppercase hidden sm:inline">
                {user ? user.name : 'LOGIN / 登入'}
              </span>
            </button>

            {/* Cart Icon */}
            <button 
              onClick={() => handleSectionSwitch('cart')}
              className={`action-btn relative flex items-center gap-2 text-[#2c2c2c] hover:text-[#0097b2] px-3 py-1.5 rounded-full hover:bg-[#f0eae1] transition-all ${section === 'cart' ? 'bg-[#f0eae1] text-[#0097b2]' : ''}`}
              id="header-cart-btn"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-xs font-medium uppercase hidden sm:inline">CART</span>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-[#0097b2] text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-grow max-w-[1200px] w-full mx-auto px-6 py-10">
        
        {/* Global Admin Tool (Only visible if Admin and edit mode is enabled) */}
        {isAdminMode && (
          <div className="bg-white border-2 border-dashed border-[#e27c7c] rounded-lg p-6 mb-8 shadow-sm animate-fade-in" id="global-admin-panel">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 border-b border-[#faf7f2] pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#e27c7c] flex items-center gap-2">
                  <Sliders className="w-5 h-5" />
                  JOA JOA 產品後台管理面板
                </h3>
                <p className="text-xs text-[#666666] mt-1">
                  您已解鎖系統管理權限。點擊畫面上的任何照片（包含Lookbook與商品圖）即可直接上傳本機新照片更換。
                </p>
              </div>
              <button 
                onClick={handleDownloadTemplate}
                className="flex items-center gap-2 px-3 py-2 bg-[#0097b2] hover:bg-[#007d94] text-white rounded text-xs transition-colors font-medium shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4" />
                下載批量導入 Excel 範本
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
              {/* Left Column: Drag & Drop Zone */}
              <div className="flex flex-col h-full">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2c2c2c] mb-3 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-[#0097b2]" />
                  方法 1：Excel 批量導入商品 / Excel Bulk Import
                </h4>
                <div 
                  onDragOver={(e) => { e.preventDefault(); setExcelDragOver(true); }}
                  onDragLeave={() => setExcelDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setExcelDragOver(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleExcelUpload(file);
                  }}
                  onClick={() => excelInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer flex-grow flex flex-col justify-center items-center min-h-[220px] transition-all duration-300 ${
                    excelDragOver 
                      ? 'border-[#0097b2] bg-[#0097b2]/5' 
                      : 'border-[#e6e0d8] hover:border-[#0097b2] hover:bg-[#faf7f2]'
                  }`}
                >
                  <input 
                    type="file" 
                    ref={excelInputRef} 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleExcelUpload(file);
                    }} 
                    accept=".xlsx, .xls, .csv" 
                    className="hidden" 
                  />
                  <FileSpreadsheet className="w-10 h-10 text-[#e27c7c] mb-2 opacity-80" />
                  <p className="text-xs font-medium text-[#2c2c2c]">
                    將包含商品列表的 Excel (.xlsx / .xls) 檔案拖曳至此，或點擊此處瀏覽上傳
                  </p>
                  <p className="text-[10px] text-[#666666] mt-2 leading-relaxed">
                    規格欄位：ID | Category | ZhName | EnName | Price
                  </p>
                </div>
              </div>

              {/* Right Column: Wix-style Manual Add Product Form */}
              <div className="bg-[#faf7f2] border border-[#e6e0d8] rounded-lg p-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2c2c2c] mb-3 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#0097b2]" />
                  方法 2：手動新增單件商品 / Add Single Product
                </h4>
                
                <form onSubmit={handleManualAddProduct} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* 中文名稱 */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold block">
                        商品中文名稱 * (Chinese Name)
                      </label>
                      <input 
                        type="text" 
                        required
                        value={manualZhName}
                        onChange={(e) => setManualZhName(e.target.value)}
                        placeholder="例如：法式優雅雪紡洋裝" 
                        className="w-full p-2 border border-[#e6e0d8] rounded-md text-xs bg-white outline-none focus:border-[#0097b2] transition-colors"
                      />
                    </div>
                    {/* 英文名稱 */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold block">
                        商品英文名稱 * (English Name)
                      </label>
                      <input 
                        type="text" 
                        required
                        value={manualEnName}
                        onChange={(e) => setManualEnName(e.target.value)}
                        placeholder="e.g. Elegant French Chiffon Dress" 
                        className="w-full p-2 border border-[#e6e0d8] rounded-md text-xs bg-white outline-none focus:border-[#0097b2] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* 價格 */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold block">
                        價格 Price * (HK$)
                      </label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        step="any"
                        value={manualPrice}
                        onChange={(e) => setManualPrice(e.target.value)}
                        placeholder="480" 
                        className="w-full p-2 border border-[#e6e0d8] rounded-md text-xs bg-white outline-none focus:border-[#0097b2] transition-colors"
                      />
                    </div>
                    {/* 種類 */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold block">
                        商品種類 * (Category)
                      </label>
                      <select
                        value={manualCategory}
                        onChange={(e) => setManualCategory(e.target.value)}
                        className="w-full p-2 border border-[#e6e0d8] rounded-md text-xs bg-white outline-none focus:border-[#0097b2] transition-colors"
                      >
                        <option value="dress">連身裙 Dress</option>
                        <option value="tops">上衣 Top</option>
                        <option value="acc">配飾 Accessory</option>
                        <option value="knitwear">針織衫 Knitwear</option>
                        <option value="pants">褲裝 Pants</option>
                      </select>
                    </div>
                  </div>

                  {/* Image Selector & Preview */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold block">
                      商品主圖 * (Main Image)
                    </label>
                    <div className="flex items-center gap-3">
                      {/* File upload trigger */}
                      <button
                        type="button"
                        onClick={() => {
                          const manualImgInput = document.getElementById('manual-image-uploader') as HTMLInputElement;
                          manualImgInput?.click();
                        }}
                        className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-[#e6e0d8] text-[10px] font-semibold tracking-wider uppercase rounded-md text-[#2c2c2c] cursor-pointer flex items-center gap-1 transition-all shadow-sm"
                      >
                        <Upload className="w-3 h-3 text-[#0097b2]" />
                        選擇商品首圖
                      </button>
                      <input 
                        type="file"
                        id="manual-image-uploader"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setManualImageFile(file);
                            setManualPreviewUrl(URL.createObjectURL(file));
                          }
                        }}
                      />
                      {/* Preview mini card */}
                      {manualPreviewUrl && (
                        <div className="relative w-9 h-9 border border-[#e6e0d8] rounded bg-white overflow-hidden p-0.5">
                          <img src={manualPreviewUrl} alt="preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Confirm Submission */}
                  <div className="pt-2 border-t border-[#e6e0d8]/40 flex justify-end">
                    <button 
                      type="submit"
                      className="px-5 py-2 bg-[#0097b2] hover:bg-[#007d94] text-white text-[10px] tracking-widest uppercase font-semibold transition-all rounded-md shadow-sm hover:shadow flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      確認上架商品
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* --- 1. LOOKBOOK 主頁面 --- */}
        {section === 'home' && (
          <div className="space-y-12 animate-fade-in" idsec="home">
            {/* Hero Banner */}
            <div className="text-center py-6">
              <p className="text-[#666666] font-serif italic text-sm tracking-[3px] mb-2 uppercase">JOA JOA Style Presents</p>
              <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[4px] text-[#0097b2] mb-3">Styling Diary</h1>
              <p className="text-xs sm:text-sm text-[#666666] tracking-[2px]">大人の日常著穿搭提案 • Premium Multi-wear Concept</p>
            </div>

            {/* Lookbook Row #1 */}
            <div className="magazine-row rounded shadow-sm p-6 sm:p-10 transition-transform hover:shadow-md duration-300">
              <div className="text-center mb-10">
                <p className="font-serif italic text-2xl text-[#0097b2] font-semibold tracking-wider">#01 Plain</p>
                <h2 className="text-xl font-medium tracking-[2px] mt-1 text-[#2c2c2c]">極簡純色連身裙</h2>
                <p className="text-xs text-[#666666] uppercase tracking-[1px] mt-0.5">Minimalist Solid Dress Series</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* On Style Card */}
                <div className="look-card rounded p-6 flex flex-col justify-between border border-[#e6e0d8]/60">
                  <div>
                    <span className="font-serif text-2xl font-bold tracking-[2px] text-[#0097b2] border-b-2 border-[#0097b2] pb-0.5 inline-block mb-5">ON.</span>
                    <div 
                       onClick={() => handleImageClick('lookbook', 'look-1-on')}
                      className={`look-image-placeholder w-full h-[400px] bg-[#f0eae1] flex flex-col items-center justify-center border border-dashed border-[#dcd4c7] rounded transition-all group overflow-hidden ${
                        isAdminMode ? 'hover:border-[#e27c7c]' : ''
                      }`}
                    >
                      {lookbookImages['look-1-on'] ? (
                        <img src={lookbookImages['look-1-on']} alt="Look 1 On" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-[#8a8276] opacity-70 mb-2" />
                          <strong className="text-xs tracking-wider text-[#8a8276]">[ ON STYLE IMAGE SLOT ]</strong>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#2c2c2c] mt-5 leading-relaxed">
                      俐落通勤風格。將襯衫連身裙完整扣好，搭配精緻皮革腰帶收緊腰線，展現優雅的主管氣場。
                      <span className="block text-xs text-[#666666] mt-1.5 italic font-light">Sophisticated Office Look. Fully buttoned shirt dress paired with a leather belt.</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => handleViewProduct(1)}
                    className="w-full py-3 bg-[#0097b2] hover:bg-[#007d94] text-white text-xs tracking-[2px] font-medium transition-colors uppercase mt-6 shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>SHOP THIS LOOK / 購買此造型</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Off Style Card */}
                <div className="look-card rounded p-6 flex flex-col justify-between border border-[#e6e0d8]/60">
                  <div>
                    <span className="font-serif text-2xl font-bold tracking-[2px] text-[#7baec5] border-b-2 border-[#7baec5] pb-0.5 inline-block mb-5">OFF.</span>
                    <div 
                      onClick={() => handleImageClick('lookbook', 'look-1-off')}
                      className={`look-image-placeholder w-full h-[400px] bg-[#f0eae1] flex flex-col items-center justify-center border border-dashed border-[#dcd4c7] rounded transition-all group overflow-hidden ${
                        isAdminMode ? 'hover:border-[#e27c7c]' : ''
                      }`}
                    >
                      {lookbookImages['look-1-off'] ? (
                        <img src={lookbookImages['look-1-off']} alt="Look 1 Off" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-[#8a8276] opacity-70 mb-2" />
                          <strong className="text-xs tracking-wider text-[#8a8276]">[ OFF STYLE IMAGE SLOT ]</strong>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#2c2c2c] mt-5 leading-relaxed">
                      週末率性休閒。解開所有鈕扣作為長版防曬外衣，內搭純白背心與高腰棉麻寬褲，流露率性慵懶感。
                      <span className="block text-xs text-[#666666] mt-1.5 italic font-light">Casual Weekend Layering. Unbuttoned as a light duster coat over a basic tank.</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => handleViewProduct(2)}
                    className="w-full py-3 bg-[#2c2c2c] hover:bg-[#444444] text-white text-xs tracking-[2px] font-medium transition-colors uppercase mt-6 shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>SHOP THIS LOOK / 購買此造型</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Lookbook Row #2 */}
            <div className="magazine-row rounded shadow-sm p-6 sm:p-10 transition-transform hover:shadow-md duration-300">
              <div className="text-center mb-10">
                <p className="font-serif italic text-2xl text-[#0097b2] font-semibold tracking-wider">#02 Modern</p>
                <h2 className="text-xl font-medium tracking-[2px] mt-1 text-[#2c2c2c]">條紋知性日常</h2>
                <p className="text-xs text-[#666666] uppercase tracking-[1px] mt-0.5">Modern Striped Daily Wear</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* On Style Card */}
                <div className="look-card rounded p-6 flex flex-col justify-between border border-[#e6e0d8]/60">
                  <div>
                    <span className="font-serif text-2xl font-bold tracking-[2px] text-[#0097b2] border-b-2 border-[#0097b2] pb-0.5 inline-block mb-5">ON.</span>
                    <div 
                      onClick={() => handleImageClick('lookbook', 'look-2-on')}
                      className={`look-image-placeholder w-full h-[400px] bg-[#f0eae1] flex flex-col items-center justify-center border border-dashed border-[#dcd4c7] rounded transition-all group overflow-hidden ${
                        isAdminMode ? 'hover:border-[#e27c7c]' : ''
                      }`}
                    >
                      {lookbookImages['look-2-on'] ? (
                        <img src={lookbookImages['look-2-on']} alt="Look 2 On" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-[#8a8276] opacity-70 mb-2" />
                          <strong className="text-xs tracking-wider text-[#8a8276]">[ ON STYLE IMAGE SLOT ]</strong>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#2c2c2c] mt-5 leading-relaxed">
                      法式浪漫風情。選用一字領條紋上衣搭配草編包，微露鎖骨線條，行走於南法暖陽的渡假氛圍。
                      <span className="block text-xs text-[#666666] mt-1.5 italic font-light">French Riviera Vibe. Stripe knit with a beautiful off-shoulder cut and vacation tote bag.</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => handleViewProduct(3)}
                    className="w-full py-3 bg-[#0097b2] hover:bg-[#007d94] text-white text-xs tracking-[2px] font-medium transition-colors uppercase mt-6 shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>SHOP THIS LOOK / 購買此造型</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Off Style Card */}
                <div className="look-card rounded p-6 flex flex-col justify-between border border-[#e6e0d8]/60">
                  <div>
                    <span className="font-serif text-2xl font-bold tracking-[2px] text-[#7baec5] border-b-2 border-[#7baec5] pb-0.5 inline-block mb-5">OFF.</span>
                    <div 
                      onClick={() => handleImageClick('lookbook', 'look-2-off')}
                      className={`look-image-placeholder w-full h-[400px] bg-[#f0eae1] flex flex-col items-center justify-center border border-dashed border-[#dcd4c7] rounded transition-all group overflow-hidden ${
                        isAdminMode ? 'hover:border-[#e27c7c]' : ''
                      }`}
                    >
                      {lookbookImages['look-2-off'] ? (
                        <img src={lookbookImages['look-2-off']} alt="Look 2 Off" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-[#8a8276] opacity-70 mb-2" />
                          <strong className="text-xs tracking-wider text-[#8a8276]">[ OFF STYLE IMAGE SLOT ]</strong>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#2c2c2c] mt-5 leading-relaxed">
                      日雜隨性簡約。條紋上衣紮入高腰寬版麻紗長褲，修飾腿型比例，呈現鬆弛而高級的週末氣質。
                      <span className="block text-xs text-[#666666] mt-1.5 italic font-light">Easy Linen Trousers Pair. High-rise trousers paired with stripes for ultimate Japanese loose charm.</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => handleViewProduct(4)}
                    className="w-full py-3 bg-[#2c2c2c] hover:bg-[#444444] text-white text-xs tracking-[2px] font-medium transition-colors uppercase mt-6 shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>SHOP THIS LOOK / 購買此造型</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 2. 商品選品選單頁面 (Shop Section) --- */}
        {section === 'shop' && (
          <div className="space-y-10 animate-fade-in" idsec="shop">
            {/* Category Selector */}
            <div className="flex justify-center gap-3 sm:gap-4 flex-wrap">
              <button 
                onClick={() => setShopCategory('all')} 
                className={`px-6 py-2.5 text-xs tracking-widest font-medium border border-[#e6e0d8] rounded transition-all duration-300 uppercase ${
                  shopCategory === 'all' 
                    ? 'bg-[#0097b2] border-[#0097b2] text-white shadow-sm' 
                    : 'bg-white text-[#2c2c2c] hover:bg-[#f0eae1]'
                }`}
              >
                ALL / 全部商品
              </button>
              <button 
                onClick={() => setShopCategory('dress')} 
                className={`px-6 py-2.5 text-xs tracking-widest font-medium border border-[#e6e0d8] rounded transition-all duration-300 uppercase ${
                  shopCategory === 'dress' 
                    ? 'bg-[#0097b2] border-[#0097b2] text-white shadow-sm' 
                    : 'bg-white text-[#2c2c2c] hover:bg-[#f0eae1]'
                }`}
              >
                DRESSES / 連身裙
              </button>
              <button 
                onClick={() => setShopCategory('tops')} 
                className={`px-6 py-2.5 text-xs tracking-widest font-medium border border-[#e6e0d8] rounded transition-all duration-300 uppercase ${
                  shopCategory === 'tops' 
                    ? 'bg-[#0097b2] border-[#0097b2] text-white shadow-sm' 
                    : 'bg-white text-[#2c2c2c] hover:bg-[#f0eae1]'
                }`}
              >
                TOPS & BOTTOMS / 上衣下裝
              </button>
              <button 
                onClick={() => setShopCategory('acc')} 
                className={`px-6 py-2.5 text-xs tracking-widest font-medium border border-[#e6e0d8] rounded transition-all duration-300 uppercase ${
                  shopCategory === 'acc' 
                    ? 'bg-[#0097b2] border-[#0097b2] text-white shadow-sm' 
                    : 'bg-white text-[#2c2c2c] hover:bg-[#f0eae1]'
                }`}
              >
                ACCESSORIES / 精緻配飾
              </button>
            </div>

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded border border-[#e6e0d8] text-[#666666]">
                <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-40 text-[#0097b2]" />
                <p className="text-sm font-medium">該分類目前暫無商品，敬請期待新裝上架！</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" id="products-catalog-grid">
                {filteredProducts.map(p => (
                  <div 
                    key={p.id} 
                    className="group bg-white border border-[#e6e0d8] rounded p-5 text-center transition-all duration-300 hover:shadow-md hover:-translate-y-1 flex flex-col justify-between"
                  >
                    <div>
                      {/* Product image with editable feature */}
                      <div 
                        onClick={() => {
                          if (isAdminMode) {
                            handleImageClick('product', p.id);
                          } else {
                            setModalProduct(p);
                            setModalColor('奶白色 / Cream');
                            setModalSize('S');
                            setModalQty(1);
                          }
                        }}
                        className={`product-img-box w-full h-72 bg-[#faf7f2] flex items-center justify-center rounded overflow-hidden relative cursor-pointer group-hover:opacity-95 transition-opacity ${
                          isAdminMode ? 'border border-dashed border-[#e27c7c]' : ''
                        }`}
                      >
                        {p.imgSrc ? (
                          <img src={p.imgSrc} alt={p.zhName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                        ) : (
                          <Camera className="w-8 h-8 text-[#aaa] opacity-40" />
                        )}
                      </div>

                      <div 
                        onClick={() => {
                          if (isAdminMode) {
                            handleViewProduct(p.id);
                          } else {
                            setModalProduct(p);
                            setModalColor('奶白色 / Cream');
                            setModalSize('S');
                            setModalQty(1);
                          }
                        }} 
                        className="mt-5 cursor-pointer block"
                      >
                        <h3 className="text-[#2c2c2c] text-sm sm:text-base font-medium group-hover:text-[#0097b2] transition-colors">{p.zhName}</h3>
                        <span className="text-xs text-[#666666] italic block mt-1 font-light">{p.enName}</span>
                        <div className="text-[#0097b2] font-semibold text-sm sm:text-base mt-3 font-serif">HK$ {p.price}</div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleAddToCart(p, 1, 'S', '奶白色 / Cream')}
                      className="w-full py-2.5 mt-5 bg-[#2c2c2c] text-white text-xs tracking-wider uppercase font-medium rounded hover:bg-[#0097b2] transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ADD TO CART / 加入購物車</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- 3. 產品詳情頁面 (Product Detail Section) --- */}
        {section === 'product-detail' && selectedProduct && (
          <div className="space-y-10 animate-fade-in" idsec="product-detail">
            {/* Breadcrumbs */}
            <div className="text-xs text-[#666666] tracking-wider flex items-center gap-2">
              <span onClick={() => handleSectionSwitch('shop')} className="cursor-pointer hover:underline text-[#0097b2]">Catalog</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#666666]/50" />
              <span className="uppercase text-[#666666]/80">{selectedProduct.category}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#666666]/50" />
              <span className="font-medium text-[#2c2c2c]">{selectedProduct.zhName}</span>
            </div>

            {/* Layout Wrapper */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white border border-[#e6e0d8] rounded p-6 sm:p-10 shadow-sm">
              
              {/* Image Gallery Column */}
              <div className="lg:col-span-7 flex flex-col md:flex-row gap-5">
                {/* Thumbnails Sidebar */}
                <div className="flex md:flex-col gap-3 order-2 md:order-1 flex-wrap">
                  {(selectedProduct.thumbs || [selectedProduct.imgSrc]).map((t, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => {
                        setActiveThumbIndex(idx);
                        handleImageClick('product-thumb', selectedProduct.id, idx);
                      }}
                      className={`thumb-slot w-16 h-20 bg-[#faf7f2] border rounded overflow-hidden cursor-pointer flex items-center justify-center transition-all ${
                        activeThumbIndex === idx 
                          ? 'border-[#0097b2] ring-2 ring-[#0097b2]/10' 
                          : 'border-[#e6e0d8] hover:border-[#0097b2]'
                      } ${isAdminMode ? 'border border-dashed border-[#e27c7c]' : ''}`}
                    >
                      {t ? (
                        <img src={t} alt={`thumb-${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Camera className="w-5 h-5 text-gray-300" />
                      )}
                    </div>
                  ))}
                  
                  {/* Append dummy slots in admin mode to expand views */}
                  {isAdminMode && (selectedProduct.thumbs?.length || 0) < 3 && (
                    <button 
                      onClick={() => {
                        const currentLen = selectedProduct.thumbs?.length || 0;
                        handleImageClick('product-thumb', selectedProduct.id, currentLen);
                      }}
                      className="w-16 h-20 border-2 border-dashed border-[#e27c7c] bg-[#fffcfc] rounded flex flex-col items-center justify-center text-[#e27c7c]"
                      title="新增細節展示圖"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  )}
                </div>

                {/* Main Preview */}
                <div 
                  onClick={() => handleImageClick('product', selectedProduct.id)}
                  className={`main-preview-slot flex-grow h-[450px] sm:h-[520px] bg-[#faf7f2] border border-[#e6e0d8] rounded overflow-hidden flex items-center justify-center cursor-pointer order-1 md:order-2 ${
                    isAdminMode ? 'border border-dashed border-[#e27c7c]' : ''
                  }`}
                >
                  {selectedProduct.thumbs && selectedProduct.thumbs[activeThumbIndex] ? (
                    <img 
                      src={selectedProduct.thumbs[activeThumbIndex]} 
                      alt="Product active view" 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                      referrerPolicy="no-referrer"
                    />
                  ) : selectedProduct.imgSrc ? (
                    <img 
                      src={selectedProduct.imgSrc} 
                      alt="Product active view" 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Camera className="w-12 h-12 text-[#aaa] opacity-40" />
                  )}
                </div>
              </div>

              {/* Info Detail Column */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-wide text-[#2c2c2c]">{selectedProduct.zhName}</h2>
                  <p className="text-sm text-[#666666] italic mt-1 font-light border-b border-[#faf7f2] pb-4">{selectedProduct.enName}</p>
                  
                  <div className="text-2xl font-semibold text-[#0097b2] font-serif py-5">HK$ {selectedProduct.price}</div>

                  {/* Specification Spec Color */}
                  <div className="space-y-2 mt-2">
                    <div className="text-xs text-[#666666] uppercase tracking-wider font-semibold">
                      Color: <span className="text-[#2c2c2c] font-normal">{selectedColor}</span>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setSelectedColor('奶白色 / Cream')} 
                        className={`w-6 h-6 rounded-full border border-gray-300 relative flex items-center justify-center ${selectedColor === '奶白色 / Cream' ? 'ring-2 ring-[#2c2c2c] ring-offset-2' : ''}`}
                        style={{ backgroundColor: '#faf7f2' }}
                        title="奶白色 / Cream"
                      />
                      <button 
                        onClick={() => setSelectedColor('深邃黑 / Charcoal')} 
                        className={`w-6 h-6 rounded-full border border-gray-300 relative flex items-center justify-center ${selectedColor === '深邃黑 / Charcoal' ? 'ring-2 ring-[#2c2c2c] ring-offset-2' : ''}`}
                        style={{ backgroundColor: '#2c2c2c' }}
                        title="深邃黑 / Charcoal"
                      />
                      <button 
                        onClick={() => setSelectedColor('淺大地 / Khaki')} 
                        className={`w-6 h-6 rounded-full border border-gray-300 relative flex items-center justify-center ${selectedColor === '淺大地 / Khaki' ? 'ring-2 ring-[#2c2c2c] ring-offset-2' : ''}`}
                        style={{ backgroundColor: '#cbbeae' }}
                        title="淺大地 / Khaki"
                      />
                    </div>
                  </div>

                  {/* Specification Spec Size */}
                  <div className="space-y-2 mt-6">
                    <div className="text-xs text-[#666666] uppercase tracking-wider font-semibold">Size:</div>
                    <div className="flex gap-2.5">
                      {['S', 'M', 'L'].map(s => (
                        <button 
                          key={s}
                          onClick={() => setSelectedSize(s)}
                          className={`w-10 h-10 border rounded text-xs font-semibold tracking-wider transition-all ${
                            selectedSize === s 
                              ? 'bg-[#2c2c2c] border-[#2c2c2c] text-white' 
                              : 'bg-white border-[#e6e0d8] text-[#2c2c2c] hover:bg-[#faf7f2]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Extra info collapsible mocks */}
                  <div className="mt-8 pt-5 border-t border-[#e6e0d8] space-y-3.5">
                    <details className="group cursor-pointer">
                      <summary className="text-xs font-semibold uppercase tracking-wider text-[#555] flex justify-between items-center outline-none list-none">
                        <span>商品詳細敘述 (Description)</span>
                        <ChevronRight className="w-4 h-4 text-[#666] group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="text-xs text-[#666] mt-2.5 leading-relaxed space-y-1">
                        <p>• 大人の日常著經典，選用日本特級精梳棉面料織成。</p>
                        <p>• 寬鬆落肩剪裁與經典一穿多搭基因，兼顧通風舒適與修飾廓形。</p>
                        <p>• 親膚不易縐褶，極具質感、挺度良好。</p>
                      </div>
                    </details>
                    <details className="group cursor-pointer">
                      <summary className="text-xs font-semibold uppercase tracking-wider text-[#555] flex justify-between items-center outline-none list-none border-t border-[#faf7f2] pt-3">
                        <span>洗滌與面料保養 (Composition & Care)</span>
                        <ChevronRight className="w-4 h-4 text-[#666] group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="text-xs text-[#666] mt-2.5 leading-relaxed">
                        <p>面料成份：70% 精梳棉 / Cotton, 30% 聚酯纖維 / Polyester。</p>
                        <p className="mt-1">保養建議：建議使用中性洗滌劑放洗衣袋冷水弱速機洗，避免烘乾或烈日曝曬。低溫隔布熨燙。</p>
                      </div>
                    </details>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="mt-8 pt-5 border-t border-[#e6e0d8] flex gap-4 items-center">
                  <div className="flex items-center border border-[#e6e0d8] bg-white h-11 rounded">
                    <button 
                      onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                      className="w-10 h-full flex items-center justify-center hover:bg-gray-50 transition-colors text-[#666]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input 
                      type="text" 
                      readOnly 
                      value={detailQty} 
                      className="w-10 h-full text-center text-sm font-medium outline-none text-[#2c2c2c]"
                    />
                    <button 
                      onClick={() => setDetailQty(detailQty + 1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-gray-50 transition-colors text-[#666]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button 
                    onClick={() => handleAddToCart(selectedProduct, detailQty, selectedSize, selectedColor)}
                    className="flex-grow h-11 bg-[#2c2c2c] hover:bg-[#0097b2] text-white text-xs tracking-wider uppercase font-semibold transition-colors shadow-sm"
                  >
                    ADD TO CART / 加入購物車
                  </button>

                  <button className="w-11 h-11 border border-[#e6e0d8] bg-white hover:bg-[#faf7f2] rounded flex items-center justify-center text-[#666] transition-colors">
                    <Heart className="w-4 h-4 hover:fill-red-400 hover:text-red-400 transition-colors" />
                  </button>
                </div>
              </div>
            </div>

            {/* Recommended Products */}
            <div className="space-y-6">
              <div className="text-center font-serif text-lg tracking-widest text-[#666] uppercase mt-12 py-3 border-b border-[#e6e0d8]/60">
                YOU MAY ALSO LIKE / 您可能會喜歡
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {products
                  .filter(p => p.id !== selectedProduct.id)
                  .slice(0, 4)
                  .map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => handleViewProduct(p.id)}
                      className="group bg-white border border-[#e6e0d8] rounded p-4 text-center cursor-pointer transition-all hover:shadow-sm"
                    >
                      <div className="w-full h-48 bg-[#faf7f2] flex items-center justify-center overflow-hidden rounded">
                        {p.imgSrc ? (
                          <img src={p.imgSrc} alt={p.zhName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                        ) : (
                          <Camera className="w-6 h-6 text-gray-300" />
                        )}
                      </div>
                      <h4 className="text-xs sm:text-sm font-medium text-[#2c2c2c] mt-3 group-hover:text-[#0097b2] truncate">{p.zhName}</h4>
                      <div className="text-xs text-[#0097b2] font-semibold mt-1 font-serif">HK$ {p.price}</div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* --- 4. 購物車頁面 (Shopping Cart Section) --- */}
        {section === 'cart' && (
          <div className="bg-white border border-[#e6e0d8] rounded p-6 sm:p-10 shadow-sm animate-fade-in" idsec="cart">
            <h2 className="text-xl sm:text-2xl font-serif font-medium tracking-wide text-[#2c2c2c] mb-6 border-b border-[#faf7f2] pb-4">
              Your Shopping Cart / 您的購物車
            </h2>

            {cart.length === 0 ? (
              <div className="text-center py-20 text-[#666666]">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-[#e6e0d8]" />
                <p className="text-sm">Your cart is currently empty / 您的購物車內暫無選購商品。</p>
                <button 
                  onClick={() => handleSectionSwitch('shop')}
                  className="mt-6 px-6 py-2.5 bg-[#0097b2] text-white text-xs tracking-widest font-medium uppercase hover:bg-[#007d94] transition-colors rounded shadow-sm"
                >
                  探索新品選購
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Desktop view */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-[#e6e0d8] text-left text-xs text-[#666666] tracking-wider uppercase font-semibold">
                        <th className="pb-4">Product / 商品項目</th>
                        <th className="pb-4 text-center">Specs / 規格</th>
                        <th className="pb-4 text-center">Price / 單價</th>
                        <th className="pb-4 text-center">Qty / 數量</th>
                        <th className="pb-4 text-center">Total / 小計</th>
                        <th className="pb-4 text-right">Action / 操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.map((item, index) => (
                        <tr key={index} className="border-b border-[#faf7f2] text-sm text-[#2c2c2c]">
                          <td className="py-6 flex items-center gap-4">
                            <div className="w-14 h-18 bg-[#faf7f2] border rounded overflow-hidden flex-shrink-0">
                              {item.product.imgSrc ? (
                                <img src={item.product.imgSrc} alt={item.product.zhName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <Camera className="w-4 h-4 text-gray-300 mx-auto mt-6" />
                              )}
                            </div>
                            <div>
                              <h4 className="font-medium">{item.product.zhName}</h4>
                              <p className="text-xs text-[#666] italic mt-0.5">{item.product.enName}</p>
                            </div>
                          </td>
                          <td className="py-6 text-center text-xs">
                            <span className="bg-[#faf7f2] border px-2 py-1 rounded inline-block mr-1">Size: {item.size}</span>
                            <span className="bg-[#faf7f2] border px-2 py-1 rounded inline-block">{item.color.split(' / ')[0]}</span>
                          </td>
                          <td className="py-6 text-center font-serif font-medium">HK$ {item.product.price}</td>
                          <td className="py-6 text-center">
                            <div className="inline-flex items-center border rounded bg-[#faf7f2]">
                              <button 
                                onClick={() => {
                                  if (item.quantity > 1) {
                                    const updated = [...cart];
                                    updated[index].quantity -= 1;
                                    setCart(updated);
                                  }
                                }}
                                className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 transition-colors text-xs"
                              >
                                -
                              </button>
                              <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                              <button 
                                onClick={() => {
                                  const updated = [...cart];
                                  updated[index].quantity += 1;
                                  setCart(updated);
                                }}
                                className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 transition-colors text-xs"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-6 text-center font-serif font-semibold text-[#0097b2]">HK$ {item.product.price * item.quantity}</td>
                          <td className="py-6 text-right">
                            <button 
                              onClick={() => handleRemoveFromCart(index)}
                              className="text-red-500 hover:text-red-700 flex items-center gap-1 ml-auto text-xs"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>刪除</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile list view */}
                <div className="md:hidden space-y-4">
                  {cart.map((item, index) => (
                    <div key={index} className="border border-[#e6e0d8] rounded p-4 space-y-3 bg-[#faf7f2]/40">
                      <div className="flex gap-4">
                        <div className="w-16 h-20 bg-[#faf7f2] border rounded overflow-hidden flex-shrink-0">
                          {item.product.imgSrc ? (
                            <img src={item.product.imgSrc} alt={item.product.zhName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <Camera className="w-5 h-5 text-gray-300 mx-auto mt-7" />
                          )}
                        </div>
                        <div className="flex-grow">
                          <h4 className="text-sm font-medium">{item.product.zhName}</h4>
                          <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-1">
                            <span className="bg-white px-1.5 py-0.5 border rounded">尺碼: {item.size}</span>
                            <span className="bg-white px-1.5 py-0.5 border rounded">{item.color.split(' / ')[0]}</span>
                          </div>
                          <div className="text-[#0097b2] font-semibold font-serif text-sm mt-2">HK$ {item.product.price}</div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-[#e6e0d8]/40">
                        <div className="flex items-center border rounded bg-white">
                          <button 
                            onClick={() => {
                              if (item.quantity > 1) {
                                const updated = [...cart];
                                updated[index].quantity -= 1;
                                  setCart(updated);
                                }
                              }}
                              className="w-7 h-7 flex items-center justify-center text-xs"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                            <button 
                              onClick={() => {
                                const updated = [...cart];
                                updated[index].quantity += 1;
                                  setCart(updated);
                                }}
                                className="w-7 h-7 flex items-center justify-center text-xs"
                              >
                                +
                              </button>
                            </div>
                            <button 
                              onClick={() => handleRemoveFromCart(index)}
                              className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>刪除</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                  {/* Summary & Checkout Button */}
                  <div className="border-t border-[#e6e0d8] pt-6 flex flex-col items-end gap-4">
                    <div className="flex items-center gap-8 text-sm sm:text-base">
                      <span className="text-[#666666]">商品小計 / Subtotal:</span>
                      <strong className="text-2xl font-serif text-[#0097b2]">HK$ {cartSubtotal}</strong>
                    </div>
                    <button 
                      onClick={() => handleSectionSwitch('checkout')}
                      className="px-8 py-3.5 bg-[#0097b2] hover:bg-[#007d94] text-white text-xs tracking-widest font-semibold uppercase rounded transition-colors shadow flex items-center gap-2"
                    >
                      <span>PROCEED TO CHECKOUT / 前往安全結帳</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        {/* --- 5. CHECKOUT 結帳頁面 (Checkout Section - Remade from image_024ba4.jpg) --- */}
        {section === 'checkout' && (
          <div className="animate-fade-in" idsec="checkout">
            {/* Top Back link */}
            <div className="mb-6">
              <button 
                onClick={() => handleSectionSwitch('cart')}
                className="text-xs text-[#0097b2] hover:underline font-semibold flex items-center gap-1.5 uppercase tracking-wider"
              >
                <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                返回修改購物車
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Form Details */}
              <div className="lg:col-span-7 bg-white border border-[#e6e0d8] rounded p-6 sm:p-10 shadow-sm">
                <form onSubmit={handleSubmitCheckout} className="space-y-8">
                  
                  {/* Shipping Address */}
                  <div>
                    <h3 className="text-sm font-semibold tracking-wider text-[#2c2c2c] uppercase border-b border-[#2c2c2c] pb-2 mb-5">
                      Shipping Address / 收件人資訊
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs uppercase tracking-wider text-[#666] font-medium block">First Name / 名字 *</label>
                        <input 
                          type="text" 
                          required 
                          value={firstName} 
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Connie" 
                          className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/45 outline-none font-sans"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs uppercase tracking-wider text-[#666] font-medium block">Last Name / 姓氏 *</label>
                        <input 
                          type="text" 
                          required 
                          value={lastName} 
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Perry" 
                          className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/45 outline-none font-sans"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 mt-4">
                      <label className="text-xs uppercase tracking-wider text-[#666] font-medium block">Street Address / 詳細收件地址 *</label>
                      <input 
                        type="text" 
                        required 
                        value={address} 
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="例如: 順豐智能櫃代碼 / 住宅街道大廈與室號" 
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/45 outline-none font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                      <div className="space-y-1.5">
                        <label className="text-xs uppercase tracking-wider text-[#666] font-medium block">City / 城市 *</label>
                        <input 
                          type="text" 
                          required 
                          value={city} 
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Hong Kong" 
                          className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/45 outline-none font-sans"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs uppercase tracking-wider text-[#666] font-medium block">Phone / 聯絡電話 *</label>
                        <input 
                          type="tel" 
                          required 
                          value={phone} 
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+852 98765432" 
                          className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/45 outline-none font-sans"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shipping Method */}
                  <div>
                    <h3 className="text-sm font-semibold tracking-wider text-[#2c2c2c] uppercase border-b border-[#2c2c2c] pb-2 mb-5">
                      Shipping Method / 配送方式
                    </h3>
                    <div className="relative">
                      <select 
                        value={shippingMethod} 
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2] outline-none font-sans appearance-none"
                      >
                        <option value="sf">順豐速運貨到付郵資 / 自提櫃 — 滿 HK$500 享免運費</option>
                      </select>
                      <ChevronRight className="w-4 h-4 text-gray-400 absolute right-3 top-4 pointer-events-none rotate-90" />
                    </div>
                  </div>

                  {/* Payment Transfer Section */}
                  <div>
                    <h3 className="text-sm font-semibold tracking-wider text-[#2c2c2c] uppercase border-b border-[#2c2c2c] pb-2 mb-4">
                      Payment Method / 付款方式
                    </h3>

                    {/* Premium Minimalist Radio Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                      {/* FPS Radio Button */}
                      <button
                        type="button"
                        onClick={() => setPaymentTab('fps')}
                        className={`flex items-center gap-3 p-3.5 rounded-lg border transition-all duration-300 text-left cursor-pointer ${
                          paymentTab === 'fps'
                            ? 'bg-[#0097b2]/5 border-[#0097b2] shadow-sm'
                            : 'bg-white border-[#e6e0d8] text-[#666666] hover:bg-[#faf7f2]/50 hover:text-[#2c2c2c]'
                        }`}
                      >
                        <div className="flex items-center justify-center flex-shrink-0">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            paymentTab === 'fps' ? 'border-[#0097b2]' : 'border-[#e6e0d8]'
                          }`}>
                            {paymentTab === 'fps' && (
                              <div className="w-2.5 h-2.5 rounded-full bg-[#0097b2]" />
                            )}
                          </div>
                        </div>
                        <span className={`text-xs font-semibold uppercase tracking-wider ${
                          paymentTab === 'fps' ? 'text-[#0097b2]' : 'text-[#666666]'
                        }`}>
                          FPS 轉數快
                        </span>
                      </button>

                      {/* PayMe Radio Button */}
                      <button
                        type="button"
                        onClick={() => setPaymentTab('payme')}
                        className={`flex items-center gap-3 p-3.5 rounded-lg border transition-all duration-300 text-left cursor-pointer ${
                          paymentTab === 'payme'
                            ? 'bg-[#0097b2]/5 border-[#0097b2] shadow-sm'
                            : 'bg-white border-[#e6e0d8] text-[#666666] hover:bg-[#faf7f2]/50 hover:text-[#2c2c2c]'
                        }`}
                      >
                        <div className="flex items-center justify-center flex-shrink-0">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            paymentTab === 'payme' ? 'border-[#0097b2]' : 'border-[#e6e0d8]'
                          }`}>
                            {paymentTab === 'payme' && (
                              <div className="w-2.5 h-2.5 rounded-full bg-[#0097b2]" />
                            )}
                          </div>
                        </div>
                        <span className={`text-xs font-semibold uppercase tracking-wider ${
                          paymentTab === 'payme' ? 'text-[#0097b2]' : 'text-[#666666]'
                        }`}>
                          PayMe
                        </span>
                      </button>

                      {/* Alipay Radio Button */}
                      <button
                        type="button"
                        onClick={() => setPaymentTab('alipay')}
                        className={`flex items-center gap-3 p-3.5 rounded-lg border transition-all duration-300 text-left cursor-pointer ${
                          paymentTab === 'alipay'
                            ? 'bg-[#0097b2]/5 border-[#0097b2] shadow-sm'
                            : 'bg-white border-[#e6e0d8] text-[#666666] hover:bg-[#faf7f2]/50 hover:text-[#2c2c2c]'
                        }`}
                      >
                        <div className="flex items-center justify-center flex-shrink-0">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            paymentTab === 'alipay' ? 'border-[#0097b2]' : 'border-[#e6e0d8]'
                          }`}>
                            {paymentTab === 'alipay' && (
                              <div className="w-2.5 h-2.5 rounded-full bg-[#0097b2]" />
                            )}
                          </div>
                        </div>
                        <span className={`text-xs font-semibold uppercase tracking-wider ${
                          paymentTab === 'alipay' ? 'text-[#0097b2]' : 'text-[#666666]'
                        }`}>
                          支付寶 Alipay
                        </span>
                      </button>
                    </div>
                    
                    {/* Dynamic Content Boxes */}
                    {paymentTab === 'fps' && (
                      /* 1. FPS Payment Details */
                      <div className="bg-[#faf7f2] border border-[#e6e0d8] rounded-lg p-5 mb-5 flex items-start gap-3.5 animate-fade-in">
                        <div className="p-1.5 bg-[#0097b2]/10 text-[#0097b2] rounded mt-0.5">
                          <Info className="w-4 h-4" />
                        </div>
                        <div className="text-xs text-[#666666] space-y-2.5 leading-relaxed flex-1">
                          <p className="font-semibold text-sm text-[#2c2c2c] tracking-wide">FPS 轉數快轉帳資訊：</p>
                          <div className="space-y-1.5 bg-white border border-[#e6e0d8]/60 p-3 rounded-md">
                            <p>• 轉數快 FPS 識別碼 / ID：<strong className="text-[#0097b2] text-sm select-all font-serif">168994231</strong> (JOA GLOBAL CO.)</p>
                            <p>• 收款電話號碼 / Phone Number：<strong className="text-[#0097b2] text-sm select-all font-serif">+852 5543 9920</strong></p>
                          </div>
                          <p className="text-[11px] text-[#888888] italic">溫馨提示：請先完成轉帳並截圖，將截圖上載於下方以便系統自動對帳發貨。</p>
                        </div>
                      </div>
                    )}

                    {paymentTab === 'payme' && (
                      /* 2. PayMe / Bank Transfer Details */
                      <div className="bg-[#faf7f2] border border-[#e6e0d8] rounded-lg p-5 mb-5 space-y-4 animate-fade-in">
                        <div className="flex items-start gap-3.5">
                          <div className="p-1.5 bg-[#0097b2]/10 text-[#0097b2] rounded mt-0.5">
                            <QrCode className="w-4 h-4" />
                          </div>
                          <div className="text-xs text-[#666666] space-y-2.5 leading-relaxed flex-1">
                            <p className="font-semibold text-sm text-[#2c2c2c] tracking-wide">PayMe / 銀行轉賬付款資訊：</p>
                            <div className="space-y-1.5 bg-white border border-[#e6e0d8]/60 p-3 rounded-md">
                              <p>• 銀行名稱 / Bank Name：<strong>中國銀行 (Bank of China)</strong></p>
                              <p>• 港元往來戶口 / Account No.：<strong className="text-[#0097b2] text-sm select-all font-serif">012-XXX-XXXXXX</strong></p>
                              <p>• 收款名稱 / Account Name：<strong>JOA JOA Global Co.</strong></p>
                            </div>
                            <p>• 客人亦可掃描下方 QR Code 使用 PayMe 付款，或直接轉賬至上述中銀戶口。付款後請同樣於下方上傳收據入數紙。</p>
                          </div>
                        </div>
                        
                        {/* Image position with placeholder for PayMe QR Code */}
                        <div className="flex justify-center pt-1">
                          <div className="relative w-44 h-44 bg-white border border-[#e6e0d8] rounded-lg flex flex-col items-center justify-center overflow-hidden p-2 shadow-sm group">
                            <img 
                              src="" 
                              alt="PayMe QR Code" 
                              className="w-full h-full object-contain"
                              onLoad={() => setPaymeQrError(false)}
                              onError={() => setPaymeQrError(true)}
                            />
                            {paymeQrError && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center p-3 bg-[#faf7f2]/90 text-center">
                                <QrCode className="w-8 h-8 text-[#0097b2] mb-1.5 opacity-60" />
                                <span className="text-[10px] text-[#2c2c2c] font-medium leading-relaxed">
                                  PayMe QR Code 佔位符
                                </span>
                                <span className="text-[9px] text-[#666666] mt-0.5">
                                  (請於 App.tsx 中置換 img src)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentTab === 'alipay' && (
                      /* 3. AlipayHK Payment Details */
                      <div className="bg-[#faf7f2] border border-[#e6e0d8] rounded-lg p-5 mb-5 space-y-4 animate-fade-in">
                        <div className="flex items-start gap-3.5">
                          <div className="p-1.5 bg-[#0097b2]/10 text-[#0097b2] rounded mt-0.5">
                            <QrCode className="w-4 h-4" />
                          </div>
                          <div className="text-xs text-[#666666] space-y-2 flex-1 leading-relaxed">
                            <p className="font-semibold text-sm text-[#2c2c2c] tracking-wide">支付寶 AlipayHK 付款資訊：</p>
                            <p>請使用手機支付寶 App 掃描下方 QR Code 進行付款。付款後請同樣於下方上傳收據入數紙。</p>
                          </div>
                        </div>
                        
                        {/* Image position with placeholder for Alipay QR Code */}
                        <div className="flex justify-center pt-1">
                          <div className="relative w-44 h-44 bg-white border border-[#e6e0d8] rounded-lg flex flex-col items-center justify-center overflow-hidden p-2 shadow-sm group">
                            <img 
                              src="" 
                              alt="Alipay QR Code" 
                              className="w-full h-full object-contain"
                              onLoad={() => setAlipayQrError(false)}
                              onError={() => setAlipayQrError(true)}
                            />
                            {alipayQrError && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center p-3 bg-[#faf7f2]/90 text-center">
                                <QrCode className="w-8 h-8 text-[#0097b2] mb-1.5 opacity-60" />
                                <span className="text-[10px] text-[#2c2c2c] font-medium leading-relaxed">
                                  支付寶 Alipay 收款 QR Code
                                </span>
                                <span className="text-[9px] text-[#666666] mt-0.5">
                                  (請於 App.tsx 中置換 img src)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-[#2c2c2c] font-semibold block">
                        上載轉帳完成嘅圖片 / Upload Transfer Receipt *
                      </label>
                      
                      <div 
                        onDragOver={(e) => { e.preventDefault(); }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleReceiptChange(file);
                        }}
                        onClick={() => {
                          const el = document.getElementById('receipt-file-picker');
                          el?.click();
                        }}
                        className="receipt-upload-area relative border-2 border-dashed border-[#0097b2] bg-[#fcfbfa] hover:bg-[#faf6f0] rounded-lg p-6 text-center transition-all duration-300 min-h-[200px] flex flex-col items-center justify-center cursor-pointer"
                      >
                        {receiptImg ? (
                          <div className="absolute inset-0 bg-white p-3 flex flex-col items-center justify-center rounded-lg">
                            <button 
                              type="button" 
                              onClick={(e) => {
                                e.stopPropagation();
                                setReceiptImg(null);
                              }}
                              className="absolute top-2 right-2 bg-black/60 text-white hover:bg-black text-xs font-semibold px-2.5 py-1 rounded transition-colors z-20"
                            >
                              REMOVE / 刪除
                            </button>
                            <img 
                              src={receiptImg} 
                              alt="Receipt Receipt Preview" 
                              className="w-full h-full object-contain" 
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        ) : (
                          <>
                            <Upload className="w-10 h-10 text-[#0097b2] opacity-75 mb-2.5" />
                            <p className="text-sm font-medium text-[#2c2c2c]">
                              點擊此處選取，或直接將轉帳截圖拖曳、粘貼至此
                            </p>
                            <span className="text-xs text-[#666666] mt-1">
                              支援 JPG, PNG 格式轉帳收據截圖
                            </span>
                          </>
                        )}
                      </div>
                      <input 
                        type="file" 
                        id="receipt-file-picker" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleReceiptChange(file);
                        }}
                      />
                    </div>
                  </div>

                  {/* Hidden Place Order submit button (triggered by sidebar summary button) */}
                  <button type="submit" id="checkout-form-submit-btn" className="hidden" />
                </form>
              </div>

              {/* Right Column: Order Summary (Sticky Sidebar) */}
              <div className="lg:col-span-5 bg-white border border-[#e6e0d8] rounded p-6 shadow-sm lg:sticky lg:top-28">
                <h3 className="text-sm font-semibold tracking-wider text-[#2c2c2c] uppercase border-b border-[#2c2c2c] pb-2 mb-4">
                  Order Summary / 訂單項目
                </h3>

                {/* Products list scrollable */}
                <div className="max-h-[350px] overflow-y-auto divide-y divide-[#faf7f2] pr-2">
                  {cart.map((item, idx) => (
                    <div key={idx} className="py-4 flex gap-4 items-center">
                      <div className="w-12 h-16 bg-[#faf7f2] border border-[#e6e0d8]/50 rounded overflow-hidden flex-shrink-0">
                        {item.product.imgSrc ? (
                          <img src={item.product.imgSrc} alt={item.product.zhName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <Camera className="w-4 h-4 text-gray-300 mx-auto mt-6" />
                        )}
                      </div>
                      <div className="flex-grow text-xs sm:text-sm">
                        <strong className="font-medium text-[#2c2c2c] block truncate">{item.product.zhName}</strong>
                        <span className="text-xs text-[#666666] mt-0.5 block italic">Size: {item.size} | {item.color.split(' / ')[0]}</span>
                        <span className="text-xs text-[#666666] block mt-0.5 font-light">Qty: {item.quantity}</span>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold font-serif text-[#2c2c2c]">
                        HK$ {item.product.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Math computation values */}
                <div className="border-t border-[#e6e0d8] mt-4 pt-4 space-y-2.5">
                  <div className="flex justify-between text-xs text-[#666666]">
                    <span>Subtotal / 商品小計</span>
                    <span className="font-serif">HK$ {cartSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#666666]">
                    <span>Shipping / 順豐運費</span>
                    <span className="font-serif">{shippingFee === 0 ? "FREE / 免運費" : `HK$ ${shippingFee}`}</span>
                  </div>
                  
                  <div className="flex justify-between items-center text-[#2c2c2c] pt-4 border-t border-[#e6e0d8] font-semibold">
                    <span className="text-sm">Order Total (HKD) / 總計金額</span>
                    <span className="text-xl font-serif text-[#0097b2]">HK$ {cartTotal}</span>
                  </div>
                </div>

                {/* Final Submit Trigger */}
                <button 
                  onClick={() => {
                    const btn = document.getElementById('checkout-form-submit-btn');
                    btn?.click();
                  }}
                  className="w-full mt-6 py-3.5 bg-[#2c2c2c] hover:bg-[#0097b2] text-white text-xs tracking-widest uppercase font-semibold transition-colors rounded shadow-sm flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Place Order / 提交訂單</span>
                </button>

                {/* Easy Returns Guide */}
                <div className="mt-5 bg-[#faf7f2] border border-[#0097b2]/30 rounded-lg p-4 space-y-3 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#2c2c2c] border-b border-[#0097b2]/10 pb-2">
                    <Package className="w-4 h-4 text-[#0097b2]" />
                    <span>輕鬆退貨小指南（收貨後 48 小時內可申請退貨）</span>
                  </div>
                  <div className="space-y-2.5 text-xs text-[#555555] leading-relaxed">
                    <div className="flex items-start gap-2">
                      <span className="text-[#e27c7c] text-[13px] leading-none mt-0.5">❌</span>
                      <p>
                        <span className="font-semibold text-[#2c2c2c]">商品瑕疵</span> ➜ 免運費退換 + 全額退款，由我們全額負責。
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[#0097b2] text-[13px] leading-none mt-0.5">📐</span>
                      <p>
                        <span className="font-semibold text-[#2c2c2c]">尺寸不合/換風格</span> ➜ 僅需支付 <strong className="text-[#0097b2]">$30</strong> 退貨處理費 即可辦理。
                      </p>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#666666] italic flex items-center gap-1.5 pt-2 border-t border-[#0097b2]/10">
                    <Lightbulb className="w-3.5 h-3.5 text-[#0097b2] flex-shrink-0 animate-pulse" />
                    <span>（貼心提醒：下單前歡迎私訊小幫手詢問尺寸喔！）</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* --- 6. ABOUT 品牌理念頁面 --- */}
        {section === 'about' && (
          <div className="max-w-[750px] mx-auto bg-white border border-[#e6e0d8] rounded p-10 shadow-sm text-center space-y-8 animate-fade-in" idsec="about">
            <div className="space-y-1">
              <h2 className="font-serif text-3xl font-medium text-[#0097b2]">JOA JOA</h2>
              <p className="text-[11px] text-[#666666] tracking-[3px] uppercase">Our Philosophy / 品牌理念</p>
            </div>

            <div className="w-full h-80 bg-[#faf7f2] rounded border border-[#e6e0d8]/60 overflow-hidden flex items-center justify-center relative">
              <img 
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200" 
                alt="Studio atelier styling" 
                className="w-full h-full object-cover opacity-90"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-[#faf7f2]/10 backdrop-blur-[1px]" />
            </div>

            <div className="text-sm text-[#444444] leading-relaxed space-y-4 text-justify max-w-[600px] mx-auto font-sans font-light">
              <p>
                「衣物不應只是每日的盲目更換，而是一場關於優雅與百搭的生活美學。」
              </p>
              <p>
                JOA JOA 專為注重細節、追求輕質感的大人系女性，搜羅與設計擁有「一件多穿」基因的精品級服飾。
                我們相信，簡約剪裁搭配頂級天然面料（精梳棉、水洗麻、絲光針織），就能經由俐落的疊穿（Layering），
                在辦公通勤的「ON Style」與日常放鬆休閒的「OFF Style」之間自由轉換。
              </p>
              <p>
                讓穿搭回歸純粹的樂趣。隨性、高級、毫不費力，這就是 JOA JOA 的美好哲理。
              </p>
            </div>
          </div>
        )}

        {/* --- 7. POLICY 購物須知條款頁面 --- */}
        {section === 'policy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in" idsec="policy">
            
            {/* Payment Methods */}
            <div className="bg-white border border-[#e6e0d8] rounded p-8 shadow-sm space-y-6">
              <h3 className="text-sm font-semibold text-[#0097b2] uppercase tracking-wider border-l-3 border-[#0097b2] pl-3">
                PAYMENT METHODS / 付款方式
              </h3>
              <ul className="space-y-4 text-xs sm:text-sm text-[#444444]">
                <li className="space-y-1">
                  <strong className="text-[#2c2c2c] font-medium block">轉數快 FPS 快速轉帳：</strong>
                  <p className="text-[#666666] leading-relaxed">請轉賬至本公司專用手機識別碼：<strong>+852 5543 9920</strong>，轉賬完成後，請於結帳頁面上傳成功的截圖以便財務對帳。</p>
                </li>
                <li className="space-y-1">
                  <strong className="text-[#2c2c2c] font-medium block">PayMe / 支付寶 (AlipayHK)：</strong>
                  <p className="text-[#666666] leading-relaxed">支持香港本地主流電子支付。若需要獲得即時二維碼掃描 PayCode，亦可隨時聯絡我們專屬客服獲取。</p>
                </li>
              </ul>
            </div>

            {/* Delivery Logistics */}
            <div className="bg-white border border-[#e6e0d8] rounded p-8 shadow-sm space-y-6">
              <h3 className="text-sm font-semibold text-[#0097b2] uppercase tracking-wider border-l-3 border-[#0097b2] pl-3">
                DELIVERY & LOGISTICS / 配送政策
              </h3>
              <ul className="space-y-4 text-xs sm:text-sm text-[#444444]">
                <li className="space-y-1">
                  <strong className="text-[#2c2c2c] font-medium block">順豐速運配送服務 (SF Express)：</strong>
                  <p className="text-[#666666] leading-relaxed">全店所有訂單均採用順豐速運（可配送至順豐智能櫃、順豐自提點、工商或住宅地址）。</p>
                </li>
                <li className="space-y-1">
                  <strong className="text-[#2c2c2c] font-medium block">運費及包郵細則：</strong>
                  <p className="text-[#666666] leading-relaxed">單筆訂單購物滿 <strong>HK$ 500</strong> 即可享有免運費優惠；未滿額之訂單運費將於下單結算時自動添加 HK$ 30 郵資，或選擇順豐到付。</p>
                </li>
              </ul>
            </div>

          </div>
        )}

        {/* --- 8. ACCOUNT & USER DASHBOARD 登入與管理控制面板 --- */}
        {section === 'account' && (
          <div className="max-w-[900px] mx-auto animate-fade-in" idsec="account">
            {!user ? (
              <div className="grid grid-cols-1 md:grid-cols-2 bg-white border border-[#e6e0d8] rounded overflow-hidden shadow-md divide-y md:divide-y-0 md:divide-x divide-[#e6e0d8]/80">
                {/* Login side */}
                <div className="p-8 sm:p-12 space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold text-[#2c2c2c]">Welcome Back</h3>
                    <p className="text-xs text-[#666666] uppercase tracking-wider mt-1">Member Login / 會員登入</p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#666] block">Email Address / 電子郵件 *</label>
                      <input 
                        name="email"
                        type="email" 
                        required 
                        placeholder="請輸入電子郵件 Email Address" 
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/50 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#66] block">Password / 密碼 *</label>
                      <input 
                        type="password" 
                        required 
                        placeholder="請輸入密碼 Password" 
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-[#faf7f2]/50 outline-none"
                      />
                    </div>
                    <button 
                      type="submit" 
                      className="w-full py-3 bg-[#0097b2] hover:bg-[#007d94] text-white text-xs tracking-widest uppercase font-semibold rounded transition-colors shadow-sm cursor-pointer"
                    >
                      SIGN IN / 登入帳戶
                    </button>
                  </form>

                  {/* Elegant Divider */}
                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-[#e6e0d8]"></div>
                    <span className="flex-shrink mx-4 text-[10px] uppercase tracking-widest text-[#999999]">or / 或</span>
                    <div className="flex-grow border-t border-[#e6e0d8]"></div>
                  </div>

                  {/* Google Login Button */}
                  <button 
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full py-3 bg-white hover:bg-[#faf7f2] text-[#2c2c2c] border border-[#e6e0d8] text-xs tracking-widest uppercase font-semibold rounded transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer hover:shadow-sm"
                  >
                    <i className="fa-brands fa-google text-[#db4437] text-sm"></i>
                    <span>Sign in with Google / 使用 Google 帳戶登入</span>
                  </button>
                </div>

                {/* Register side */}
                <div className="p-8 sm:p-12 space-y-6 bg-[#faf7f2]/50">
                  <div>
                    <h3 className="text-xl font-semibold text-[#2c2c2c]">Join JOA JOA Club</h3>
                    <p className="text-xs text-[#666666] uppercase tracking-wider mt-1">Create Account / 註冊新會員</p>
                  </div>

                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#666] block">Full Name / 姓名 *</label>
                      <input 
                        name="name"
                        type="text" 
                        required 
                        placeholder="Your elegant name" 
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#666] block">Email Address / 電子郵件 *</label>
                      <input 
                        name="email"
                        type="email" 
                        required 
                        placeholder="yourname@domain.com" 
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#666] block">Create Password / 設定密碼 *</label>
                      <input 
                        type="password" 
                        required 
                        placeholder="At least 6 characters" 
                        className="w-full p-3 border border-[#e6e0d8] rounded text-sm bg-white outline-none"
                      />
                    </div>
                    <button 
                      type="submit" 
                      className="w-full py-3 bg-[#2c2c2c] hover:bg-black text-white text-xs tracking-widest uppercase font-semibold rounded transition-colors shadow-sm"
                    >
                      CREATE ACCOUNT / 註冊會員
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#e6e0d8] rounded p-8 max-w-[500px] mx-auto text-center space-y-6 shadow-sm">
                <div className="w-16 h-16 bg-[#0097b2]/10 text-[#0097b2] rounded-full flex items-center justify-center mx-auto text-2xl font-semibold uppercase">
                  {user.name[0]}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#2c2c2c]">Hello, {user.name}</h3>
                  <p className="text-xs text-[#666666] mt-1">歡迎回到 JOA JOA 專屬精品會員中心</p>
                </div>

                <div className="border-t border-b border-[#faf7f2] py-4 space-y-2 text-xs text-left">
                  <div className="flex justify-between">
                    <span className="text-[#666]">帳戶信箱:</span>
                    <span className="font-semibold text-[#2c2c2c]">{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666]">會員等級:</span>
                    <span className="font-semibold text-[#0097b2] uppercase flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Premium Member
                    </span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => handleSectionSwitch('shop')}
                    className="flex-grow py-2.5 border border-[#e6e0d8] hover:bg-[#faf7f2] text-xs font-semibold tracking-wider text-[#2c2c2c] rounded transition-colors"
                  >
                    前往購物
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold tracking-wider rounded transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    登出
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* 底部資訊區 */}
      <footer className="bg-white border-t border-[#e6e0d8] py-10 px-6 mt-16 text-center">
        <div className="max-w-[1200px] mx-auto space-y-6">
          <div className="logo text-2xl font-semibold tracking-[4px] text-[#0097b2] uppercase">
            JOA JOA
          </div>
          
          <div className="flex justify-center gap-6 text-[#666666] text-lg">
            <a href="#" className="hover:text-[#0097b2] transition-colors"><i className="fa-brands fa-instagram"></i></a>
            <a href="#" className="hover:text-[#0097b2] transition-colors"><i className="fa-brands fa-facebook"></i></a>
            <a href="#" className="hover:text-[#0097b2] transition-colors"><i className="fa-brands fa-pinterest"></i></a>
          </div>

          <p className="text-xs text-[#666666] tracking-wider leading-relaxed">
            &copy; 2026 JOA JOA Online Studio. All Rights Reserved. <br className="sm:hidden" />
            Designed with Premium Japanese Cream & Multi-wear Aesthetics.
          </p>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {modalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in" id="product-detail-modal">
          {/* Backdrop close */}
          <div className="absolute inset-0" onClick={() => setModalProduct(null)} />
          
          {/* Modal Box */}
          <div className="relative bg-[#faf7f2] w-full max-w-[800px] max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl border border-[#e6e0d8] flex flex-col md:flex-row gap-6 p-6 sm:p-8 animate-scale-up">
            {/* Sleek Close Button */}
            <button 
              onClick={() => setModalProduct(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#2c2c2c]/5 text-[#2c2c2c] transition-colors cursor-pointer"
              aria-label="Close modal"
              id="modal-close-btn"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image Gallery Side */}
            <div className="w-full md:w-1/2 flex flex-col gap-3">
              <div className="w-full h-[300px] sm:h-[380px] bg-white rounded border border-[#e6e0d8] overflow-hidden flex items-center justify-center">
                <img 
                  src={modalProduct.imgSrc} 
                  alt={modalProduct.zhName} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              </div>
              {/* Optional thumbnails row */}
              {modalProduct.thumbs && modalProduct.thumbs.length > 1 && (
                <div className="flex gap-2 justify-center overflow-x-auto pb-1">
                  {modalProduct.thumbs.map((thumb, idx) => (
                    <button 
                      key={idx}
                      onClick={() => {
                        setModalProduct(prev => prev ? { ...prev, imgSrc: thumb } : null);
                      }}
                      className={`w-12 h-14 bg-white border rounded overflow-hidden flex-shrink-0 cursor-pointer hover:border-[#0097b2] transition-colors ${
                        modalProduct.imgSrc === thumb ? 'border-[#0097b2] ring-1 ring-[#0097b2]/20' : 'border-[#e6e0d8]'
                      }`}
                    >
                      <img src={thumb} alt="thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Information Side */}
            <div className="w-full md:w-1/2 flex flex-col justify-between">
              <div className="space-y-4 pt-4 md:pt-2">
                {/* Category Tag */}
                <span className="inline-block px-2 py-0.5 bg-[#0097b2]/10 text-[#0097b2] text-[10px] font-semibold tracking-widest uppercase rounded">
                  {modalProduct.category}
                </span>
                
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-wide text-[#2c2c2c] leading-tight">
                    {modalProduct.zhName}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#666666] italic mt-1 font-light">
                    {modalProduct.enName}
                  </p>
                </div>

                <div className="text-2xl font-semibold text-[#0097b2] font-serif py-2 border-b border-[#e6e0d8]/60">
                  HK$ {modalProduct.price}
                </div>

                {/* Color Select */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] text-[#666666] uppercase tracking-wider font-semibold">
                    Color: <span className="text-[#2c2c2c] font-normal">{modalColor}</span>
                  </div>
                  <div className="flex gap-2.5">
                    {[
                      { name: '奶白色 / Cream', hex: '#faf7f2' },
                      { name: '深邃黑 / Charcoal', hex: '#2c2c2c' },
                      { name: '淺大地 / Khaki', hex: '#cbbeae' }
                    ].map(c => (
                      <button 
                        key={c.name}
                        onClick={() => setModalColor(c.name)} 
                        className={`w-5.5 h-5.5 rounded-full border border-gray-300 relative flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
                          modalColor === c.name ? 'ring-2 ring-[#0097b2] ring-offset-2' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Size Select */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] text-[#666666] uppercase tracking-wider font-semibold">
                    Size: <span className="text-[#2c2c2c] font-normal">{modalSize}</span>
                  </div>
                  <div className="flex gap-2">
                    {['S', 'M', 'L'].map(s => (
                      <button 
                        key={s}
                        onClick={() => setModalSize(s)}
                        className={`w-9 h-9 border rounded-md text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                          modalSize === s 
                            ? 'bg-[#2c2c2c] border-[#2c2c2c] text-white' 
                            : 'bg-white border-[#e6e0d8] text-[#2c2c2c] hover:bg-[#faf7f2]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] text-[#666666] uppercase tracking-wider font-semibold">Quantity / 數量:</div>
                  <div className="flex items-center w-28 border border-[#e6e0d8] rounded bg-white">
                    <button 
                      type="button"
                      onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-[#666666] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="flex-1 text-center text-xs text-[#2c2c2c] font-semibold">{modalQty}</span>
                    <button 
                      type="button"
                      onClick={() => setModalQty(modalQty + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-[#666666] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Add to Cart Button */}
              <div className="pt-6 mt-6 border-t border-[#e6e0d8]/60">
                <button 
                  onClick={() => {
                    handleAddToCart(modalProduct, modalQty, modalSize, modalColor);
                    setModalProduct(null);
                  }}
                  className="w-full py-3 bg-[#0097b2] hover:bg-[#007d94] text-white text-xs tracking-widest uppercase font-semibold transition-all rounded-md shadow-sm flex items-center justify-center gap-2 cursor-pointer hover:shadow"
                  id="modal-add-to-cart-btn"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>加入購物車 Add to Cart</span>
                </button>
              </div>

              {/* Easy Returns Guide */}
              <div className="mt-5 bg-white border border-[#0097b2]/30 rounded-lg p-4 space-y-3 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2c2c2c] border-b border-[#0097b2]/10 pb-2">
                  <Package className="w-4 h-4 text-[#0097b2]" />
                  <span>輕鬆退貨小指南（收貨後 48 小時內可申請退貨）</span>
                </div>
                <div className="space-y-2.5 text-xs text-[#555555] leading-relaxed">
                  <div className="flex items-start gap-2">
                    <span className="text-[#e27c7c] text-[13px] leading-none mt-0.5">❌</span>
                    <p>
                      <span className="font-semibold text-[#2c2c2c]">商品瑕疵</span> ➜ 免運費退換 + 全額退款，由我們全額負責。
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-[#0097b2] text-[13px] leading-none mt-0.5">📐</span>
                    <p>
                      <span className="font-semibold text-[#2c2c2c]">尺寸不合/換風格</span> ➜ 僅需支付 <strong className="text-[#0097b2]">$30</strong> 退貨處理費 即可辦理。
                    </p>
                  </div>
                </div>
                <div className="text-[11px] text-[#666666] italic flex items-center gap-1.5 pt-2 border-t border-[#0097b2]/10">
                  <Lightbulb className="w-3.5 h-3.5 text-[#0097b2] flex-shrink-0 animate-pulse" />
                  <span>（貼心提醒：下單前歡迎私訊小幫手詢問尺寸喔！）</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
