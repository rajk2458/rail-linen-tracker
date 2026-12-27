export type AppView = 'home' | 'dashboard' | 'info' | 'report';

export type LinenStatus = 'unassigned' | 'issued' | 'due_soon' | 'returned' | 'missing';

export interface LinenItemsChecklist {
  bedsheet1: boolean;
  bedsheet2: boolean;
  blanket: boolean;
  pillow: boolean;
  pillowCover: boolean;
}

export interface BerthRecord {
  id: string;
  coach: string;
  berthNo: string;
  berthType: 'LB' | 'MB' | 'UB' | 'SL' | 'SU';
  /** Masked token stored locally — passenger name & phone are NEVER shown to staff */
  maskedPnrRef: string;
  bagQrCode: string | null;
  rfidTagIds: {
    blanket: string;
    sheet1: string;
    sheet2: string;
    pillow: string;
  } | null;
  deboardStationCode: string;
  deboardStationName: string;
  status: LinenStatus;
  items: LinenItemsChecklist;
  issuedAt: string | null;
  returnedAt: string | null;
  pendingSync: boolean;
  smsSent: boolean;
}

export interface StationStop {
  code: string;
  name: string;
  kmFromOrigin: number;
  scheduledTime: string;
  avgSpeedKmph: number;
  lat: number;
  lng: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'scan_issue' | 'scan_return' | 'alert' | 'missing' | 'sync' | 'sms' | 'report';
  message: string;
  berthNo?: string;
  synced: boolean;
}

export type ComplaintCategory =
  | 'Missing Linen'
  | 'Tampered Tag'
  | 'Damaged Item'
  | 'Passenger Dispute'
  | 'Laundry Shortfall'
  | 'Other';

export type ComplaintSeverity = 'low' | 'medium' | 'high';

export interface ComplaintReport {
  id: string;
  ticketId: string;
  trainNo: string;
  coach: string;
  berthNo: string;
  category: ComplaintCategory;
  items: string[];
  severity: ComplaintSeverity;
  description: string;
  staffCode: string;
  timestamp: string;
  status: 'open' | 'resolved';
  synced: boolean;
}

export interface ItemTheftStat {
  item: string;
  missingLakhs: number;
  sharePct: number;
  unitCostInr: number;
  strategy: string;
}

export interface DivisionHotspot {
  division: string;
  zone: string;
  missingLakhs: number;
  topItem: string;
  trend: 'up' | 'down' | 'zero';
  trendLabel: string;
}

export interface ToastMessage {
  id: string;
  tone: 'ok' | 'warn' | 'danger' | 'info';
  title: string;
  detail?: string;
}
