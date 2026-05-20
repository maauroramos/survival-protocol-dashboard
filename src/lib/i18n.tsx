import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "EN" | "ES" | "HI" | "ZH";

const STORAGE_KEY = "survives:lang";

type Dict = Record<string, string>;

const en: Dict = {
  // Nav
  "nav.home": "Home",
  "nav.tournamentLive": "Tournament Live",
  "nav.overview": "Overview",
  "nav.bracket": "Bracket",
  "nav.tokens": "Tokens",
  "nav.portfolio": "Portfolio",
  "nav.howItWorks": "How It Works",

  // TopBar
  "topbar.search": "Search nation or token...",
  "topbar.portfolio": "Portfolio",
  "topbar.connect": "Connect Wallet",

  // Countdown
  "countdown.days": "DAYS",
  "countdown.hrs": "HRS",
  "countdown.min": "MIN",
  "countdown.sec": "SEC",

  // Tournament overview
  "tournament.title.main": "TOURNAMENT",
  "tournament.title.accent": "CONTROL",
  "tournament.subtitle": "12 GROUPS · 48 SURVIVAL TOKENS · LIVE MARKETS",
  "tournament.group.main": "GROUP",
  "tournament.group.accent": "STAGE",
  "tournament.legend.survivor": "Survivor",
  "tournament.legend.active": "Active",
  "tournament.legend.frozen": "Frozen",
  "tournament.legend.fallen": "Fallen",
  "stats.totalMarketCap": "TOTAL MARKET CAP",
  "stats.survivorsAlive": "SURVIVORS ALIVE",
  "stats.fallen": "FALLEN",
  "stats.nextKickoff": "NEXT KICKOFF",

  // Portfolio
  "portfolio.kicker": "PORTFOLIO",
  "portfolio.title.bag": "YOUR",
  "portfolio.title.bagAccent": "SURVIVAL BAG",
  "portfolio.connect.kicker": "PORTFOLIO",
  "portfolio.connect.title": "CONNECT YOUR",
  "portfolio.connect.titleAccent": "WALLET",
  "portfolio.connect.desc": "Hook your wallet to track holdings, P&L, watchlist, and live alerts on your survival tokens.",
  "portfolio.connect.hint.prefix": "Use the",
  "portfolio.connect.hint.suffix": "button in the top bar.",
  "portfolio.stat.netWorth": "Net Worth",
  "portfolio.stat.pnl": "Total P&L",
  "portfolio.stat.positions": "Positions",
  "portfolio.stat.watchlist": "Watchlist",
  "portfolio.stat.alive": "alive",
  "portfolio.stat.tracked": "tracked",
  "portfolio.allocation": "Allocation",
  "portfolio.tab.holdings": "Holdings",
  "portfolio.tab.watchlist": "Watchlist",
  "portfolio.tab.activity": "Activity",
  "portfolio.col.nation": "Nation",
  "portfolio.col.amount": "Amount",
  "portfolio.col.avgEntry": "Avg Entry",
  "portfolio.col.price": "Price",
  "portfolio.col.valuePnl": "Value · P&L",
  "portfolio.col.actions": "Actions",
  "portfolio.empty.bag.prefix": "Empty bag. Head to",
  "portfolio.empty.bag.linkText": "tokens",
  "portfolio.empty.bag.suffix": "and buy in.",
  "portfolio.empty.watchlist": "No nations tracked. Tap a chip above to add to watchlist.",
  "portfolio.empty.activity": "No activity yet.",
  "portfolio.action.buy": "Buy",
  "portfolio.action.sellAll": "Sell all",
  "portfolio.action.copy": "Copy",
  "portfolio.action.disconnect": "Disconnect",
  "portfolio.action.alert": "Set price alert",
  "portfolio.action.remove": "Remove",
  "portfolio.activity.recent": "Recent activity",
  "portfolio.activity.buy": "buy",
  "portfolio.activity.sell": "sell",
  "portfolio.activity.watch": "watch",
  "portfolio.activity.alert": "alert",
};

