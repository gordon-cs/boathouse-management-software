export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      additional_rower: {
        Row: {
          additional_rower_id: string
          check_out_id: number
          joined_at: string
          return_report: string
          time_in: string | null
        }
        Insert: {
          additional_rower_id?: string
          check_out_id?: number
          joined_at?: string
          return_report?: string
          time_in?: string | null
        }
        Update: {
          additional_rower_id?: string
          check_out_id?: number
          joined_at?: string
          return_report?: string
          time_in?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "additional_rower_additional_rower_id_fkey"
            columns: ["additional_rower_id"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "check_out_user_check_out_id_fkey"
            columns: ["check_out_id"]
            isOneToOne: false
            referencedRelation: "check_out"
            referencedColumns: ["check_out_id"]
          },
        ]
      }
      boat: {
        Row: {
          boat_id: number
          inboard: number | null
          is_manually_retired: boolean
          is_retired: boolean
          make: string | null
          max_weight: number | null
          min_weight: number | null
          name: string
          notes: string
          pitch: number | null
          seats: number
          year: number | null
        }
        Insert: {
          boat_id?: number
          inboard?: number | null
          is_manually_retired?: boolean
          is_retired?: boolean
          make?: string | null
          max_weight?: number | null
          min_weight?: number | null
          name: string
          notes?: string
          pitch?: number | null
          seats: number
          year?: number | null
        }
        Update: {
          boat_id?: number
          inboard?: number | null
          is_manually_retired?: boolean
          is_retired?: boolean
          make?: string | null
          max_weight?: number | null
          min_weight?: number | null
          name?: string
          notes?: string
          pitch?: number | null
          seats?: number
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "boat_boat_id_fkey"
            columns: ["boat_id"]
            isOneToOne: true
            referencedRelation: "repairable_object"
            referencedColumns: ["object_id"]
          },
        ]
      }
      check_out: {
        Row: {
          check_out_id: number
          notes: string
          object_id: number
          owner_return_report: string
          owner_time_in: string | null
          time_in: string | null
          time_out: string
          user_id: string
        }
        Insert: {
          check_out_id?: number
          notes?: string
          object_id: number
          owner_return_report?: string
          owner_time_in?: string | null
          time_in?: string | null
          time_out?: string
          user_id: string
        }
        Update: {
          check_out_id?: number
          notes?: string
          object_id?: number
          owner_return_report?: string
          owner_time_in?: string | null
          time_in?: string | null
          time_out?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "check_out_object_id_fkey"
            columns: ["object_id"]
            isOneToOne: false
            referencedRelation: "repairable_object"
            referencedColumns: ["object_id"]
          },
          {
            foreignKeyName: "check_out_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["user_id"]
          },
        ]
      }
      coaches: {
        Row: {
          coach_id: string
        }
        Insert: {
          coach_id?: string
        }
        Update: {
          coach_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "Coaches_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: true
            referencedRelation: "user"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ergs: {
        Row: {
          erg_id: number
          is_available: boolean | null
          is_retired: boolean | null
          model: string | null
          name: string | null
          notes: string | null
          number: number
          type: Database["public"]["Enums"]["erg_type"] | null
          year: number
        }
        Insert: {
          erg_id?: number
          is_available?: boolean | null
          is_retired?: boolean | null
          model?: string | null
          name?: string | null
          notes?: string | null
          number: number
          type?: Database["public"]["Enums"]["erg_type"] | null
          year: number
        }
        Update: {
          erg_id?: number
          is_available?: boolean | null
          is_retired?: boolean | null
          model?: string | null
          name?: string | null
          notes?: string | null
          number?: number
          type?: Database["public"]["Enums"]["erg_type"] | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "ergs_erg_id_fkey"
            columns: ["erg_id"]
            isOneToOne: true
            referencedRelation: "repairable_object"
            referencedColumns: ["object_id"]
          },
        ]
      }
      repair: {
        Row: {
          check_out_id: number | null
          data: string | null
          date: string
          is_usable: boolean
          notes: string | null
          object_id: number
          repair_id: number
          repair_type: string
          status: Database["public"]["Enums"]["repair_status"]
          user_id: string
        }
        Insert: {
          check_out_id?: number | null
          data?: string | null
          date: string
          is_usable?: boolean
          notes?: string | null
          object_id: number
          repair_id?: number
          repair_type?: string
          status?: Database["public"]["Enums"]["repair_status"]
          user_id?: string
        }
        Update: {
          check_out_id?: number | null
          data?: string | null
          date?: string
          is_usable?: boolean
          notes?: string | null
          object_id?: number
          repair_id?: number
          repair_type?: string
          status?: Database["public"]["Enums"]["repair_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_check_out_id_fkey"
            columns: ["check_out_id"]
            isOneToOne: false
            referencedRelation: "check_out"
            referencedColumns: ["check_out_id"]
          },
          {
            foreignKeyName: "repair_object_id_fkey"
            columns: ["object_id"]
            isOneToOne: false
            referencedRelation: "repairable_object"
            referencedColumns: ["object_id"]
          },
          {
            foreignKeyName: "repair_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["user_id"]
          },
        ]
      }
      repairable_object: {
        Row: {
          object_id: number
          type: Database["public"]["Enums"]["object_type"]
        }
        Insert: {
          object_id?: number
          type: Database["public"]["Enums"]["object_type"]
        }
        Update: {
          object_id?: number
          type?: Database["public"]["Enums"]["object_type"]
        }
        Relationships: []
      }
      user: {
        Row: {
          is_active: boolean
          is_single_approved: boolean
          notes: string
          preferred_name: string | null
          user_first_name: string
          user_id: string
          user_last_name: string
          user_type: Database["public"]["Enums"]["user_type"]
        }
        Insert: {
          is_active?: boolean
          is_single_approved?: boolean
          notes?: string
          preferred_name?: string | null
          user_first_name: string
          user_id?: string
          user_last_name: string
          user_type: Database["public"]["Enums"]["user_type"]
        }
        Update: {
          is_active?: boolean
          is_single_approved?: boolean
          notes?: string
          preferred_name?: string | null
          user_first_name?: string
          user_id?: string
          user_last_name?: string
          user_type?: Database["public"]["Enums"]["user_type"]
        }
        Relationships: []
      }
    }
    Views: {
      available_boats: {
        Row: {
          boat_id: number | null
          inboard: number | null
          is_retired: boolean | null
          make: string | null
          max_weight: number | null
          min_weight: number | null
          name: string | null
          notes: string | null
          pitch: number | null
          seats: number | null
          year: number | null
        }
        Relationships: [
          {
            foreignKeyName: "boat_boat_id_fkey"
            columns: ["boat_id"]
            isOneToOne: true
            referencedRelation: "repairable_object"
            referencedColumns: ["object_id"]
          },
        ]
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      erg_type: "ski_erg" | "row_erg" | "bike_erg"
      oar_type: "Sculling" | "Sweeping"
      object_type: "boat" | "oar" | "erg"
      repair_status: "to_do" | "in_progress" | "complete"
      user_type: "master" | "collegiate" | "junior" | "middie" | "other"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      erg_type: ["ski_erg", "row_erg", "bike_erg"],
      oar_type: ["Sculling", "Sweeping"],
      object_type: ["boat", "oar", "erg"],
      repair_status: ["to_do", "in_progress", "complete"],
      user_type: ["master", "collegiate", "junior", "middie", "other"],
    },
  },
} as const
