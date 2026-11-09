import React, { forwardRef } from 'react';

export interface LucideProps extends React.HTMLAttributes<HTMLElement> {
    size?: number | string;
    color?: string;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
    fill?: string;
    stroke?: string;
}

export type LucideIcon = React.ForwardRefExoticComponent<LucideProps & React.RefAttributes<HTMLElement>>;

export function createFAIcon(defaultFaClass: string, name: string): LucideIcon {
    const Component = forwardRef<HTMLElement, LucideProps>(({
        size,
        color,
        className = '',
        style,
        fill,
        stroke,
        strokeWidth,
        ...rest
    }, ref) => {
        let faClass = defaultFaClass;

        // Smart fill handling for Star and Heart
        if (name === 'Star' || name === 'Heart') {
            const isFilled = (fill && fill !== 'none') || className.includes('fill-');
            if (isFilled) {
                faClass = name === 'Star' ? 'fa-solid fa-star' : 'fa-solid fa-heart';
            } else {
                faClass = name === 'Star' ? 'fa-regular fa-star' : 'fa-regular fa-heart';
            }
        }

        const customStyle: React.CSSProperties = { ...style };
        if (size) {
            const s = typeof size === 'number' ? `${size}px` : size;
            customStyle.fontSize = s;
            customStyle.width = s;
            customStyle.height = s;
        }
        if (color) {
            customStyle.color = color;
        }

        return (
            <i
                ref={ref}
                aria-hidden="true"
                data-icon-name={name}
                className={`${faClass} ${className}`.trim()}
                style={customStyle}
                {...rest}
            />
        );
    });

    Component.displayName = name;
    return Component;
}

