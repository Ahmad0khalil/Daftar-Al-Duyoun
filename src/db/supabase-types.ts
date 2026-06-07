export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      customers: {
        Row: {
          id: number;
          user_id: string;
          name: string;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
          is_synced: boolean;
        };
        Insert: {
          user_id: string;
          name: string;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
          is_synced?: boolean;
        };
        Update: {
          user_id?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
          is_synced?: boolean;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: number;
          customer_id: number;
          user_id: string;
          type: "debt" | "payment";
          amount: number;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
          is_synced: boolean;
        };
        Insert: {
          customer_id: number;
          user_id: string;
          type: "debt" | "payment";
          amount: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
          is_synced?: boolean;
        };
        Update: {
          customer_id?: number;
          user_id?: string;
          type?: "debt" | "payment";
          amount?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
          is_synced?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "transactions_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_customer_balances: {
        Args: { p_user_id: string };
        Returns: { customer_id: number; balance: number }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
