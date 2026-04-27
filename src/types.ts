export interface PackageRecord {
  package_id: number;
  package_name: string;
  amount: number;
  create_date: string;
}

export interface PackageFilters {
  packageName?: string;
  amount?: number;
  createDate?: string;
}
