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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          sort_order: number
          starts_at: string | null
          text_ar: string
          text_en: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          sort_order?: number
          starts_at?: string | null
          text_ar: string
          text_en: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          sort_order?: number
          starts_at?: string | null
          text_ar?: string
          text_en?: string
        }
        Relationships: []
      }
      discount_code_steps: {
        Row: {
          code_id: string
          kind: string
          step: number
          value: number
        }
        ComputedFields: never
        Insert: {
          code_id: string
          kind: string
          step: number
          value: number
        }
        Update: {
          code_id?: string
          kind?: string
          step?: number
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "discount_code_steps_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_codes: {
        Row: {
          code: string
          created_at: string
          ends_at: string | null
          id: string
          is_active: boolean
          starts_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      hero_slides: {
        Row: {
          alt_ar: string
          alt_en: string
          created_at: string
          ends_at: string | null
          id: string
          image_path: string
          link: string | null
          sort_order: number
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          alt_ar: string
          alt_en: string
          created_at?: string
          ends_at?: string | null
          id?: string
          image_path: string
          link?: string | null
          sort_order?: number
          starts_at?: string | null
        }
        Update: {
          alt_ar?: string
          alt_en?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          image_path?: string
          link?: string | null
          sort_order?: number
          starts_at?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          pack_id: string | null
          pieces: number
          product_id: string | null
          product_name_ar: string
          product_name_en: string
          quantity: number
          unit_price: number
          units_used: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          pack_id?: string | null
          pieces: number
          product_id?: string | null
          product_name_ar: string
          product_name_en: string
          quantity: number
          unit_price: number
          units_used: number
        }
        Update: {
          id?: string
          order_id?: string
          pack_id?: string | null
          pieces?: number
          product_id?: string | null
          product_name_ar?: string
          product_name_en?: string
          quantity?: number
          unit_price?: number
          units_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "product_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          city: string
          created_at: string
          customer_name: string
          discount_amount: number
          discount_code: string | null
          discount_code_id: string | null
          discount_step: number | null
          governorate: string
          id: string
          idempotency_key: string
          notes: string | null
          order_number: string
          payment_method: string
          phone: string
          shipping_fee: number
          status: string
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          created_at?: string
          customer_name: string
          discount_amount?: number
          discount_code?: string | null
          discount_code_id?: string | null
          discount_step?: number | null
          governorate: string
          id?: string
          idempotency_key: string
          notes?: string | null
          order_number?: string
          payment_method?: string
          phone: string
          shipping_fee: number
          status?: string
          subtotal: number
          total: number
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          customer_name?: string
          discount_amount?: number
          discount_code?: string | null
          discount_code_id?: string | null
          discount_step?: number | null
          governorate?: string
          id?: string
          idempotency_key?: string
          notes?: string | null
          order_number?: string
          payment_method?: string
          phone?: string
          shipping_fee?: number
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_discount_code_id_fkey"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      product_packs: {
        Row: {
          id: string
          old_price: number | null
          pieces: number
          price: number
          product_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          old_price?: number | null
          pieces: number
          price: number
          product_id: string
        }
        Update: {
          id?: string
          old_price?: number | null
          pieces?: number
          price?: number
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_packs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          created_at: string
          description_ar: string
          description_en: string
          id: string
          images: string[]
          is_active: boolean
          name_ar: string
          name_en: string
          stock_units: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description_ar?: string
          description_en?: string
          id?: string
          images: string[]
          is_active?: boolean
          name_ar: string
          name_en: string
          stock_units?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description_ar?: string
          description_en?: string
          id?: string
          images?: string[]
          is_active?: boolean
          name_ar?: string
          name_en?: string
          stock_units?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_dashboard_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_delete_discount_code: { Args: { p_id: string }; Returns: undefined }
      admin_list_discount_codes: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_order_status_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          status: string
          total: number
        }[]
      }
      admin_save_discount_code: { Args: { p_code: Json }; Returns: string }
      admin_save_product: { Args: { p_product: Json }; Returns: string }
      discount_amount: {
        Args: { p_kind: string; p_subtotal: number; p_value: number }
        Returns: number
      }
      get_discount_code: { Args: { p_code: string }; Returns: Json }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      place_order: {
        Args: {
          p_code?: string
          p_customer: Json
          p_expected_total?: number
          p_idempotency_key: string
          p_items: Json
        }
        Returns: Json
      }
      product_category_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          total: number
        }[]
      }
      shop_products: {
        Args: {
          p_category?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_sort?: string
        }
        Returns: Json
      }
      update_order_status: {
        Args: { p_order_number: string; p_status: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
