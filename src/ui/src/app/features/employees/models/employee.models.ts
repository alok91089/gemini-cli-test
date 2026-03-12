export interface Address {
  id?: string;
  type: string;
  isPrimary: boolean;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Employee {
  id?: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  notes?: string;
  addresses: Address[];
}

export interface AuditLog {
  id: number;
  organizationId: string;
  userId: string;
  entityName: string;
  entityId: string;
  action: string;
  oldValues: string | null;
  newValues: string | null;
  timestamp: string;
}
