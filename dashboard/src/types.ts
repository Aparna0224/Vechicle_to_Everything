export interface V2XMessage {
  index: number;
  vehicleId: string;
  timestamp: number;
  speed: number;
  gps: string;
  eventType: string;
  nonce: string;
  msgHash: string;
  verified: boolean;
  blockNum: number;
}

export interface V2XStats {
  total: number;
  verified: number;
  tampered: number;
}