const es: Dict = {
  "nav.home": "Inicio",
  "nav.tournamentLive": "Torneo en Vivo",
  "nav.overview": "Resumen",
  "nav.bracket": "Llave",
  "nav.tokens": "Tokens",
  "nav.portfolio": "Portafolio",
  "nav.howItWorks": "Cómo Funciona",

  "topbar.search": "Buscar nación o token...",
  "topbar.portfolio": "Portafolio",
  "topbar.connect": "Conectar Wallet",

  "countdown.days": "DÍAS",
  "countdown.hrs": "HRS",
  "countdown.min": "MIN",
  "countdown.sec": "SEG",

  "tournament.title.main": "TORNEO",
  "tournament.title.accent": "CONTROL",
  "tournament.subtitle": "12 GRUPOS · 48 TOKENS DE SUPERVIVENCIA · MERCADOS EN VIVO",
  "tournament.group.main": "FASE DE",
  "tournament.group.accent": "GRUPOS",
  "tournament.legend.survivor": "Superviviente",
  "tournament.legend.active": "Activo",
  "tournament.legend.frozen": "Congelado",
  "tournament.legend.fallen": "Caído",
  "stats.totalMarketCap": "CAPITALIZACIÓN TOTAL",
  "stats.survivorsAlive": "SUPERVIVIENTES VIVOS",
  "stats.fallen": "CAÍDOS",
  "stats.nextKickoff": "PRÓXIMO PARTIDO",

  "portfolio.kicker": "PORTAFOLIO",
  "portfolio.title.bag": "TU",
  "portfolio.title.bagAccent": "BOLSA DE SUPERVIVENCIA",
  "portfolio.connect.kicker": "PORTAFOLIO",
  "portfolio.connect.title": "CONECTÁ TU",
  "portfolio.connect.titleAccent": "WALLET",
  "portfolio.connect.desc": "Conectá tu wallet para seguir tus posiciones, P&L, watchlist y alertas en vivo de tus tokens de supervivencia.",
  "portfolio.connect.hint.prefix": "Usá el botón",
  "portfolio.connect.hint.suffix": "en la barra superior.",
  "portfolio.stat.netWorth": "Patrimonio",
  "portfolio.stat.pnl": "P&L Total",
  "portfolio.stat.positions": "Posiciones",
  "portfolio.stat.watchlist": "Watchlist",
  "portfolio.stat.alive": "vivas",
  "portfolio.stat.tracked": "seguidas",
  "portfolio.allocation": "Distribución",
  "portfolio.tab.holdings": "Tenencias",
  "portfolio.tab.watchlist": "Watchlist",
  "portfolio.tab.activity": "Actividad",
  "portfolio.col.nation": "Nación",
  "portfolio.col.amount": "Cantidad",
  "portfolio.col.avgEntry": "Entrada Prom.",
  "portfolio.col.price": "Precio",
  "portfolio.col.valuePnl": "Valor · P&L",
  "portfolio.col.actions": "Acciones",
  "portfolio.empty.bag.prefix": "Bolsa vacía. Andá a",
  "portfolio.empty.bag.linkText": "tokens",
  "portfolio.empty.bag.suffix": "y comprá.",
  "portfolio.empty.watchlist": "Ninguna nación seguida. Tocá un chip arriba para agregar a la watchlist.",
  "portfolio.empty.activity": "Sin actividad aún.",
  "portfolio.action.buy": "Comprar",
  "portfolio.action.sellAll": "Vender todo",
  "portfolio.action.copy": "Copiar",
  "portfolio.action.disconnect": "Desconectar",
  "portfolio.action.alert": "Alerta de precio",
  "portfolio.action.remove": "Quitar",
  "portfolio.activity.recent": "Actividad reciente",
  "portfolio.activity.buy": "compra",
  "portfolio.activity.sell": "venta",
  "portfolio.activity.watch": "watch",
  "portfolio.activity.alert": "alerta",
};

