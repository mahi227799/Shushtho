/* Line icons (Lucide, ISC licence) used instead of emoji everywhere in the app. */
import {
  Activity, AlarmClock, Ambulance, ArrowRight, Baby, Bell, BellRing, Bike, Box, Brain, Bug, CalendarCheck, Camera, Check, CircleHelp, Clock,
  CloudSun, Droplet, FileText, FlaskConical, FolderHeart, Frown, GlassWater, Hand, HandHeart, HeartHandshake, HeartPulse, Hospital, House, Image, Landmark, LayoutGrid,
  Map, MapPin, Mic, Monitor, Moon, Phone, PhoneCall, Pill, Plane, Plus, QrCode, Radar, Search, ShieldAlert, ShieldCheck, Siren, Snowflake, Sparkles,
  Stethoscope, Sun, Flame, Bandage, Bone, Waves, PersonStanding, Wind, ThermometerSun, ChevronRight, BriefcaseMedical, Ban, Syringe, TriangleAlert, User, UserRound, Users, Utensils, Video, Volume2, Wallet, Worm, X, Zap, Star, Trash2, Upload, ShoppingCart, Building2, Apple, ClipboardList, Lock, Scale, EllipsisVertical, Settings, LogIn, LogOut, Mail, Eye, EyeOff, Flag, Download, KeyRound, Smartphone, Info, Pencil, BedDouble, Globe, Venus, Bean, Copy, Share2, Send, Link2, UserPlus, TrendingUp, TrendingDown, ScanText, Unlink, Minus, BadgeCheck, CalendarHeart, ChevronLeft, Droplets, HandCoins, Gift, Receipt, Repeat, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  activity: Activity, droplet: Droplet, alarm: AlarmClock, ambulance: Ambulance, arrow: ArrowRight, baby: Baby, bell: Bell, bellring: BellRing, bike: Bike, box: Box,
  brain: Brain, bug: Bug, calendar: CalendarCheck, camera: Camera, check: Check, help: CircleHelp, clock: Clock, cloudsun: CloudSun, file: FileText,
  flask: FlaskConical, folder: FolderHeart, frown: Frown, water: GlassWater, hand: Hand, handheart: HandHeart, care: HeartHandshake, heart: HeartPulse,
  hospital: Hospital, home: House, image: Image, landmark: Landmark, grid: LayoutGrid, map: Map, pin: MapPin, mic: Mic, monitor: Monitor, moon: Moon,
  phone: Phone, phonecall: PhoneCall, pill: Pill, plane: Plane, plus: Plus, qr: QrCode, radar: Radar, search: Search, shield: ShieldAlert,
  shieldok: ShieldCheck, siren: Siren, snow: Snowflake, sparkles: Sparkles, steth: Stethoscope, sun: Sun, syringe: Syringe, warn: TriangleAlert,
  flame: Flame, bandage: Bandage, bone: Bone, waves: Waves, person: PersonStanding, wind: Wind, heat: ThermometerSun, chevron: ChevronRight, firstaid: BriefcaseMedical, ban: Ban,
  user: User, userround: UserRound, users: Users, food: Utensils, video: Video, volume: Volume2, wallet: Wallet, worm: Worm, x: X, zap: Zap,
  star: Star, trash: Trash2, upload: Upload, cart: ShoppingCart, building: Building2, apple: Apple, list: ClipboardList, lock: Lock, scale: Scale,
  more: EllipsisVertical, settings: Settings, login: LogIn, logout: LogOut, mail: Mail, eye: Eye, eyeoff: EyeOff, flag: Flag, download: Download,
  key: KeyRound, smartphone: Smartphone, info: Info, pencil: Pencil, bed: BedDouble, globe: Globe, venus: Venus,
  bean: Bean, copy: Copy, share: Share2, send: Send, link: Link2, userplus: UserPlus, up: TrendingUp, down: TrendingDown, scantext: ScanText, unlink: Unlink, minus: Minus, badge: BadgeCheck, calheart: CalendarHeart, chevl: ChevronLeft, droplets: Droplets, handcoins: HandCoins, gift: Gift, receipt: Receipt, repeat: Repeat,
};

export function I({ n, size = 18, stroke = 1.9, className, style }: { n: string; size?: number; stroke?: number; className?: string; style?: React.CSSProperties }) {
  const C = ICONS[n] ?? Activity;
  return <C size={size} strokeWidth={stroke} className={"lic " + (className ?? "")} style={style} aria-hidden />;
}

/** Morning / noon / night icon for a "HH:MM" time. */
export function SlotIcon({ time, size = 18 }: { time: string; size?: number }) {
  const h = Number(time.split(":")[0]);
  const n = h < 11 ? "sun" : h < 17 ? "cloudsun" : "moon";
  const color = h < 11 ? "var(--a)" : h < 17 ? "var(--star)" : "var(--p)";
  return <I n={n} size={size} style={{ color }} />;
}
