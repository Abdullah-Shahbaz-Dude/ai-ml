"use client";
import {
  ChartLine, Eye, PanelTop, Pause, Play, Clock, BadgeCheck, RotateCcw,
  SlidersHorizontal, TrendingUp, FlaskConical, MoveVertical, Gauge, ArrowLeftRight,
  Info, TreePine, PanelsTopLeft, Building, Landmark, BookOpenText, Scale,
  LayoutGrid, Car, Rocket, X, CheckCircle2, CircleHelp, Mountain, ArrowDownToLine,
  ArrowDown, Calculator, ExternalLink, LoaderCircle, Square, Volleyball, ArrowRight,
  LogIn, Cpu, LogOut, CircleX, Workflow, ChevronUp, ChevronDown, Lightbulb,
  Ruler, CircleAlert, School, Hourglass, Droplet, Building2, CreditCard,
  CircleDot, AlignCenterVertical, Compass, CircleCheck
} from "lucide-react";

// Local SVG icons avoid remote ligature-font requests and literal icon-name
// strings taking up the whole mobile control row. The icon is decorative;
// the adjacent control label / existing button text remains authoritative.
const icons: Record<string, typeof ChartLine> = {
  show_chart: ChartLine, visibility: Eye, view_agenda: PanelTop, pause: Pause, play_arrow: Play,
  schedule: Clock, verified: BadgeCheck, restart_alt: RotateCcw, tune: SlidersHorizontal,
  trending_up: TrendingUp, science: FlaskConical, height: MoveVertical, speed: Gauge,
  functions: Calculator, swap_horiz: ArrowLeftRight, info: Info, nature: TreePine,
  splitscreen: PanelsTopLeft, domain: Building, account_balance: Landmark,
  auto_stories: BookOpenText, balance: Scale, widgets: LayoutGrid, directions_car: Car,
  rocket: Rocket, rocket_launch: Rocket, close: X, check: CheckCircle2, help: CircleHelp,
  terrain: Mountain, vertical_align_bottom: ArrowDownToLine, arrow_downward: ArrowDown,
  replay: RotateCcw, calculate: Calculator, open_in_new: ExternalLink,
  progress_activity: LoaderCircle, crop_square: Square, sports_volleyball: Volleyball,
  arrow_forward: ArrowRight, sync_alt: ArrowLeftRight, input: LogIn, memory: Cpu, output: LogOut,
  cancel: CircleX, check_circle: CircleCheck, polyline: Workflow, expand_less: ChevronUp,
  expand_more: ChevronDown, lightbulb: Lightbulb, square_foot: Ruler, stacked_line_chart: ChartLine,
  linear_scale: Ruler, warning: CircleAlert, straighten: Ruler, pending: Clock,
  school: School, scale: Scale, timelapse: Hourglass, water_drop: Droplet,
  apartment: Building2, payments: CreditCard, adjust: CircleDot,
  vertical_align_center: AlignCenterVertical, explore: Compass,
};
export default function SimulationIcon({name,className=""}:{name:string;className?:string}){
 const Icon=icons[name]||CircleHelp;
 return <Icon aria-hidden="true" focusable="false" strokeWidth={1.9} className={"inline-block shrink-0 align-middle "+className} style={{width:"1em",height:"1em"}}/>;
}