const hi: Dict = {
  "nav.home": "होम",
  "nav.tournamentLive": "टूर्नामेंट लाइव",
  "nav.overview": "अवलोकन",
  "nav.bracket": "ब्रैकेट",
  "nav.tokens": "टोकन",
  "nav.portfolio": "पोर्टफोलियो",
  "nav.howItWorks": "यह कैसे काम करता है",

  "topbar.search": "देश या टोकन खोजें...",
  "topbar.portfolio": "पोर्टफोलियो",
  "topbar.connect": "वॉलेट कनेक्ट करें",

  "countdown.days": "दिन",
  "countdown.hrs": "घंटे",
  "countdown.min": "मिनट",
  "countdown.sec": "सेकंड",

  "tournament.title.main": "टूर्नामेंट",
  "tournament.title.accent": "कंट्रोल",
  "tournament.subtitle": "12 ग्रुप · 48 सर्वाइवल टोकन · लाइव मार्केट्स",
  "tournament.group.main": "ग्रुप",
  "tournament.group.accent": "स्टेज",
  "tournament.legend.survivor": "सर्वाइवर",
  "tournament.legend.active": "सक्रिय",
  "tournament.legend.frozen": "फ्रोजन",
  "tournament.legend.fallen": "गिरा हुआ",
  "stats.totalMarketCap": "कुल मार्केट कैप",
  "stats.survivorsAlive": "जीवित सर्वाइवर",
  "stats.fallen": "गिरे हुए",
  "stats.nextKickoff": "अगला किकऑफ",

  "portfolio.kicker": "पोर्टफोलियो",
  "portfolio.title.bag": "आपका",
  "portfolio.title.bagAccent": "सर्वाइवल बैग",
  "portfolio.connect.kicker": "पोर्टफोलियो",
  "portfolio.connect.title": "अपना कनेक्ट करें",
  "portfolio.connect.titleAccent": "वॉलेट",
  "portfolio.connect.desc": "अपने सर्वाइवल टोकन की होल्डिंग्स, P&L, वॉचलिस्ट और लाइव अलर्ट ट्रैक करने के लिए वॉलेट कनेक्ट करें।",
  "portfolio.connect.hint.prefix": "टॉप बार में",
  "portfolio.connect.hint.suffix": "बटन का उपयोग करें।",
  "portfolio.stat.netWorth": "नेट वर्थ",
  "portfolio.stat.pnl": "कुल P&L",
  "portfolio.stat.positions": "पोजीशन",
  "portfolio.stat.watchlist": "वॉचलिस्ट",
  "portfolio.stat.alive": "जीवित",
  "portfolio.stat.tracked": "ट्रैक किए",
  "portfolio.allocation": "वितरण",
  "portfolio.tab.holdings": "होल्डिंग्स",
  "portfolio.tab.watchlist": "वॉचलिस्ट",
  "portfolio.tab.activity": "गतिविधि",
  "portfolio.col.nation": "देश",
  "portfolio.col.amount": "मात्रा",
  "portfolio.col.avgEntry": "औसत प्रवेश",
  "portfolio.col.price": "मूल्य",
  "portfolio.col.valuePnl": "मूल्य · P&L",
  "portfolio.col.actions": "क्रियाएं",
  "portfolio.empty.bag.prefix": "खाली बैग।",
  "portfolio.empty.bag.linkText": "टोकन",
  "portfolio.empty.bag.suffix": "पर जाएं और खरीदें।",
  "portfolio.empty.watchlist": "कोई देश ट्रैक नहीं किया गया। ऊपर एक चिप टैप करें।",
  "portfolio.empty.activity": "अभी तक कोई गतिविधि नहीं।",
  "portfolio.action.buy": "खरीदें",
  "portfolio.action.sellAll": "सब बेचें",
  "portfolio.action.copy": "कॉपी",
  "portfolio.action.disconnect": "डिस्कनेक्ट",
  "portfolio.action.alert": "मूल्य अलर्ट सेट करें",
  "portfolio.action.remove": "हटाएं",
  "portfolio.activity.recent": "हाल की गतिविधि",
  "portfolio.activity.buy": "खरीद",
  "portfolio.activity.sell": "बिक्री",
  "portfolio.activity.watch": "वॉच",
  "portfolio.activity.alert": "अलर्ट",
};

