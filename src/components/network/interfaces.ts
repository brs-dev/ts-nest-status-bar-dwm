export interface INetworkStorage {
  currentRx: number;
  previousRx: number;
  currentTx: number;
  previousTx: number;
  lastTimestamp: number;
  status: 'inactive' | 'active';
}
