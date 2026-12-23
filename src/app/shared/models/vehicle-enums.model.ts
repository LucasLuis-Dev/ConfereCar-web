export type TransmissionType = 'MANUAL' | 'AUTOMATIC' | 'CVT' | 'AUTOMATED';
export type MaintenanceTier = 'LOW' | 'MEDIUM' | 'HIGH';
export type UsageProfile = 'PRIMEIRO_CARRO' | 'URBANO' | 'ESTRADA' | 'FAMILIA';
export type DefectSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ChecklistCategory =
  | 'MOTOR_VAZAMENTOS'
  | 'CAMBIO'
  | 'ELETRICA'
  | 'SUSPENSAO_FREIOS'
  | 'CARROCERIA_DOC';
export type ChecklistPriority = 'ESSENTIAL' | 'RECOMMENDED';
export type FuelType = 'FLEX' | 'GASOLINE' | 'ETHANOL' | 'DIESEL';
export type TimingType = 'TIMING_BELT' | 'TIMING_CHAIN';
export type VehicleSortOption =
  | 'POPULARITY_DESC'
  | 'PRICE_ASC'
  | 'PRICE_DESC'
  | 'MAINTENANCE_ASC';