const zh: Dict = {
  "nav.home": "首页",
  "nav.tournamentLive": "锦标赛直播",
  "nav.overview": "概览",
  "nav.bracket": "对阵图",
  "nav.tokens": "代币",
  "nav.portfolio": "投资组合",
  "nav.howItWorks": "运作方式",

  "topbar.search": "搜索国家或代币...",
  "topbar.portfolio": "投资组合",
  "topbar.connect": "连接钱包",

  "countdown.days": "天",
  "countdown.hrs": "时",
  "countdown.min": "分",
  "countdown.sec": "秒",

  "tournament.title.main": "锦标赛",
  "tournament.title.accent": "控制台",
  "tournament.subtitle": "12 个小组 · 48 个生存代币 · 实时市场",
  "tournament.group.main": "小组",
  "tournament.group.accent": "赛段",
  "tournament.legend.survivor": "幸存者",
  "tournament.legend.active": "活跃",
  "tournament.legend.frozen": "冻结",
  "tournament.legend.fallen": "淘汰",
  "stats.totalMarketCap": "总市值",
  "stats.survivorsAlive": "存活幸存者",
  "stats.fallen": "已淘汰",
  "stats.nextKickoff": "下一场开球",

  "portfolio.kicker": "投资组合",
  "portfolio.title.bag": "你的",
  "portfolio.title.bagAccent": "生存背包",
  "portfolio.connect.kicker": "投资组合",
  "portfolio.connect.title": "连接你的",
  "portfolio.connect.titleAccent": "钱包",
  "portfolio.connect.desc": "连接你的钱包以跟踪持仓、盈亏、观察列表以及生存代币的实时提醒。",
  "portfolio.connect.hint.prefix": "使用顶部栏中的",
  "portfolio.connect.hint.suffix": "按钮。",
  "portfolio.stat.netWorth": "净值",
  "portfolio.stat.pnl": "总盈亏",
  "portfolio.stat.positions": "持仓",
  "portfolio.stat.watchlist": "观察列表",
  "portfolio.stat.alive": "存活",
  "portfolio.stat.tracked": "已跟踪",
  "portfolio.allocation": "配置",
  "portfolio.tab.holdings": "持仓",
  "portfolio.tab.watchlist": "观察列表",
  "portfolio.tab.activity": "活动",
  "portfolio.col.nation": "国家",
  "portfolio.col.amount": "数量",
  "portfolio.col.avgEntry": "平均买入",
  "portfolio.col.price": "价格",
  "portfolio.col.valuePnl": "价值 · 盈亏",
  "portfolio.col.actions": "操作",
  "portfolio.empty.bag.prefix": "背包为空。前往",
  "portfolio.empty.bag.linkText": "代币",
  "portfolio.empty.bag.suffix": "并买入。",
  "portfolio.empty.watchlist": "未跟踪任何国家。点击上方标签添加到观察列表。",
  "portfolio.empty.activity": "暂无活动。",
  "portfolio.action.buy": "买入",
  "portfolio.action.sellAll": "全部卖出",
  "portfolio.action.copy": "复制",
  "portfolio.action.disconnect": "断开",
  "portfolio.action.alert": "设置价格提醒",
  "portfolio.action.remove": "移除",
  "portfolio.activity.recent": "最近活动",
  "portfolio.activity.buy": "买入",
  "portfolio.activity.sell": "卖出",
  "portfolio.activity.watch": "关注",
  "portfolio.activity.alert": "提醒",
};

const DICTS: Record<Lang, Dict> = { EN: en, ES: es, HI: hi, ZH: zh };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, fallback?: string) => string;
};

const LangCtx = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("EN");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (stored && DICTS[stored]) setLangState(stored);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue && DICTS[e.newValue as Lang]) {
        setLangState(e.newValue as Lang);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
    if (typeof document !== "undefined") {
      document.documentElement.lang = l.toLowerCase();
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return DICTS[lang]?.[key] ?? DICTS.EN[key] ?? fallback ?? key;
    },
    [lang],
  );

  const value = useMemo<Ctx>(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useT() {
  const ctx = useContext(LangCtx);
  if (!ctx) {
    // Fallback when provider missing — never throw, just use EN.
    return {
      lang: "EN" as Lang,
      setLang: () => {},
      t: (key: string, fallback?: string) => DICTS.EN[key] ?? fallback ?? key,
    };
  }
  return ctx;
}