// Comprehensive Font Awesome 7 mapping for all Lucide icons
export const Activity = createFAIcon('fa-solid fa-chart-line', 'Activity');
export const AlertCircle = createFAIcon('fa-solid fa-circle-exclamation', 'AlertCircle');
export const AlertTriangle = createFAIcon('fa-solid fa-triangle-exclamation', 'AlertTriangle');
export const ArrowLeft = createFAIcon('fa-solid fa-arrow-left', 'ArrowLeft');
export const ArrowRight = createFAIcon('fa-solid fa-arrow-right', 'ArrowRight');
export const ArrowUpRight = createFAIcon('fa-solid fa-arrow-up-right-from-square', 'ArrowUpRight');
export const BarChart = createFAIcon('fa-solid fa-chart-simple', 'BarChart');
export const BarChart2 = createFAIcon('fa-solid fa-chart-simple', 'BarChart2');
export const BarChart3 = createFAIcon('fa-solid fa-chart-simple', 'BarChart3');
export const Bath = createFAIcon('fa-solid fa-bath', 'Bath');
export const Bed = createFAIcon('fa-solid fa-bed', 'Bed');
export const BedDouble = createFAIcon('fa-solid fa-bed', 'BedDouble');
export const BedSingle = createFAIcon('fa-solid fa-bed', 'BedSingle');
export const Bell = createFAIcon('fa-solid fa-bell', 'Bell');
export const Book = createFAIcon('fa-solid fa-book', 'Book');
export const BookOpen = createFAIcon('fa-solid fa-book-open', 'BookOpen');
export const Bookmark = createFAIcon('fa-solid fa-bookmark', 'Bookmark');
export const Briefcase = createFAIcon('fa-solid fa-briefcase', 'Briefcase');
export const Building = createFAIcon('fa-solid fa-building', 'Building');
export const Building2 = createFAIcon('fa-solid fa-building', 'Building2');
export const Bus = createFAIcon('fa-solid fa-bus', 'Bus');
export const Calendar = createFAIcon('fa-solid fa-calendar', 'Calendar');
export const Camera = createFAIcon('fa-solid fa-camera', 'Camera');
export const Car = createFAIcon('fa-solid fa-car', 'Car');
export const Check = createFAIcon('fa-solid fa-check', 'Check');
export const CheckCheck = createFAIcon('fa-solid fa-check-double', 'CheckCheck');
export const CheckCircle = createFAIcon('fa-solid fa-circle-check', 'CheckCircle');
export const CheckCircle2 = createFAIcon('fa-solid fa-circle-check', 'CheckCircle2');
export const ChevronDown = createFAIcon('fa-solid fa-chevron-down', 'ChevronDown');
export const ChevronLeft = createFAIcon('fa-solid fa-chevron-left', 'ChevronLeft');
export const ChevronRight = createFAIcon('fa-solid fa-chevron-right', 'ChevronRight');
export const ChevronUp = createFAIcon('fa-solid fa-chevron-up', 'ChevronUp');
export const Clock = createFAIcon('fa-solid fa-clock', 'Clock');
export const Coffee = createFAIcon('fa-solid fa-mug-hot', 'Coffee');
export const Coins = createFAIcon('fa-solid fa-coins', 'Coins');
export const Compass = createFAIcon('fa-solid fa-compass', 'Compass');
export const CookingPot = createFAIcon('fa-solid fa-kitchen-set', 'CookingPot');
export const Copy = createFAIcon('fa-solid fa-copy', 'Copy');
export const CreditCard = createFAIcon('fa-solid fa-credit-card', 'CreditCard');
export const Database = createFAIcon('fa-solid fa-database', 'Database');
export const DollarSign = createFAIcon('fa-solid fa-dollar-sign', 'DollarSign');
export const Download = createFAIcon('fa-solid fa-download', 'Download');
export const Edit = createFAIcon('fa-solid fa-pen-to-square', 'Edit');
export const Edit2 = createFAIcon('fa-solid fa-pen-to-square', 'Edit2');
export const Edit3 = createFAIcon('fa-solid fa-pen-to-square', 'Edit3');
export const ExternalLink = createFAIcon('fa-solid fa-arrow-up-right-from-square', 'ExternalLink');
export const Eye = createFAIcon('fa-solid fa-eye', 'Eye');
export const EyeOff = createFAIcon('fa-solid fa-eye-slash', 'EyeOff');
export const Facebook = createFAIcon('fa-brands fa-facebook', 'Facebook');
export const File = createFAIcon('fa-solid fa-file', 'File');
export const FileQuestion = createFAIcon('fa-solid fa-circle-question', 'FileQuestion');
export const FileText = createFAIcon('fa-solid fa-file-lines', 'FileText');
export const FileWarning = createFAIcon('fa-solid fa-file-circle-exclamation', 'FileWarning');
export const Filter = createFAIcon('fa-solid fa-filter', 'Filter');
export const Flame = createFAIcon('fa-solid fa-fire', 'Flame');
export const Gift = createFAIcon('fa-solid fa-gift', 'Gift');
export const Github = createFAIcon('fa-brands fa-github', 'Github');
export const Globe = createFAIcon('fa-solid fa-globe', 'Globe');
export const Globe2 = createFAIcon('fa-solid fa-globe', 'Globe2');
export const GraduationCap = createFAIcon('fa-solid fa-graduation-cap', 'GraduationCap');
export const HardHat = createFAIcon('fa-solid fa-helmet-safety', 'HardHat');
export const Heart = createFAIcon('fa-solid fa-heart', 'Heart');
export const HeartHandshake = createFAIcon('fa-solid fa-handshake-angle', 'HeartHandshake');
export const HeartPulse = createFAIcon('fa-solid fa-heart-pulse', 'HeartPulse');
export const HelpCircle = createFAIcon('fa-solid fa-circle-question', 'HelpCircle');
export const Home = createFAIcon('fa-solid fa-house', 'Home');
export const Image = createFAIcon('fa-solid fa-image', 'Image');
export const ImageIcon = createFAIcon('fa-solid fa-image', 'ImageIcon');
export const IndianRupee = createFAIcon('fa-solid fa-indian-rupee-sign', 'IndianRupee');
export const Info = createFAIcon('fa-solid fa-circle-info', 'Info');
export const Instagram = createFAIcon('fa-brands fa-instagram', 'Instagram');
export const Key = createFAIcon('fa-solid fa-key', 'Key');
export const KeyRound = createFAIcon('fa-solid fa-key', 'KeyRound');
export const Landmark = createFAIcon('fa-solid fa-landmark', 'Landmark');
export const Laptop = createFAIcon('fa-solid fa-laptop', 'Laptop');
export const Layers = createFAIcon('fa-solid fa-layer-group', 'Layers');
export const LayoutDashboard = createFAIcon('fa-solid fa-table-columns', 'LayoutDashboard');
export const Lightbulb = createFAIcon('fa-solid fa-lightbulb', 'Lightbulb');
export const Linkedin = createFAIcon('fa-brands fa-linkedin', 'Linkedin');
export const List = createFAIcon('fa-solid fa-list', 'List');
export const Loader = createFAIcon('fa-solid fa-circle-notch fa-spin', 'Loader');
export const Loader2 = createFAIcon('fa-solid fa-circle-notch fa-spin', 'Loader2');
export const LocateFixed = createFAIcon('fa-solid fa-crosshairs', 'LocateFixed');
export const Lock = createFAIcon('fa-solid fa-lock', 'Lock');
export const LogIn = createFAIcon('fa-solid fa-right-to-bracket', 'LogIn');
export const LogOut = createFAIcon('fa-solid fa-right-from-bracket', 'LogOut');
export const Mail = createFAIcon('fa-solid fa-envelope', 'Mail');
export const MailCheck = createFAIcon('fa-solid fa-envelope-circle-check', 'MailCheck');
export const Map = createFAIcon('fa-solid fa-map', 'Map');
export const MapPin = createFAIcon('fa-solid fa-location-dot', 'MapPin');
export const MapPinned = createFAIcon('fa-solid fa-map-pin', 'MapPinned');
export const Maximize2 = createFAIcon('fa-solid fa-expand', 'Maximize2');
export const Megaphone = createFAIcon('fa-solid fa-bullhorn', 'Megaphone');
export const Menu = createFAIcon('fa-solid fa-bars', 'Menu');
export const MessageCircle = createFAIcon('fa-brands fa-whatsapp', 'MessageCircle');
export const MessageSquare = createFAIcon('fa-solid fa-comment', 'MessageSquare');
export const MessageSquarePlus = createFAIcon('fa-solid fa-comment-medical', 'MessageSquarePlus');
export const MessageSquareQuote = createFAIcon('fa-solid fa-quote-left', 'MessageSquareQuote');
export const Minimize2 = createFAIcon('fa-solid fa-compress', 'Minimize2');
export const Minus = createFAIcon('fa-solid fa-minus', 'Minus');
export const Moon = createFAIcon('fa-solid fa-moon', 'Moon');
export const MoreHorizontal = createFAIcon('fa-solid fa-ellipsis', 'MoreHorizontal');
export const MoreVertical = createFAIcon('fa-solid fa-ellipsis-vertical', 'MoreVertical');
export const Navigation = createFAIcon('fa-solid fa-location-arrow', 'Navigation');
export const Package = createFAIcon('fa-solid fa-box', 'Package');
export const PartyPopper = createFAIcon('fa-solid fa-champagne-glasses', 'PartyPopper');
export const PenTool = createFAIcon('fa-solid fa-pen-nib', 'PenTool');
export const Phone = createFAIcon('fa-solid fa-phone', 'Phone');
export const PhoneCall = createFAIcon('fa-solid fa-phone-volume', 'PhoneCall');
export const Play = createFAIcon('fa-solid fa-play', 'Play');
export const Plus = createFAIcon('fa-solid fa-plus', 'Plus');
export const PlusCircle = createFAIcon('fa-solid fa-circle-plus', 'PlusCircle');
export const RefreshCcw = createFAIcon('fa-solid fa-rotate-left', 'RefreshCcw');
export const RefreshCw = createFAIcon('fa-solid fa-rotate', 'RefreshCw');
export const RotateCcw = createFAIcon('fa-solid fa-rotate-left', 'RotateCcw');
export const RotateCw = createFAIcon('fa-solid fa-rotate-right', 'RotateCw');
export const Ruler = createFAIcon('fa-solid fa-ruler-combined', 'Ruler');
export const Search = createFAIcon('fa-solid fa-magnifying-glass', 'Search');
export const SearchCheck = createFAIcon('fa-solid fa-magnifying-glass', 'SearchCheck');
export const Send = createFAIcon('fa-solid fa-paper-plane', 'Send');
export const Settings = createFAIcon('fa-solid fa-gear', 'Settings');
export const Share = createFAIcon('fa-solid fa-share', 'Share');
export const Share2 = createFAIcon('fa-solid fa-share-nodes', 'Share2');
export const Shield = createFAIcon('fa-solid fa-shield-halved', 'Shield');
export const ShieldAlert = createFAIcon('fa-solid fa-shield-halved', 'ShieldAlert');
export const ShieldCheck = createFAIcon('fa-solid fa-shield-check', 'ShieldCheck');
export const ShoppingBag = createFAIcon('fa-solid fa-bag-shopping', 'ShoppingBag');
export const ShoppingCart = createFAIcon('fa-solid fa-cart-shopping', 'ShoppingCart');
export const ShowerHead = createFAIcon('fa-solid fa-shower', 'ShowerHead');
export const Sliders = createFAIcon('fa-solid fa-sliders', 'Sliders');
export const SlidersHorizontal = createFAIcon('fa-solid fa-sliders', 'SlidersHorizontal');
export const Sparkles = createFAIcon('fa-solid fa-wand-magic-sparkles', 'Sparkles');
export const Star = createFAIcon('fa-solid fa-star', 'Star');
export const Store = createFAIcon('fa-solid fa-store', 'Store');
export const Sun = createFAIcon('fa-solid fa-sun', 'Sun');
export const Tag = createFAIcon('fa-solid fa-tag', 'Tag');
export const Target = createFAIcon('fa-solid fa-bullseye', 'Target');
export const Terminal = createFAIcon('fa-solid fa-terminal', 'Terminal');
export const Trash = createFAIcon('fa-solid fa-trash-can', 'Trash');
export const Trash2 = createFAIcon('fa-solid fa-trash-can', 'Trash2');
export const TrendingUp = createFAIcon('fa-solid fa-arrow-trend-up', 'TrendingUp');
export const Trophy = createFAIcon('fa-solid fa-trophy', 'Trophy');
export const Truck = createFAIcon('fa-solid fa-truck', 'Truck');
export const Tv = createFAIcon('fa-solid fa-tv', 'Tv');
export const Twitter = createFAIcon('fa-brands fa-x-twitter', 'Twitter');
export const Upload = createFAIcon('fa-solid fa-cloud-arrow-up', 'Upload');
export const User = createFAIcon('fa-solid fa-user', 'User');
export const UserCheck = createFAIcon('fa-solid fa-user-check', 'UserCheck');
export const UserCircle2 = createFAIcon('fa-solid fa-circle-user', 'UserCircle2');
export const UserPlus = createFAIcon('fa-solid fa-user-plus', 'UserPlus');
export const Users = createFAIcon('fa-solid fa-users', 'Users');
export const Utensils = createFAIcon('fa-solid fa-utensils', 'Utensils');
export const Wallet = createFAIcon('fa-solid fa-wallet', 'Wallet');
export const Wifi = createFAIcon('fa-solid fa-wifi', 'Wifi');
export const Wind = createFAIcon('fa-solid fa-wind', 'Wind');
export const X = createFAIcon('fa-solid fa-xmark', 'X');
export const XCircle = createFAIcon('fa-solid fa-circle-xmark', 'XCircle');
export const Youtube = createFAIcon('fa-brands fa-youtube', 'Youtube');
export const Zap = createFAIcon('fa-solid fa-bolt', 'Zap');
export const ZoomIn = createFAIcon('fa-solid fa-magnifying-glass-plus', 'ZoomIn');
export const ZoomOut = createFAIcon('fa-solid fa-magnifying-glass-minus', 'ZoomOut');

