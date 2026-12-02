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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      account_movements: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          from_id: string | null
          from_type: Database["public"]["Enums"]["movement_account_type"] | null
          household_id: string
          id: string
          kind: Database["public"]["Enums"]["movement_kind"]
          note: string | null
          period: string
          principal_after: number | null
          principal_before: number | null
          reason: string | null
          recompute_mode: string | null
          to_id: string | null
          to_type: Database["public"]["Enums"]["movement_account_type"] | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          from_id?: string | null
          from_type?:
            | Database["public"]["Enums"]["movement_account_type"]
            | null
          household_id: string
          id?: string
          kind: Database["public"]["Enums"]["movement_kind"]
          note?: string | null
          period: string
          principal_after?: number | null
          principal_before?: number | null
          reason?: string | null
          recompute_mode?: string | null
          to_id?: string | null
          to_type?: Database["public"]["Enums"]["movement_account_type"] | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          from_id?: string | null
          from_type?:
            | Database["public"]["Enums"]["movement_account_type"]
            | null
          household_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["movement_kind"]
          note?: string | null
          period?: string
          principal_after?: number | null
          principal_before?: number | null
          reason?: string | null
          recompute_mode?: string | null
          to_id?: string | null
          to_type?: Database["public"]["Enums"]["movement_account_type"] | null
        }
        Relationships: [
          {
            foreignKeyName: "account_movements_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      achievements: {
        Row: {
          created_at: string
          dedupe_key: string
          detail: string | null
          earned_at: string
          household_id: string
          id: string
          kind: string
          meta: NonNullable<Json>
          ref_id: string | null
          ref_type: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          detail?: string | null
          earned_at?: string
          household_id: string
          id?: string
          kind: string
          meta?: NonNullable<Json>
          ref_id?: string | null
          ref_type?: string | null
          title: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          detail?: string | null
          earned_at?: string
          household_id?: string
          id?: string
          kind?: string
          meta?: NonNullable<Json>
          ref_id?: string | null
          ref_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievements_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_extraction_cache: {
        Row: {
          created_at: string
          file_hash: string
          household_id: string
          id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_hash: string
          household_id: string
          id?: string
          result: NonNullable<Json>
        }
        Update: {
          created_at?: string
          file_hash?: string
          household_id?: string
          id?: string
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ai_extraction_cache_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      analysis_overviews: {
        Row: {
          content: string
          cycle_start: string
          generated_at: string
          household_id: string
          model: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          cycle_start: string
          generated_at?: string
          household_id: string
          model?: string | null
        }
        Update: {
          content?: string
          cycle_start?: string
          generated_at?: string
          household_id?: string
          model?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analysis_overviews_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          acquired_on: string | null
          acquired_value: number | null
          bucket_id: string | null
          created_at: string
          created_by: string | null
          current_value: number
          debt_id: string | null
          depreciation_method: string
          depreciation_start: string | null
          household_id: string
          id: string
          income_id: string | null
          kind: string
          liquidity: string
          name: string
          note: string | null
          salvage_value: number
          updated_at: string
          useful_life_months: number | null
        }
        ComputedFields: never
        Insert: {
          acquired_on?: string | null
          acquired_value?: number | null
          bucket_id?: string | null
          created_at?: string
          created_by?: string | null
          current_value?: number
          debt_id?: string | null
          depreciation_method?: string
          depreciation_start?: string | null
          household_id: string
          id?: string
          income_id?: string | null
          kind?: string
          liquidity?: string
          name: string
          note?: string | null
          salvage_value?: number
          updated_at?: string
          useful_life_months?: number | null
        }
        Update: {
          acquired_on?: string | null
          acquired_value?: number | null
          bucket_id?: string | null
          created_at?: string
          created_by?: string | null
          current_value?: number
          debt_id?: string | null
          depreciation_method?: string
          depreciation_start?: string | null
          household_id?: string
          id?: string
          income_id?: string | null
          kind?: string
          liquidity?: string
          name?: string
          note?: string | null
          salvage_value?: number
          updated_at?: string
          useful_life_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_debt_id_fkey"
            columns: ["debt_id"]
            isOneToOne: false
            referencedRelation: "debts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_income_id_fkey"
            columns: ["income_id"]
            isOneToOne: false
            referencedRelation: "incomes"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_accounts: {
        Row: {
          connection_id: string
          created_at: string
          currency: string
          display_name: string
          external_account_id: string
          household_id: string
          iban_last4: string | null
          id: string
          last_balance: number | null
          last_balance_at: string | null
          sync_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          created_at?: string
          currency?: string
          display_name: string
          external_account_id: string
          household_id: string
          iban_last4?: string | null
          id?: string
          last_balance?: number | null
          last_balance_at?: string | null
          sync_enabled?: boolean
          updated_at?: string
        }
        Update: {
          connection_id?: string
          created_at?: string
          currency?: string
          display_name?: string
          external_account_id?: string
          household_id?: string
          iban_last4?: string | null
          id?: string
          last_balance?: number | null
          last_balance_at?: string | null
          sync_enabled?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "bank_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_accounts_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_connections: {
        Row: {
          consent_expires_at: string | null
          created_at: string
          created_by_user_id: string | null
          household_id: string
          id: string
          institution_id: string | null
          institution_logo_url: string | null
          institution_name: string
          last_synced_at: string | null
          provider: string
          requisition_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consent_expires_at?: string | null
          created_at?: string
          created_by_user_id?: string | null
          household_id: string
          id?: string
          institution_id?: string | null
          institution_logo_url?: string | null
          institution_name: string
          last_synced_at?: string | null
          provider?: string
          requisition_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          consent_expires_at?: string | null
          created_at?: string
          created_by_user_id?: string | null
          household_id?: string
          id?: string
          institution_id?: string | null
          institution_logo_url?: string | null
          institution_name?: string
          last_synced_at?: string | null
          provider?: string
          requisition_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_connections_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_imports: {
        Row: {
          created_at: string
          file_name: string | null
          household_id: string
          id: string
          raw_extract: Json | null
          status: Database["public"]["Enums"]["import_status"]
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string | null
          household_id: string
          id?: string
          raw_extract?: Json | null
          status?: Database["public"]["Enums"]["import_status"]
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string | null
          household_id?: string
          id?: string
          raw_extract?: Json | null
          status?: Database["public"]["Enums"]["import_status"]
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_imports_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      beta_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          id: string
          label: string | null
          max_seats: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          id?: string
          label?: string | null
          max_seats: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          id?: string
          label?: string | null
          max_seats?: number
        }
        Relationships: []
      }
      beta_members: {
        Row: {
          activated_at: string
          code_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string
          code_id?: string | null
          user_id: string
        }
        Update: {
          activated_at?: string
          code_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beta_members_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "beta_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      beta_redeem_attempts: {
        Row: {
          attempts: number
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          user_id: string
          window_start?: string
        }
        Update: {
          attempts?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      bucket_allocations: {
        Row: {
          amount: number
          bucket_id: string
          confirmed_at: string
          confirmed_by: string
          created_at: string
          household_id: string
          id: string
          note: string | null
          period: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bucket_id: string
          confirmed_at?: string
          confirmed_by: string
          created_at?: string
          household_id: string
          id?: string
          note?: string | null
          period: string
          updated_at?: string
        }
        Update: {
          amount?: number
          bucket_id?: string
          confirmed_at?: string
          confirmed_by?: string
          created_at?: string
          household_id?: string
          id?: string
          note?: string | null
          period?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bucket_allocations_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bucket_allocations_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      buckets: {
        Row: {
          color: string | null
          created_at: string
          emoji: string | null
          household_id: string
          id: string
          initial_balance: number
          initial_funds_date: string | null
          kind: Database["public"]["Enums"]["bucket_kind"]
          name: string
          sort_order: number
          target_deadline: string | null
          target_type: Database["public"]["Enums"]["bucket_target_type"]
          target_value: number
          updated_at: string
          why: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          emoji?: string | null
          household_id: string
          id?: string
          initial_balance?: number
          initial_funds_date?: string | null
          kind?: Database["public"]["Enums"]["bucket_kind"]
          name: string
          sort_order?: number
          target_deadline?: string | null
          target_type?: Database["public"]["Enums"]["bucket_target_type"]
          target_value?: number
          updated_at?: string
          why?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          emoji?: string | null
          household_id?: string
          id?: string
          initial_balance?: number
          initial_funds_date?: string | null
          kind?: Database["public"]["Enums"]["bucket_kind"]
          name?: string
          sort_order?: number
          target_deadline?: string | null
          target_type?: Database["public"]["Enums"]["bucket_target_type"]
          target_value?: number
          updated_at?: string
          why?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buckets_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      coach_conversations: {
        Row: {
          created_at: string
          created_by: string
          household_id: string
          id: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          household_id: string
          id?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_conversations_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      coach_messages: {
        Row: {
          action_label: string | null
          action_url: string | null
          body: string
          content: string | null
          conversation_id: string | null
          created_at: string
          cycle_start: string | null
          data: NonNullable<Json>
          dedupe_key: string
          dismissed_at: string | null
          household_id: string
          id: string
          kind: string
          read_at: string | null
          role: string | null
          severity: string
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_label?: string | null
          action_url?: string | null
          body?: string
          content?: string | null
          conversation_id?: string | null
          created_at?: string
          cycle_start?: string | null
          data?: NonNullable<Json>
          dedupe_key?: string
          dismissed_at?: string | null
          household_id: string
          id?: string
          kind?: string
          read_at?: string | null
          role?: string | null
          severity?: string
          title?: string
          user_id?: string | null
        }
        Update: {
          action_label?: string | null
          action_url?: string | null
          body?: string
          content?: string | null
          conversation_id?: string | null
          created_at?: string
          cycle_start?: string | null
          data?: NonNullable<Json>
          dedupe_key?: string
          dismissed_at?: string | null
          household_id?: string
          id?: string
          kind?: string
          read_at?: string | null
          role?: string | null
          severity?: string
          title?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coach_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "coach_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_messages_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_usage: {
        Row: {
          created_at: string
          credits: number
          household_id: string
          id: string
          input_tokens: number | null
          meta: NonNullable<Json>
          operation: string
          output_tokens: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits?: number
          household_id: string
          id?: string
          input_tokens?: number | null
          meta?: NonNullable<Json>
          operation: string
          output_tokens?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          credits?: number
          household_id?: string
          id?: string
          input_tokens?: number | null
          meta?: NonNullable<Json>
          operation?: string
          output_tokens?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_usage_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      cycle_metrics: {
        Row: {
          available_end: number
          baseline_at_close: number | null
          consumption_ratio: number | null
          created_at: string
          cycle_end: string
          cycle_start: string
          debt_total: number
          everyday_pool: number
          everyday_spent: number
          fixed_total: number
          household_id: string
          id: string
          income_actual: number
          income_expected: number | null
          kind: string
          metrics: NonNullable<Json>
          planned_spend: number | null
          project_funded: number
          score_overall: number | null
          source: string
          spend_actual: number
          superfluous_share: number | null
          surplus_actual: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_end?: number
          baseline_at_close?: number | null
          consumption_ratio?: number | null
          created_at?: string
          cycle_end: string
          cycle_start: string
          debt_total?: number
          everyday_pool?: number
          everyday_spent?: number
          fixed_total?: number
          household_id: string
          id?: string
          income_actual?: number
          income_expected?: number | null
          kind?: string
          metrics?: NonNullable<Json>
          planned_spend?: number | null
          project_funded?: number
          score_overall?: number | null
          source?: string
          spend_actual?: number
          superfluous_share?: number | null
          surplus_actual?: number
          updated_at?: string
        }
        Update: {
          available_end?: number
          baseline_at_close?: number | null
          consumption_ratio?: number | null
          created_at?: string
          cycle_end?: string
          cycle_start?: string
          debt_total?: number
          everyday_pool?: number
          everyday_spent?: number
          fixed_total?: number
          household_id?: string
          id?: string
          income_actual?: number
          income_expected?: number | null
          kind?: string
          metrics?: NonNullable<Json>
          planned_spend?: number | null
          project_funded?: number
          score_overall?: number | null
          source?: string
          spend_actual?: number
          superfluous_share?: number | null
          surplus_actual?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cycle_metrics_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      cycle_reports: {
        Row: {
          cycle_start: string
          generated_at: string
          household_id: string
          model: string | null
          narrative: string
        }
        ComputedFields: never
        Insert: {
          cycle_start: string
          generated_at?: string
          household_id: string
          model?: string | null
          narrative: string
        }
        Update: {
          cycle_start?: string
          generated_at?: string
          household_id?: string
          model?: string | null
          narrative?: string
        }
        Relationships: [
          {
            foreignKeyName: "cycle_reports_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      debts: {
        Row: {
          created_at: string
          deduced_rate_pct: number | null
          household_id: string
          id: string
          kind: string
          label: string
          last_recompute_at: string | null
          maturity_date: string | null
          monthly_amount: number
          note: string | null
          opened_at: string | null
          principal_remaining: number | null
          sort_order: number
          starting_principal: number | null
          taeg_pct: number | null
          tan_pct: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deduced_rate_pct?: number | null
          household_id: string
          id?: string
          kind?: string
          label: string
          last_recompute_at?: string | null
          maturity_date?: string | null
          monthly_amount?: number
          note?: string | null
          opened_at?: string | null
          principal_remaining?: number | null
          sort_order?: number
          starting_principal?: number | null
          taeg_pct?: number | null
          tan_pct?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deduced_rate_pct?: number | null
          household_id?: string
          id?: string
          kind?: string
          label?: string
          last_recompute_at?: string | null
          maturity_date?: string | null
          monthly_amount?: number
          note?: string | null
          opened_at?: string | null
          principal_remaining?: number | null
          sort_order?: number
          starting_principal?: number | null
          taeg_pct?: number | null
          tan_pct?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "debts_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          created_at: string
          household_id: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          added_by_user_id: string | null
          amount: number
          bank_transaction_id: string | null
          category: string
          created_at: string
          household_id: string
          id: string
          income_id: string | null
          intent: string | null
          is_salary: boolean
          kind: Database["public"]["Enums"]["entry_kind"]
          labels: string[]
          merchant: string | null
          note: string | null
          occurred_at: string
          source: Database["public"]["Enums"]["expense_source"]
          source_meta: Json | null
        }
        ComputedFields: never
        Insert: {
          added_by_user_id?: string | null
          amount: number
          bank_transaction_id?: string | null
          category?: string
          created_at?: string
          household_id: string
          id?: string
          income_id?: string | null
          intent?: string | null
          is_salary?: boolean
          kind?: Database["public"]["Enums"]["entry_kind"]
          labels?: string[]
          merchant?: string | null
          note?: string | null
          occurred_at?: string
          source?: Database["public"]["Enums"]["expense_source"]
          source_meta?: Json | null
        }
        Update: {
          added_by_user_id?: string | null
          amount?: number
          bank_transaction_id?: string | null
          category?: string
          created_at?: string
          household_id?: string
          id?: string
          income_id?: string | null
          intent?: string | null
          is_salary?: boolean
          kind?: Database["public"]["Enums"]["entry_kind"]
          labels?: string[]
          merchant?: string | null
          note?: string | null
          occurred_at?: string
          source?: Database["public"]["Enums"]["expense_source"]
          source_meta?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_income_id_fkey"
            columns: ["income_id"]
            isOneToOne: false
            referencedRelation: "incomes"
            referencedColumns: ["id"]
          },
        ]
      }
      fixed_expense_settlements: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          fixed_expense_id: string
          household_id: string
          id: string
          occurred_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          fixed_expense_id: string
          household_id: string
          id?: string
          occurred_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          fixed_expense_id?: string
          household_id?: string
          id?: string
          occurred_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fixed_expense_settlements_fixed_expense_id_fkey"
            columns: ["fixed_expense_id"]
            isOneToOne: false
            referencedRelation: "fixed_expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fixed_expense_settlements_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      fixed_expenses: {
        Row: {
          cadence: string
          category: string | null
          created_at: string
          household_id: string
          id: string
          intent: string | null
          is_estimated: boolean
          label: string
          monthly_amount: number
          native_amount: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cadence?: string
          category?: string | null
          created_at?: string
          household_id: string
          id?: string
          intent?: string | null
          is_estimated?: boolean
          label: string
          monthly_amount?: number
          native_amount?: number | null
          updated_at?: string
        }
        Update: {
          cadence?: string
          category?: string | null
          created_at?: string
          household_id?: string
          id?: string
          intent?: string | null
          is_estimated?: boolean
          label?: string
          monthly_amount?: number
          native_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fixed_expenses_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          household_id: string
          id: string
          invited_by: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          household_id: string
          id?: string
          invited_by: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          household_id?: string
          id?: string
          invited_by?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_invitations_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_members: {
        Row: {
          household_id: string
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          household_id: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          household_id?: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_people: {
        Row: {
          age: number | null
          created_at: string
          household_id: string
          id: string
          name: string | null
          role: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          created_at?: string
          household_id: string
          id?: string
          name?: string | null
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          age?: number | null
          created_at?: string
          household_id?: string
          id?: string
          name?: string | null
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_people_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          adults: number
          age_band: string | null
          baseline_budget: number
          children: number
          coach_run_on: string | null
          country: string
          created_at: string
          created_by: string
          credit_cap: number
          currency: string
          cycle: string
          cycle_anchor_date: string | null
          cycle_anchor_income_id: string | null
          cycle_mode: string
          history_start: string | null
          id: string
          is_synthetic: boolean
          kind: string
          life_values: NonNullable<Json>
          margin_pct: number
          name: string
          onboarded_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adults?: number
          age_band?: string | null
          baseline_budget?: number
          children?: number
          coach_run_on?: string | null
          country?: string
          created_at?: string
          created_by: string
          credit_cap?: number
          currency?: string
          cycle?: string
          cycle_anchor_date?: string | null
          cycle_anchor_income_id?: string | null
          cycle_mode?: string
          history_start?: string | null
          id?: string
          is_synthetic?: boolean
          kind?: string
          life_values?: NonNullable<Json>
          margin_pct?: number
          name?: string
          onboarded_at?: string | null
          updated_at?: string
        }
        Update: {
          adults?: number
          age_band?: string | null
          baseline_budget?: number
          children?: number
          coach_run_on?: string | null
          country?: string
          created_at?: string
          created_by?: string
          credit_cap?: number
          currency?: string
          cycle?: string
          cycle_anchor_date?: string | null
          cycle_anchor_income_id?: string | null
          cycle_mode?: string
          history_start?: string | null
          id?: string
          is_synthetic?: boolean
          kind?: string
          life_values?: NonNullable<Json>
          margin_pct?: number
          name?: string
          onboarded_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "households_cycle_anchor_income_id_fkey"
            columns: ["cycle_anchor_income_id"]
            isOneToOne: false
            referencedRelation: "incomes"
            referencedColumns: ["id"]
          },
        ]
      }
      incomes: {
        Row: {
          cadence: string
          created_at: string
          household_id: string
          id: string
          label: string
          monthly_amount: number
          native_amount: number | null
          owner_user_id: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cadence?: string
          created_at?: string
          household_id: string
          id?: string
          label: string
          monthly_amount?: number
          native_amount?: number | null
          owner_user_id?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          cadence?: string
          created_at?: string
          household_id?: string
          id?: string
          label?: string
          monthly_amount?: number
          native_amount?: number | null
          owner_user_id?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "incomes_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          created_by: string | null
          expense_id: string | null
          file_name: string | null
          household_id: string
          id: string
          mime_type: string | null
          path: string
          plan_id: string | null
          settlement_id: string | null
          size_bytes: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expense_id?: string | null
          file_name?: string | null
          household_id: string
          id?: string
          mime_type?: string | null
          path: string
          plan_id?: string | null
          settlement_id?: string | null
          size_bytes?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expense_id?: string | null
          file_name?: string | null
          household_id?: string
          id?: string
          mime_type?: string | null
          path?: string
          plan_id?: string | null
          settlement_id?: string | null
          size_bytes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: false
            referencedRelation: "fixed_expense_settlements"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_stages: {
        Row: {
          created_at: string
          created_by: string
          household_id: string
          id: string
          objective: string | null
          objective_config: NonNullable<Json>
          objective_type: string
          optional: boolean
          reached_at: string | null
          sort_order: number
          status: string
          template_key: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          household_id: string
          id?: string
          objective?: string | null
          objective_config?: NonNullable<Json>
          objective_type?: string
          optional?: boolean
          reached_at?: string | null
          sort_order?: number
          status?: string
          template_key?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          objective?: string | null
          objective_config?: NonNullable<Json>
          objective_type?: string
          optional?: boolean
          reached_at?: string | null
          sort_order?: number
          status?: string
          template_key?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "journey_stages_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_targets: {
        Row: {
          created_at: string
          created_by: string
          household_id: string
          id: string
          metric_key: string
          op: string
          reached_at: string | null
          sort_order: number
          status: string
          target_date: string | null
          target_value: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          household_id: string
          id?: string
          metric_key: string
          op?: string
          reached_at?: string | null
          sort_order?: number
          status?: string
          target_date?: string | null
          target_value: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          metric_key?: string
          op?: string
          reached_at?: string | null
          sort_order?: number
          status?: string
          target_date?: string | null
          target_value?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_targets_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_rules: {
        Row: {
          category: string
          created_at: string
          household_id: string
          id: string
          merchant_key: string
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          household_id: string
          id?: string
          merchant_key: string
          source?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          household_id?: string
          id?: string
          merchant_key?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_rules_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_log: {
        Row: {
          id: string
          kind: string
          payload_hash: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          kind: string
          payload_hash: string
          sent_at?: string
          user_id: string
        }
        Update: {
          id?: string
          kind?: string
          payload_hash?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_prefs: {
        Row: {
          baseline_warn: boolean
          email_enabled: boolean
          emergency_warn: boolean
          push_enabled: boolean
          updated_at: string
          user_id: string
          weekly_digest: boolean
        }
        ComputedFields: never
        Insert: {
          baseline_warn?: boolean
          email_enabled?: boolean
          emergency_warn?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id: string
          weekly_digest?: boolean
        }
        Update: {
          baseline_warn?: boolean
          email_enabled?: boolean
          emergency_warn?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
          weekly_digest?: boolean
        }
        Relationships: []
      }
      pending_transactions: {
        Row: {
          amount: number
          approved_expense_id: string | null
          bank_account_id: string | null
          batch_id: string | null
          created_at: string
          currency: string
          external_transaction_id: string | null
          household_id: string
          id: string
          kind: Database["public"]["Enums"]["entry_kind"]
          matched_expense_id: string | null
          merchant: string | null
          note: string | null
          occurred_at: string
          raw: NonNullable<Json>
          resolved_at: string | null
          resolved_by_user_id: string | null
          source: string
          status: string
          suggested_category: string
          suggested_labels: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          approved_expense_id?: string | null
          bank_account_id?: string | null
          batch_id?: string | null
          created_at?: string
          currency?: string
          external_transaction_id?: string | null
          household_id: string
          id?: string
          kind?: Database["public"]["Enums"]["entry_kind"]
          matched_expense_id?: string | null
          merchant?: string | null
          note?: string | null
          occurred_at: string
          raw?: NonNullable<Json>
          resolved_at?: string | null
          resolved_by_user_id?: string | null
          source: string
          status?: string
          suggested_category?: string
          suggested_labels?: string[]
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_expense_id?: string | null
          bank_account_id?: string | null
          batch_id?: string | null
          created_at?: string
          currency?: string
          external_transaction_id?: string | null
          household_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["entry_kind"]
          matched_expense_id?: string | null
          merchant?: string | null
          note?: string | null
          occurred_at?: string
          raw?: NonNullable<Json>
          resolved_at?: string | null
          resolved_by_user_id?: string | null
          source?: string
          status?: string
          suggested_category?: string
          suggested_labels?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pending_transactions_approved_expense_id_fkey"
            columns: ["approved_expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_transactions_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_transactions_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_transactions_matched_expense_id_fkey"
            columns: ["matched_expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          actual_amount: number | null
          amount: number
          bucket_id: string | null
          category: string | null
          created_at: string
          created_by: string | null
          direction: string
          done: boolean
          expense_id: string | null
          household_id: string
          id: string
          label: string
          month: string
          note: string | null
          recurrence: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_amount?: number | null
          amount: number
          bucket_id?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          direction?: string
          done?: boolean
          expense_id?: string | null
          household_id: string
          id?: string
          label: string
          month: string
          note?: string | null
          recurrence?: string
          updated_at?: string
        }
        Update: {
          actual_amount?: number | null
          amount?: number
          bucket_id?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          direction?: string
          done?: boolean
          expense_id?: string | null
          household_id?: string
          id?: string
          label?: string
          month?: string
          note?: string | null
          recurrence?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plans_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plans_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plans_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          is_synthetic: boolean
          tour_seen_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          is_synthetic?: boolean
          tour_seen_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          is_synthetic?: boolean
          tour_seen_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          household_id: string | null
          id: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          household_id?: string | null
          id?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          household_id?: string | null
          id?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_commitments: {
        Row: {
          baseline_monthly: number
          category: string
          created_at: string
          created_by: string | null
          cycle_start: string
          household_id: string
          id: string
          monthly_target: number
          resolved_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          baseline_monthly: number
          category: string
          created_at?: string
          created_by?: string | null
          cycle_start: string
          household_id: string
          id?: string
          monthly_target: number
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          baseline_monthly?: number
          category?: string
          created_at?: string
          created_by?: string | null
          cycle_start?: string
          household_id?: string
          id?: string
          monthly_target?: number
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "savings_commitments_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      synthetic_personas: {
        Row: {
          created_at: string
          email: string
          household_id: string | null
          id: string
          key: string
          label: string
          profile: NonNullable<Json>
          seeded_at: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          household_id?: string | null
          id?: string
          key: string
          label: string
          profile?: NonNullable<Json>
          seeded_at?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          household_id?: string | null
          id?: string
          key?: string
          label?: string
          profile?: NonNullable<Json>
          seeded_at?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "synthetic_personas_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      variable_estimates: {
        Row: {
          category: string | null
          created_at: string
          household_id: string
          id: string
          is_estimated: boolean
          label: string
          monthly_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          household_id: string
          id?: string
          is_estimated?: boolean
          label: string
          monthly_amount?: number
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          household_id?: string
          id?: string
          is_estimated?: boolean
          label?: string
          monthly_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "variable_estimates_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          consent: boolean
          consent_at: string
          created_at: string
          email: string
          email_norm: string | null
          id: string
          locale: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          consent_at?: string
          created_at?: string
          email: string
          email_norm?: never
          id?: string
          locale?: string | null
          source?: string
        }
        Update: {
          consent?: boolean
          consent_at?: string
          created_at?: string
          email?: string
          email_norm?: never
          id?: string
          locale?: string | null
          source?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      clear_household_history: {
        Args: { hh: string; p_owner: string }
        Returns: undefined
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      fund_deposit: {
        Args: {
          p_amount: number
          p_bucket: string
          p_household: string
          p_note?: string
          p_period?: string
          p_reason?: string
        }
        Returns: string
      }
      fund_transfer: {
        Args: {
          p_amount: number
          p_from_bucket: string
          p_household: string
          p_note?: string
          p_period?: string
          p_reason?: string
          p_to_bucket: string
        }
        Returns: string
      }
      fund_withdrawal: {
        Args: {
          p_amount: number
          p_bucket: string
          p_household: string
          p_note?: string
          p_period?: string
          p_reason?: string
        }
        Returns: string
      }
      join_waitlist: {
        Args: { p_email: string; p_locale?: string; p_source?: string }
        Returns: undefined
      }
      log_scheduled_debt_payment: {
        Args: {
          p_amount: number
          p_debt: string
          p_household: string
          p_period: string
        }
        Returns: string
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      recompute_household_baseline: {
        Args: { _household_id: string }
        Returns: undefined
      }
      redeem_beta_code: { Args: { p_code: string }; Returns: string }
      reset_household: {
        Args: { hh: string; p_owner: string }
        Returns: undefined
      }
      service_debt: {
        Args: {
          p_amount: number
          p_as_of?: string
          p_debt: string
          p_household: string
          p_new_installment?: number
          p_new_maturity?: string
          p_new_principal?: number
          p_note?: string
          p_period?: string
          p_reason?: string
          p_recompute_mode?: string
          p_source_bucket?: string
          p_source_type: string
        }
        Returns: string
      }
    }
    Enums: {
      bucket_kind: "savings" | "emergency" | "investment"
      bucket_target_type:
        | "pct_surplus"
        | "fixed_monthly"
        | "fixed_yearly"
        | "goal_by_date"
      entry_kind: "expense" | "income"
      expense_source:
        | "manual"
        | "ai_memo"
        | "ai_voice"
        | "statement"
        | "ai_photo"
        | "bank_sync"
        | "share"
        | "plan"
      import_status: "pending" | "parsed" | "approved" | "failed"
      member_role: "owner" | "member"
      movement_account_type: "cash" | "bucket" | "debt"
      movement_kind: "deposit" | "withdrawal" | "transfer" | "debt_payment"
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
      bucket_kind: ["savings", "emergency", "investment"],
      bucket_target_type: [
        "pct_surplus",
        "fixed_monthly",
        "fixed_yearly",
        "goal_by_date",
      ],
      entry_kind: ["expense", "income"],
      expense_source: [
        "manual",
        "ai_memo",
        "ai_voice",
        "statement",
        "ai_photo",
        "bank_sync",
        "share",
        "plan",
      ],
      import_status: ["pending", "parsed", "approved", "failed"],
      member_role: ["owner", "member"],
      movement_account_type: ["cash", "bucket", "debt"],
      movement_kind: ["deposit", "withdrawal", "transfer", "debt_payment"],
    },
  },
} as const