// Fallback dictionary for dynamic lookups
const iconRegistry: Record<string, LucideIcon> = {
    Activity, AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight,
    BarChart, BarChart2, BarChart3, Bath, Bed, BedDouble, BedSingle, Bell,
    Book, BookOpen, Bookmark, Briefcase, Building, Building2, Bus,
    Calendar, Camera, Car, Check, CheckCheck, CheckCircle, CheckCircle2,
    ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Coffee,
    Coins, Compass, CookingPot, Copy, CreditCard, Database, DollarSign,
    Download, Edit, Edit2, Edit3, ExternalLink, Eye, EyeOff, Facebook,
    File, FileQuestion, FileText, FileWarning, Filter, Flame, Gift,
    Github, Globe, Globe2, GraduationCap, HardHat, Heart, HeartHandshake,
    HeartPulse, HelpCircle, Home, Image, ImageIcon, IndianRupee, Info,
    Instagram, Key, KeyRound, Landmark, Laptop, Layers, LayoutDashboard,
    Lightbulb, Linkedin, List, Loader, Loader2, LocateFixed, Lock,
    LogIn, LogOut, Mail, MailCheck, Map, MapPin, MapPinned, Maximize2,
    Megaphone, Menu, MessageCircle, MessageSquare, MessageSquarePlus,
    MessageSquareQuote, Minimize2, Minus, Moon, MoreHorizontal, MoreVertical,
    Navigation, Package, PartyPopper, PenTool, Phone, PhoneCall, Play,
    Plus, PlusCircle, RefreshCcw, RefreshCw, RotateCcw, RotateCw, Ruler,
    Search, SearchCheck, Send, Settings, Share, Share2, Shield,
    ShieldAlert, ShieldCheck, ShoppingBag, ShoppingCart, ShowerHead,
    Sliders, SlidersHorizontal, Sparkles, Star, Store, Sun, Tag,
    Target, Terminal, Trash, Trash2, TrendingUp, Trophy, Truck,
    Tv, Twitter, Upload, User, UserCheck, UserCircle2, UserPlus,
    Users, Utensils, Wallet, Wifi, Wind, X, XCircle, Youtube,
    Zap, ZoomIn, ZoomOut,
};

export const icons = iconRegistry;

// Default export with proxy fallback for any unknown Lucide icon
const defaultIcons = new Proxy(iconRegistry, {
    get: (target, prop: string) => {
        if (prop in target) {
            return target[prop];
        }
        // Convert PascalCase to kebab-case
        const kebab = prop.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
        return createFAIcon(`fa-solid fa-${kebab}`, prop);
    }
});

export default defaultIcons;
