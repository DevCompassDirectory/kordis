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
    PostgrestVersion: "17.2"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      access_tokens: {
        Row: {
          created_at: string
          created_by: string | null
          email: string | null
          expires_at: string | null
          failed_attempts: number
          id: string
          last_used_at: string | null
          org_id: string | null
          payload: Json | null
          purpose: string
          revoked_at: string | null
          subject_id: string | null
          token_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          expires_at?: string | null
          failed_attempts?: number
          id?: string
          last_used_at?: string | null
          org_id?: string | null
          payload?: Json | null
          purpose: string
          revoked_at?: string | null
          subject_id?: string | null
          token_hash: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          expires_at?: string | null
          failed_attempts?: number
          id?: string
          last_used_at?: string | null
          org_id?: string | null
          payload?: Json | null
          purpose?: string
          revoked_at?: string | null
          subject_id?: string | null
          token_hash?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "access_tokens_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_tokens_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_tokens_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_tokens_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      agreement_templates: {
        Row: {
          body_md: string
          clauses: NonNullable<Json>
          created_at: string
          id: string
          is_current: boolean
          key: string
          name: NonNullable<Json>
          source_note: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          body_md: string
          clauses: NonNullable<Json>
          created_at?: string
          id?: string
          is_current?: boolean
          key: string
          name: NonNullable<Json>
          source_note?: string | null
          version: string
        }
        Update: {
          body_md?: string
          clauses?: NonNullable<Json>
          created_at?: string
          id?: string
          is_current?: boolean
          key?: string
          name?: NonNullable<Json>
          source_note?: string | null
          version?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          description: string
          editable: boolean
          key: string
          max_value: number | null
          min_value: number | null
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description: string
          editable?: boolean
          key: string
          max_value?: number | null
          min_value?: number | null
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          description?: string
          editable?: boolean
          key?: string
          max_value?: number | null
          min_value?: number | null
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          id: number
          occurred_at: string
          org_id: string | null
          record_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          id?: number
          occurred_at?: string
          org_id?: string | null
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          id?: number
          occurred_at?: string
          org_id?: string | null
          record_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_blocks: {
        Row: {
          created_at: string
          ends_on: string
          hours: number | null
          id: string
          is_private: boolean
          profile_id: string
          reason: string | null
          starts_on: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on: string
          hours?: number | null
          id?: string
          is_private?: boolean
          profile_id: string
          reason?: string | null
          starts_on: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_on?: string
          hours?: number | null
          id?: string
          is_private?: boolean
          profile_id?: string
          reason?: string | null
          starts_on?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_blocks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_blocks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_rules: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          is_available: boolean
          profile_id: string
          starts_at: string | null
          updated_at: string
          valid_from: string
          valid_until: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          is_available?: boolean
          profile_id: string
          starts_at?: string | null
          updated_at?: string
          valid_from?: string
          valid_until?: string | null
          weekday: number
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          is_available?: boolean
          profile_id?: string
          starts_at?: string | null
          updated_at?: string
          valid_from?: string
          valid_until?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "availability_rules_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_rules_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_country_answers: {
        Row: {
          answered_at: string
          answered_by: string
          booking_id: string
          question_key: string
          value: boolean
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          answered_by: string
          booking_id: string
          question_key: string
          value: boolean
        }
        Update: {
          answered_at?: string
          answered_by?: string
          booking_id?: string
          question_key?: string
          value?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "booking_country_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_country_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_country_answers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_country_answers_question_key_fkey"
            columns: ["question_key"]
            isOneToOne: false
            referencedRelation: "country_questions"
            referencedColumns: ["key"]
          },
        ]
      }
      booking_country_items: {
        Row: {
          booking_id: string
          country_rule_id: string
          created_at: string
          due_on: string | null
          file_path: string | null
          id: string
          reference: string | null
          reminder_sent_at: string | null
          state: Database["public"]["Enums"]["foreign_item_state"]
          submitted_at: string | null
          updated_at: string
          country_item_state: string | null
        }
        ComputedFields: "country_item_state"
        Insert: {
          booking_id: string
          country_rule_id: string
          created_at?: string
          due_on?: string | null
          file_path?: string | null
          id?: string
          reference?: string | null
          reminder_sent_at?: string | null
          state?: Database["public"]["Enums"]["foreign_item_state"]
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string
          country_rule_id?: string
          created_at?: string
          due_on?: string | null
          file_path?: string | null
          id?: string
          reference?: string | null
          reminder_sent_at?: string | null
          state?: Database["public"]["Enums"]["foreign_item_state"]
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_country_items_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_country_items_country_rule_id_fkey"
            columns: ["country_rule_id"]
            isOneToOne: false
            referencedRelation: "country_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_messages: {
        Row: {
          body: string
          booking_id: string
          created_at: string
          id: string
          sender_profile_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          booking_id: string
          created_at?: string
          id?: string
          sender_profile_id: string
        }
        Update: {
          body?: string
          booking_id?: string
          created_at?: string
          id?: string
          sender_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_messages_sender_profile_id_fkey"
            columns: ["sender_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_messages_sender_profile_id_fkey"
            columns: ["sender_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_roles: {
        Row: {
          booking_id: string
          created_at: string
          project_role_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          project_role_id: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          project_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_roles_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_roles_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          archived_at: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by_side: string | null
          chain_kind: Database["public"]["Enums"]["chain_kind"]
          connection_id: string | null
          created_at: string
          crew_request_id: string | null
          decline_reason: string | null
          ends_on: string
          hiring_org_id: string
          id: string
          inquiry_response_id: string | null
          intake_confirmed_at: string | null
          intake_confirmed_id: string | null
          invite_email: string | null
          invite_message: string | null
          invite_name: string | null
          invited_at: string | null
          message_mailed_at: string | null
          offered_agreement_id: string | null
          offered_terms_set_id: string | null
          origin: string
          parent_booking_id: string | null
          project_id: string
          reminded_at: string | null
          responded_at: string | null
          response_deadline: string | null
          route: string
          standing_agreement_id: string | null
          starts_on: string
          state: Database["public"]["Enums"]["booking_state"]
          supervision: string | null
          supervision_checks: Json | null
          terms_confirmed_at: string | null
          terms_note: string | null
          terms_set_id: string | null
          updated_at: string
          work_country_code: string
          worker_org_id: string | null
          worker_profile_id: string | null
          applicable_country_rules: {
            activity: string | null
            applies_when: boolean | null
            certainty: string
            country_code: string
            created_at: string
            creates_item: boolean
            days_before_start: number | null
            description: NonNullable<Json>
            id: string
            is_required: boolean
            last_checked_at: string
            name: NonNullable<Json>
            portal_url: string | null
            question_key: string | null
            requirement_key: string
            responsible_party: string
            source_note: string
            source_url: string
            valid_from: string
            valid_until: string | null
            version: string
            worker_kind: string
          } | null
          booking_is_prepared: boolean | null
          booking_person_name: string | null
          booking_reminded_today: boolean | null
          country_items_of: Json | null
          job_hiring_people: {
            email: string
            org_id: string
            profile_id: string
          } | null
          join_project_documents: undefined | null
          leave_project_documents: undefined | null
          review_company_recipient: string | null
        }
        ComputedFields:
          | "applicable_country_rules"
          | "booking_is_prepared"
          | "booking_person_name"
          | "booking_reminded_today"
          | "country_items_of"
          | "job_hiring_people"
          | "join_project_documents"
          | "leave_project_documents"
          | "review_company_recipient"
        Insert: {
          archived_at?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by_side?: string | null
          chain_kind?: Database["public"]["Enums"]["chain_kind"]
          connection_id?: string | null
          created_at?: string
          crew_request_id?: string | null
          decline_reason?: string | null
          ends_on: string
          hiring_org_id: string
          id?: string
          inquiry_response_id?: string | null
          intake_confirmed_at?: string | null
          intake_confirmed_id?: string | null
          invite_email?: string | null
          invite_message?: string | null
          invite_name?: string | null
          invited_at?: string | null
          message_mailed_at?: string | null
          offered_agreement_id?: string | null
          offered_terms_set_id?: string | null
          origin?: string
          parent_booking_id?: string | null
          project_id: string
          reminded_at?: string | null
          responded_at?: string | null
          response_deadline?: string | null
          route?: string
          standing_agreement_id?: string | null
          starts_on: string
          state?: Database["public"]["Enums"]["booking_state"]
          supervision?: string | null
          supervision_checks?: Json | null
          terms_confirmed_at?: string | null
          terms_note?: string | null
          terms_set_id?: string | null
          updated_at?: string
          work_country_code?: string
          worker_org_id?: string | null
          worker_profile_id?: string | null
        }
        Update: {
          archived_at?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by_side?: string | null
          chain_kind?: Database["public"]["Enums"]["chain_kind"]
          connection_id?: string | null
          created_at?: string
          crew_request_id?: string | null
          decline_reason?: string | null
          ends_on?: string
          hiring_org_id?: string
          id?: string
          inquiry_response_id?: string | null
          intake_confirmed_at?: string | null
          intake_confirmed_id?: string | null
          invite_email?: string | null
          invite_message?: string | null
          invite_name?: string | null
          invited_at?: string | null
          message_mailed_at?: string | null
          offered_agreement_id?: string | null
          offered_terms_set_id?: string | null
          origin?: string
          parent_booking_id?: string | null
          project_id?: string
          reminded_at?: string | null
          responded_at?: string | null
          response_deadline?: string | null
          route?: string
          standing_agreement_id?: string | null
          starts_on?: string
          state?: Database["public"]["Enums"]["booking_state"]
          supervision?: string | null
          supervision_checks?: Json | null
          terms_confirmed_at?: string | null
          terms_note?: string | null
          terms_set_id?: string | null
          updated_at?: string
          work_country_code?: string
          worker_org_id?: string | null
          worker_profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_crew_request_id_fkey"
            columns: ["crew_request_id"]
            isOneToOne: false
            referencedRelation: "crew_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_inquiry_response_id_fkey"
            columns: ["inquiry_response_id"]
            isOneToOne: false
            referencedRelation: "inquiry_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_intake_confirmed_id_fkey"
            columns: ["intake_confirmed_id"]
            isOneToOne: false
            referencedRelation: "profile_intakes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_offered_agreement_id_fkey"
            columns: ["offered_agreement_id"]
            isOneToOne: false
            referencedRelation: "standing_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_offered_terms_set_id_fkey"
            columns: ["offered_terms_set_id"]
            isOneToOne: false
            referencedRelation: "terms_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_parent_booking_id_fkey"
            columns: ["parent_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_standing_agreement_id_fkey"
            columns: ["standing_agreement_id"]
            isOneToOne: false
            referencedRelation: "standing_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_terms_set_id_fkey"
            columns: ["terms_set_id"]
            isOneToOne: false
            referencedRelation: "terms_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_worker_org_id_fkey"
            columns: ["worker_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_worker_org_id_fkey"
            columns: ["worker_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_worker_profile_id_fkey"
            columns: ["worker_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_worker_profile_id_fkey"
            columns: ["worker_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_busy_times: {
        Row: {
          all_day: boolean
          ends_at: string
          id: number
          source_id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          ends_at: string
          id?: never
          source_id: string
          starts_at: string
        }
        Update: {
          all_day?: boolean
          ends_at?: string
          id?: never
          source_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_busy_times_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "calendar_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_source_addresses: {
        Row: {
          address_encrypted: string
          source_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_encrypted: string
          source_id: string
          updated_at?: string
        }
        Update: {
          address_encrypted?: string
          source_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_source_addresses_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: true
            referencedRelation: "calendar_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_sources: {
        Row: {
          counts: boolean
          created_at: string
          error_code: string | null
          error_since: string | null
          id: string
          last_fetched_at: string | null
          name: string
          profile_id: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          counts?: boolean
          created_at?: string
          error_code?: string | null
          error_since?: string | null
          id?: string
          last_fetched_at?: string | null
          name: string
          profile_id: string
          provider?: string
          updated_at?: string
        }
        Update: {
          counts?: boolean
          created_at?: string
          error_code?: string | null
          error_since?: string | null
          id?: string
          last_fetched_at?: string | null
          name?: string
          profile_id?: string
          provider?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_sources_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_sources_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_types: {
        Row: {
          description: Json | null
          group_key: string
          is_active: boolean
          key: string
          legal_note: Json | null
          legal_source_url: string | null
          name: NonNullable<Json>
          shows_hiring_notice: boolean
          sort_order: number
          typical_validity_months: number | null
        }
        ComputedFields: never
        Insert: {
          description?: Json | null
          group_key?: string
          is_active?: boolean
          key: string
          legal_note?: Json | null
          legal_source_url?: string | null
          name: NonNullable<Json>
          shows_hiring_notice?: boolean
          sort_order?: number
          typical_validity_months?: number | null
        }
        Update: {
          description?: Json | null
          group_key?: string
          is_active?: boolean
          key?: string
          legal_note?: Json | null
          legal_source_url?: string | null
          name?: NonNullable<Json>
          shows_hiring_notice?: boolean
          sort_order?: number
          typical_validity_months?: number | null
        }
        Relationships: []
      }
      checklist_question_hints: {
        Row: {
          help: NonNullable<Json>
          id: string
          question_id: string
          sector_key: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          help: NonNullable<Json>
          id?: string
          question_id: string
          sector_key: string
          sort_order?: number
        }
        Update: {
          help?: NonNullable<Json>
          id?: string
          question_id?: string
          sector_key?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "checklist_question_hints_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "checklist_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checklist_question_hints_sector_key_fkey"
            columns: ["sector_key"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["key"]
          },
        ]
      }
      checklist_questions: {
        Row: {
          allows_note: boolean
          checklist_version_id: string
          created_at: string
          help: Json | null
          id: string
          options: NonNullable<Json>
          question: NonNullable<Json>
          review_at_completion: boolean
          scope: string
          shows_fact: string | null
          sort_order: number
          viewpoint_key: string
          viewpoint_name: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          allows_note?: boolean
          checklist_version_id: string
          created_at?: string
          help?: Json | null
          id?: string
          options: NonNullable<Json>
          question: NonNullable<Json>
          review_at_completion?: boolean
          scope: string
          shows_fact?: string | null
          sort_order: number
          viewpoint_key: string
          viewpoint_name: NonNullable<Json>
        }
        Update: {
          allows_note?: boolean
          checklist_version_id?: string
          created_at?: string
          help?: Json | null
          id?: string
          options?: NonNullable<Json>
          question?: NonNullable<Json>
          review_at_completion?: boolean
          scope?: string
          shows_fact?: string | null
          sort_order?: number
          viewpoint_key?: string
          viewpoint_name?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "checklist_questions_checklist_version_id_fkey"
            columns: ["checklist_version_id"]
            isOneToOne: false
            referencedRelation: "checklist_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_versions: {
        Row: {
          created_at: string
          id: string
          is_current: boolean
          last_checked_at: string
          name: NonNullable<Json>
          published_at: string | null
          source_note: string
          source_url: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_current?: boolean
          last_checked_at: string
          name: NonNullable<Json>
          published_at?: string | null
          source_note: string
          source_url?: string | null
          version: string
        }
        Update: {
          created_at?: string
          id?: string
          is_current?: boolean
          last_checked_at?: string
          name?: NonNullable<Json>
          published_at?: string | null
          source_note?: string
          source_url?: string | null
          version?: string
        }
        Relationships: []
      }
      client_errors: {
        Row: {
          browser: string | null
          device: string | null
          id: number
          message: string
          occurred_at: string
          reference: string
          release: string | null
          route: string | null
          stack: string | null
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          device?: string | null
          id?: never
          message: string
          occurred_at?: string
          reference: string
          release?: string | null
          route?: string | null
          stack?: string | null
        }
        Update: {
          browser?: string | null
          device?: string | null
          id?: never
          message?: string
          occurred_at?: string
          reference?: string
          release?: string | null
          route?: string | null
          stack?: string | null
        }
        Relationships: []
      }
      connection_group_members: {
        Row: {
          connection_id: string
          group_id: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          group_id: string
        }
        Update: {
          connection_id?: string
          group_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "connection_group_members_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "connection_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      connection_groups: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connection_groups_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_groups_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      connection_notes: {
        Row: {
          connection_id: string
          is_favourite: boolean
          note: string | null
          org_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          is_favourite?: boolean
          note?: string | null
          org_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          connection_id?: string
          is_favourite?: boolean
          note?: string | null
          org_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "connection_notes_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_notes_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_notes_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          created_by: string | null
          ended_at: string | null
          ended_by_side: string | null
          hiring_org_id: string | null
          id: string
          initiated_by_side: string
          invite_email: string | null
          invite_name: string | null
          origin: string
          shares_passport: boolean
          shares_passport_changed_at: string | null
          state: Database["public"]["Enums"]["connection_state"]
          updated_at: string
          worker_org_id: string | null
          worker_profile_id: string | null
          notification_other_of_connection: string | null
        }
        ComputedFields: "notification_other_of_connection"
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_by_side?: string | null
          hiring_org_id?: string | null
          id?: string
          initiated_by_side: string
          invite_email?: string | null
          invite_name?: string | null
          origin?: string
          shares_passport?: boolean
          shares_passport_changed_at?: string | null
          state?: Database["public"]["Enums"]["connection_state"]
          updated_at?: string
          worker_org_id?: string | null
          worker_profile_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_by_side?: string | null
          hiring_org_id?: string | null
          id?: string
          initiated_by_side?: string
          invite_email?: string | null
          invite_name?: string | null
          origin?: string
          shares_passport?: boolean
          shares_passport_changed_at?: string | null
          state?: Database["public"]["Enums"]["connection_state"]
          updated_at?: string
          worker_org_id?: string | null
          worker_profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "connections_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_worker_org_id_fkey"
            columns: ["worker_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_worker_org_id_fkey"
            columns: ["worker_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_worker_profile_id_fkey"
            columns: ["worker_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_worker_profile_id_fkey"
            columns: ["worker_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          company_name: string | null
          created_at: string
          email: string
          handled_at: string | null
          id: string
          locale: string
          message: string
          name: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          email: string
          handled_at?: string | null
          id?: string
          locale?: string
          message: string
          name: string
          state?: string
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          email?: string
          handled_at?: string | null
          id?: string
          locale?: string
          message?: string
          name?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_reports: {
        Row: {
          answer: string | null
          answered_at: string | null
          answered_by: string | null
          country_code: string | null
          country_rule_id: string | null
          created_at: string
          email: string
          id: string
          kind: string
          message: string
          page: string | null
          profile_id: string | null
          source_url: string | null
          state: string
          subject: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          country_code?: string | null
          country_rule_id?: string | null
          created_at?: string
          email: string
          id?: string
          kind: string
          message: string
          page?: string | null
          profile_id?: string | null
          source_url?: string | null
          state?: string
          subject: string
          version?: string | null
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          country_code?: string | null
          country_rule_id?: string | null
          created_at?: string
          email?: string
          id?: string
          kind?: string
          message?: string
          page?: string | null
          profile_id?: string | null
          source_url?: string | null
          state?: string
          subject?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_reports_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_country_rule_id_fkey"
            columns: ["country_rule_id"]
            isOneToOne: false
            referencedRelation: "country_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_profile_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_profile_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_messages_sender_profile_id_fkey"
            columns: ["sender_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_messages_sender_profile_id_fkey"
            columns: ["sender_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_reads: {
        Row: {
          booking_id: string | null
          conversation_id: string | null
          id: string
          muted: boolean
          profile_id: string
          read_until: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          conversation_id?: string | null
          id?: string
          muted?: boolean
          profile_id: string
          read_until?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          conversation_id?: string | null
          id?: string
          muted?: boolean
          profile_id?: string
          read_until?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_reads_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_reads_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_reads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_reads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          last_message_at: string | null
          org_id: string
          profile_a: string | null
          profile_b: string | null
          project_id: string | null
          supplier_org_id: string | null
          worker_org_id: string | null
          worker_profile_id: string | null
          conversation_closed: string | null
          conversation_readers: string | null
        }
        ComputedFields: "conversation_closed" | "conversation_readers"
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          last_message_at?: string | null
          org_id: string
          profile_a?: string | null
          profile_b?: string | null
          project_id?: string | null
          supplier_org_id?: string | null
          worker_org_id?: string | null
          worker_profile_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          last_message_at?: string | null
          org_id?: string
          profile_a?: string | null
          profile_b?: string | null
          project_id?: string | null
          supplier_org_id?: string | null
          worker_org_id?: string | null
          worker_profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_profile_a_fkey"
            columns: ["profile_a"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_profile_a_fkey"
            columns: ["profile_a"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_profile_b_fkey"
            columns: ["profile_b"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_profile_b_fkey"
            columns: ["profile_b"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_worker_org_id_fkey"
            columns: ["worker_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_worker_org_id_fkey"
            columns: ["worker_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_worker_profile_id_fkey"
            columns: ["worker_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_worker_profile_id_fkey"
            columns: ["worker_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      core_tiers: {
        Row: {
          key: string
          max_people: number | null
          monthly_price_cents: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          key: string
          max_people?: number | null
          monthly_price_cents: number
          sort_order: number
        }
        Update: {
          key?: string
          max_people?: number | null
          monthly_price_cents?: number
          sort_order?: number
        }
        Relationships: []
      }
      country_questions: {
        Row: {
          country_code: string
          help: Json | null
          is_active: boolean
          key: string
          question: NonNullable<Json>
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          country_code: string
          help?: Json | null
          is_active?: boolean
          key: string
          question: NonNullable<Json>
          sort_order?: number
        }
        Update: {
          country_code?: string
          help?: Json | null
          is_active?: boolean
          key?: string
          question?: NonNullable<Json>
          sort_order?: number
        }
        Relationships: []
      }
      country_rules: {
        Row: {
          activity: string | null
          applies_when: boolean | null
          certainty: string
          country_code: string
          created_at: string
          creates_item: boolean
          days_before_start: number | null
          description: NonNullable<Json>
          id: string
          is_required: boolean
          last_checked_at: string
          name: NonNullable<Json>
          portal_url: string | null
          question_key: string | null
          requirement_key: string
          responsible_party: string
          source_note: string
          source_url: string
          valid_from: string
          valid_until: string | null
          version: string
          worker_kind: string
          country_rule_view: Json | null
        }
        ComputedFields: "country_rule_view"
        Insert: {
          activity?: string | null
          applies_when?: boolean | null
          certainty?: string
          country_code: string
          created_at?: string
          creates_item?: boolean
          days_before_start?: number | null
          description: NonNullable<Json>
          id?: string
          is_required?: boolean
          last_checked_at: string
          name: NonNullable<Json>
          portal_url?: string | null
          question_key?: string | null
          requirement_key: string
          responsible_party: string
          source_note: string
          source_url: string
          valid_from: string
          valid_until?: string | null
          version: string
          worker_kind: string
        }
        Update: {
          activity?: string | null
          applies_when?: boolean | null
          certainty?: string
          country_code?: string
          created_at?: string
          creates_item?: boolean
          days_before_start?: number | null
          description?: NonNullable<Json>
          id?: string
          is_required?: boolean
          last_checked_at?: string
          name?: NonNullable<Json>
          portal_url?: string | null
          question_key?: string | null
          requirement_key?: string
          responsible_party?: string
          source_note?: string
          source_url?: string
          valid_from?: string
          valid_until?: string | null
          version?: string
          worker_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_rules_question_key_fkey"
            columns: ["question_key"]
            isOneToOne: false
            referencedRelation: "country_questions"
            referencedColumns: ["key"]
          },
        ]
      }
      crew_agreement_proposals: {
        Row: {
          agreement_id: string
          created_at: string
          id: string
          proposal: NonNullable<Json>
          proposed_by: string | null
          side: string
        }
        ComputedFields: never
        Insert: {
          agreement_id: string
          created_at?: string
          id?: string
          proposal: NonNullable<Json>
          proposed_by?: string | null
          side: string
        }
        Update: {
          agreement_id?: string
          created_at?: string
          id?: string
          proposal?: NonNullable<Json>
          proposed_by?: string | null
          side?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_agreement_proposals_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "crew_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreement_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreement_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_agreement_rates: {
        Row: {
          agreement_id: string
          hours_per_day: number | null
          rate_cents: number
          rate_unit: string
          work_role_id: string
        }
        ComputedFields: never
        Insert: {
          agreement_id: string
          hours_per_day?: number | null
          rate_cents: number
          rate_unit: string
          work_role_id: string
        }
        Update: {
          agreement_id?: string
          hours_per_day?: number | null
          rate_cents?: number
          rate_unit?: string
          work_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_agreement_rates_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "crew_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreement_rates_work_role_id_fkey"
            columns: ["work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_agreements: {
        Row: {
          answered_at: string | null
          answered_by: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          created_by: string | null
          ended_at: string | null
          ended_by: string | null
          ended_from: string | null
          id: string
          note: string | null
          proposed_at: string
          state: string
          supersedes_id: string | null
          supplier_connection_id: string
          surcharge_evening_cents: number | null
          surcharge_evening_pct: number | null
          surcharge_evening_unit: string | null
          surcharge_holiday_cents: number | null
          surcharge_holiday_pct: number | null
          surcharge_holiday_unit: string | null
          surcharge_night_cents: number | null
          surcharge_night_pct: number | null
          surcharge_night_unit: string | null
          surcharge_weekend_cents: number | null
          surcharge_weekend_pct: number | null
          surcharge_weekend_unit: string | null
          updated_at: string
          valid_from: string
          valid_until: string
          crew_agreement_last_day: string | null
          crew_agreement_surcharges: Json | null
        }
        ComputedFields: "crew_agreement_last_day" | "crew_agreement_surcharges"
        Insert: {
          answered_at?: string | null
          answered_by?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_by?: string | null
          ended_from?: string | null
          id?: string
          note?: string | null
          proposed_at?: string
          state?: string
          supersedes_id?: string | null
          supplier_connection_id: string
          surcharge_evening_cents?: number | null
          surcharge_evening_pct?: number | null
          surcharge_evening_unit?: string | null
          surcharge_holiday_cents?: number | null
          surcharge_holiday_pct?: number | null
          surcharge_holiday_unit?: string | null
          surcharge_night_cents?: number | null
          surcharge_night_pct?: number | null
          surcharge_night_unit?: string | null
          surcharge_weekend_cents?: number | null
          surcharge_weekend_pct?: number | null
          surcharge_weekend_unit?: string | null
          updated_at?: string
          valid_from: string
          valid_until: string
        }
        Update: {
          answered_at?: string | null
          answered_by?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_by?: string | null
          ended_from?: string | null
          id?: string
          note?: string | null
          proposed_at?: string
          state?: string
          supersedes_id?: string | null
          supplier_connection_id?: string
          surcharge_evening_cents?: number | null
          surcharge_evening_pct?: number | null
          surcharge_evening_unit?: string | null
          surcharge_holiday_cents?: number | null
          surcharge_holiday_pct?: number | null
          surcharge_holiday_unit?: string | null
          surcharge_night_cents?: number | null
          surcharge_night_pct?: number | null
          surcharge_night_unit?: string | null
          surcharge_weekend_cents?: number | null
          surcharge_weekend_pct?: number | null
          surcharge_weekend_unit?: string | null
          updated_at?: string
          valid_from?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_agreements_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "crew_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_agreements_supplier_connection_id_fkey"
            columns: ["supplier_connection_id"]
            isOneToOne: false
            referencedRelation: "supplier_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_member_roles: {
        Row: {
          crew_member_id: string
          work_role_id: string
        }
        ComputedFields: never
        Insert: {
          crew_member_id: string
          work_role_id: string
        }
        Update: {
          crew_member_id?: string
          work_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_member_roles_crew_member_id_fkey"
            columns: ["crew_member_id"]
            isOneToOne: false
            referencedRelation: "crew_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_member_roles_work_role_id_fkey"
            columns: ["work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_members: {
        Row: {
          added_at: string
          added_by: string | null
          connection_id: string | null
          id: string
          org_id: string
          org_member_id: string | null
          removed_at: string | null
          removed_by: string | null
          share_with_clients: boolean
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          added_by?: string | null
          connection_id?: string | null
          id?: string
          org_id: string
          org_member_id?: string | null
          removed_at?: string | null
          removed_by?: string | null
          share_with_clients?: boolean
        }
        Update: {
          added_at?: string
          added_by?: string | null
          connection_id?: string | null
          id?: string
          org_id?: string
          org_member_id?: string | null
          removed_at?: string | null
          removed_by?: string | null
          share_with_clients?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "crew_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_org_member_id_fkey"
            columns: ["org_member_id"]
            isOneToOne: false
            referencedRelation: "org_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_request_slots: {
        Row: {
          booking_id: string | null
          crew_member_id: string | null
          crew_request_id: string
          hours_per_day: number | null
          id: string
          last_booking_id: string | null
          last_reason: string | null
          message: string | null
          org_member_id: string | null
          preferred_crew_member_id: string | null
          project_role_id: string
          rate_cents: number | null
          rate_unit: string | null
          return_note: string | null
          returned_crew_member_id: string | null
          shift_id: string
          state: string
          updated_at: string
          withdrawn_at: string | null
          withdrawn_by: string | null
          worker_state: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          crew_member_id?: string | null
          crew_request_id: string
          hours_per_day?: number | null
          id?: string
          last_booking_id?: string | null
          last_reason?: string | null
          message?: string | null
          org_member_id?: string | null
          preferred_crew_member_id?: string | null
          project_role_id: string
          rate_cents?: number | null
          rate_unit?: string | null
          return_note?: string | null
          returned_crew_member_id?: string | null
          shift_id: string
          state?: string
          updated_at?: string
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          worker_state?: string | null
        }
        Update: {
          booking_id?: string | null
          crew_member_id?: string | null
          crew_request_id?: string
          hours_per_day?: number | null
          id?: string
          last_booking_id?: string | null
          last_reason?: string | null
          message?: string | null
          org_member_id?: string | null
          preferred_crew_member_id?: string | null
          project_role_id?: string
          rate_cents?: number | null
          rate_unit?: string | null
          return_note?: string | null
          returned_crew_member_id?: string | null
          shift_id?: string
          state?: string
          updated_at?: string
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          worker_state?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crew_request_slots_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_crew_member_id_fkey"
            columns: ["crew_member_id"]
            isOneToOne: false
            referencedRelation: "crew_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_crew_request_id_fkey"
            columns: ["crew_request_id"]
            isOneToOne: false
            referencedRelation: "crew_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_last_booking_id_fkey"
            columns: ["last_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_org_member_id_fkey"
            columns: ["org_member_id"]
            isOneToOne: false
            referencedRelation: "org_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_preferred_crew_member_id_fkey"
            columns: ["preferred_crew_member_id"]
            isOneToOne: false
            referencedRelation: "crew_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_returned_crew_member_id_fkey"
            columns: ["returned_crew_member_id"]
            isOneToOne: false
            referencedRelation: "crew_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_withdrawn_by_fkey"
            columns: ["withdrawn_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_request_slots_withdrawn_by_fkey"
            columns: ["withdrawn_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_requests: {
        Row: {
          agreement_id: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          decline_message: string | null
          declined_at: string | null
          declined_by: string | null
          hiring_org_id: string
          id: string
          inquiry_id: string | null
          message: string | null
          names_asked_at: string | null
          names_given_at: string | null
          project_id: string
          reminded_at: string | null
          sent_at: string
          sent_by: string | null
          state: Database["public"]["Enums"]["crew_request_state"]
          supplier_connection_id: string
          supplier_org_id: string
          surcharges: Json | null
          updated_at: string
          viewed_at: string | null
          crew_request_word: string | null
        }
        ComputedFields: "crew_request_word"
        Insert: {
          agreement_id?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          decline_message?: string | null
          declined_at?: string | null
          declined_by?: string | null
          hiring_org_id: string
          id?: string
          inquiry_id?: string | null
          message?: string | null
          names_asked_at?: string | null
          names_given_at?: string | null
          project_id: string
          reminded_at?: string | null
          sent_at?: string
          sent_by?: string | null
          state?: Database["public"]["Enums"]["crew_request_state"]
          supplier_connection_id: string
          supplier_org_id: string
          surcharges?: Json | null
          updated_at?: string
          viewed_at?: string | null
        }
        Update: {
          agreement_id?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          decline_message?: string | null
          declined_at?: string | null
          declined_by?: string | null
          hiring_org_id?: string
          id?: string
          inquiry_id?: string | null
          message?: string | null
          names_asked_at?: string | null
          names_given_at?: string | null
          project_id?: string
          reminded_at?: string | null
          sent_at?: string
          sent_by?: string | null
          state?: Database["public"]["Enums"]["crew_request_state"]
          supplier_connection_id?: string
          supplier_org_id?: string
          surcharges?: Json | null
          updated_at?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crew_requests_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "crew_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_declined_by_fkey"
            columns: ["declined_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_declined_by_fkey"
            columns: ["declined_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_supplier_connection_id_fkey"
            columns: ["supplier_connection_id"]
            isOneToOne: false
            referencedRelation: "supplier_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_requests_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_role_links: {
        Row: {
          client_work_role_id: string
          set_by: string | null
          supplier_org_id: string
          supplier_work_role_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_work_role_id: string
          set_by?: string | null
          supplier_org_id: string
          supplier_work_role_id: string
          updated_at?: string
        }
        Update: {
          client_work_role_id?: string
          set_by?: string | null
          supplier_org_id?: string
          supplier_work_role_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_role_links_client_work_role_id_fkey"
            columns: ["client_work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_role_links_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_role_links_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_role_links_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_role_links_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_role_links_supplier_work_role_id_fkey"
            columns: ["supplier_work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          agreement_state: Database["public"]["Enums"]["agreement_state"] | null
          body_md: string | null
          booking_id: string | null
          created_at: string
          file_hash: string
          file_path: string
          generated_from_dossier_id: string | null
          id: string
          kind: string
          org_id: string
          project_id: string | null
          project_role_id: string | null
          requires_all_signatures: boolean
          signed_file_path: string | null
          standing_agreement_id: string | null
          state: Database["public"]["Enums"]["document_state"] | null
          template_id: string | null
          title: string
          updated_at: string
          uploaded_by: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          agreement_state?:
            | Database["public"]["Enums"]["agreement_state"]
            | null
          body_md?: string | null
          booking_id?: string | null
          created_at?: string
          file_hash: string
          file_path: string
          generated_from_dossier_id?: string | null
          id?: string
          kind: string
          org_id: string
          project_id?: string | null
          project_role_id?: string | null
          requires_all_signatures?: boolean
          signed_file_path?: string | null
          standing_agreement_id?: string | null
          state?: Database["public"]["Enums"]["document_state"] | null
          template_id?: string | null
          title: string
          updated_at?: string
          uploaded_by: string
          withdrawn_at?: string | null
        }
        Update: {
          agreement_state?:
            | Database["public"]["Enums"]["agreement_state"]
            | null
          body_md?: string | null
          booking_id?: string | null
          created_at?: string
          file_hash?: string
          file_path?: string
          generated_from_dossier_id?: string | null
          id?: string
          kind?: string
          org_id?: string
          project_id?: string | null
          project_role_id?: string | null
          requires_all_signatures?: boolean
          signed_file_path?: string | null
          standing_agreement_id?: string | null
          state?: Database["public"]["Enums"]["document_state"] | null
          template_id?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_generated_from_dossier_id_fkey"
            columns: ["generated_from_dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_standing_agreement_id_fkey"
            columns: ["standing_agreement_id"]
            isOneToOne: false
            referencedRelation: "standing_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "agreement_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_answers: {
        Row: {
          answered_at: string
          answered_by: string
          confirmed_at: string | null
          confirmed_how: string
          dossier_id: string
          facts_seen: Json | null
          id: string
          note: string | null
          project_role_id: string | null
          question_id: string
          role_answered_at: string | null
          role_answered_by: string | null
          role_values: Json | null
          source: string
          value: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          answered_by: string
          confirmed_at?: string | null
          confirmed_how?: string
          dossier_id: string
          facts_seen?: Json | null
          id?: string
          note?: string | null
          project_role_id?: string | null
          question_id: string
          role_answered_at?: string | null
          role_answered_by?: string | null
          role_values?: Json | null
          source: string
          value: string
        }
        Update: {
          answered_at?: string
          answered_by?: string
          confirmed_at?: string | null
          confirmed_how?: string
          dossier_id?: string
          facts_seen?: Json | null
          id?: string
          note?: string | null
          project_role_id?: string | null
          question_id?: string
          role_answered_at?: string | null
          role_answered_by?: string | null
          role_values?: Json | null
          source?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_answers_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_answers_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "checklist_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_answers_role_answered_by_fkey"
            columns: ["role_answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_answers_role_answered_by_fkey"
            columns: ["role_answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_decisions: {
        Row: {
          decided_at: string
          decided_by: string
          decision: string
          dossier_id: string
          id: string
          rationale: string
        }
        ComputedFields: never
        Insert: {
          decided_at?: string
          decided_by: string
          decision: string
          dossier_id: string
          id?: string
          rationale: string
        }
        Update: {
          decided_at?: string
          decided_by?: string
          decision?: string
          dossier_id?: string
          id?: string
          rationale?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_decisions_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_decisions_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_decisions_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_viewpoint_notes: {
        Row: {
          clause_text: string | null
          dossier_id: string
          include_clause: boolean
          note: string | null
          updated_at: string
          updated_by: string
          viewpoint_key: string
        }
        ComputedFields: never
        Insert: {
          clause_text?: string | null
          dossier_id: string
          include_clause?: boolean
          note?: string | null
          updated_at?: string
          updated_by: string
          viewpoint_key: string
        }
        Update: {
          clause_text?: string | null
          dossier_id?: string
          include_clause?: boolean
          note?: string | null
          updated_at?: string
          updated_by?: string
          viewpoint_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_viewpoint_notes_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_viewpoint_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_viewpoint_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dossiers: {
        Row: {
          answers_confirmed_at: string | null
          answers_confirmed_by: string | null
          booking_id: string
          checklist_version_id: string
          created_at: string
          id: string
          locked_at: string | null
          locked_by: string | null
          outcome: Database["public"]["Enums"]["dossier_outcome"] | null
          outcome_summary: Json | null
          role_answers_taken_at: string | null
          snapshot: Json | null
          snapshot_hash: string | null
          state: Database["public"]["Enums"]["dossier_state"]
          updated_at: string
          withdrawn_at: string | null
          withdrawn_by: string | null
          withdrawn_reason: string | null
        }
        ComputedFields: never
        Insert: {
          answers_confirmed_at?: string | null
          answers_confirmed_by?: string | null
          booking_id: string
          checklist_version_id: string
          created_at?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          outcome?: Database["public"]["Enums"]["dossier_outcome"] | null
          outcome_summary?: Json | null
          role_answers_taken_at?: string | null
          snapshot?: Json | null
          snapshot_hash?: string | null
          state?: Database["public"]["Enums"]["dossier_state"]
          updated_at?: string
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          withdrawn_reason?: string | null
        }
        Update: {
          answers_confirmed_at?: string | null
          answers_confirmed_by?: string | null
          booking_id?: string
          checklist_version_id?: string
          created_at?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          outcome?: Database["public"]["Enums"]["dossier_outcome"] | null
          outcome_summary?: Json | null
          role_answers_taken_at?: string | null
          snapshot?: Json | null
          snapshot_hash?: string | null
          state?: Database["public"]["Enums"]["dossier_state"]
          updated_at?: string
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dossiers_answers_confirmed_by_fkey"
            columns: ["answers_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_answers_confirmed_by_fkey"
            columns: ["answers_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_checklist_version_id_fkey"
            columns: ["checklist_version_id"]
            isOneToOne: false
            referencedRelation: "checklist_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_locked_by_fkey"
            columns: ["locked_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_locked_by_fkey"
            columns: ["locked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_withdrawn_by_fkey"
            columns: ["withdrawn_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossiers_withdrawn_by_fkey"
            columns: ["withdrawn_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      example_role_certificates: {
        Row: {
          example_key: string
          type_key: string
        }
        ComputedFields: never
        Insert: {
          example_key: string
          type_key: string
        }
        Update: {
          example_key?: string
          type_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "example_role_certificates_example_key_fkey"
            columns: ["example_key"]
            isOneToOne: false
            referencedRelation: "example_roles"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "example_role_certificates_type_key_fkey"
            columns: ["type_key"]
            isOneToOne: false
            referencedRelation: "certificate_types"
            referencedColumns: ["key"]
          },
        ]
      }
      example_roles: {
        Row: {
          is_active: boolean
          key: string
          name: NonNullable<Json>
          sector_key: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean
          key: string
          name: NonNullable<Json>
          sector_key: string
          sort_order?: number
        }
        Update: {
          is_active?: boolean
          key?: string
          name?: NonNullable<Json>
          sector_key?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "example_roles_sector_key_fkey"
            columns: ["sector_key"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["key"]
          },
        ]
      }
      inquiries: {
        Row: {
          answers_mailed_at: string | null
          closed_at: string | null
          created_at: string
          created_by: string
          feedback_by: string | null
          id: string
          message: string | null
          org_id: string
          per_shift: boolean
          project_id: string | null
          sent_at: string | null
          state: Database["public"]["Enums"]["inquiry_state"]
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers_mailed_at?: string | null
          closed_at?: string | null
          created_at?: string
          created_by: string
          feedback_by?: string | null
          id?: string
          message?: string | null
          org_id: string
          per_shift?: boolean
          project_id?: string | null
          sent_at?: string | null
          state?: Database["public"]["Enums"]["inquiry_state"]
          title?: string | null
          updated_at?: string
        }
        Update: {
          answers_mailed_at?: string | null
          closed_at?: string | null
          created_at?: string
          created_by?: string
          feedback_by?: string | null
          id?: string
          message?: string | null
          org_id?: string
          per_shift?: boolean
          project_id?: string | null
          sent_at?: string | null
          state?: Database["public"]["Enums"]["inquiry_state"]
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_items: {
        Row: {
          ends_on: string
          id: string
          inquiry_id: string
          places: number
          project_id: string
          project_role_id: string
          shift_id: string | null
          slot_count: number | null
          sort_order: number
          starts_on: string
          inquiry_item_span: Record<string, unknown> | null
          inquiry_item_view: Json | null
        }
        ComputedFields: "inquiry_item_span" | "inquiry_item_view"
        Insert: {
          ends_on: string
          id?: string
          inquiry_id: string
          places?: number
          project_id: string
          project_role_id: string
          shift_id?: string | null
          slot_count?: number | null
          sort_order?: number
          starts_on: string
        }
        Update: {
          ends_on?: string
          id?: string
          inquiry_id?: string
          places?: number
          project_id?: string
          project_role_id?: string
          shift_id?: string | null
          slot_count?: number | null
          sort_order?: number
          starts_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_items_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_recipients: {
        Row: {
          connection_id: string
          id: string
          inquiry_id: string
          reminded_at: string | null
          removed_at: string | null
          responded_at: string | null
          sent_at: string | null
          skipped_items: string[]
          viewed_at: string | null
          inquiry_for_recipient: Json | null
        }
        ComputedFields: "inquiry_for_recipient"
        Insert: {
          connection_id: string
          id?: string
          inquiry_id: string
          reminded_at?: string | null
          removed_at?: string | null
          responded_at?: string | null
          sent_at?: string | null
          skipped_items?: string[]
          viewed_at?: string | null
        }
        Update: {
          connection_id?: string
          id?: string
          inquiry_id?: string
          reminded_at?: string | null
          removed_at?: string | null
          responded_at?: string | null
          sent_at?: string | null
          skipped_items?: string[]
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_recipients_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_recipients_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_responses: {
        Row: {
          answer: string
          asked_again_at: string | null
          available_days: string[] | null
          changed_at: string | null
          decided_at: string | null
          decided_by: string | null
          ends_at: string | null
          id: string
          inquiry_item_id: string
          note: string | null
          outcome: string | null
          proposed_terms_set_id: string | null
          recipient_id: string
          responded_at: string
          standing_agreement_id: string | null
          starts_at: string | null
          terms_decided_at: string | null
          terms_decided_by: string | null
          terms_decision: string | null
          terms_note: string | null
          valid_until: string
          ask_answer_shows: boolean | null
          ask_response_askable: boolean | null
          inquiry_also_project: string | null
          inquiry_response_job: {
            archived_at: string | null
            cancel_reason: string | null
            cancelled_at: string | null
            cancelled_by_side: string | null
            chain_kind: Database["public"]["Enums"]["chain_kind"]
            connection_id: string | null
            created_at: string
            crew_request_id: string | null
            decline_reason: string | null
            ends_on: string
            hiring_org_id: string
            id: string
            inquiry_response_id: string | null
            intake_confirmed_at: string | null
            intake_confirmed_id: string | null
            invite_email: string | null
            invite_message: string | null
            invite_name: string | null
            invited_at: string | null
            message_mailed_at: string | null
            offered_agreement_id: string | null
            offered_terms_set_id: string | null
            origin: string
            parent_booking_id: string | null
            project_id: string
            reminded_at: string | null
            responded_at: string | null
            response_deadline: string | null
            route: string
            standing_agreement_id: string | null
            starts_on: string
            state: Database["public"]["Enums"]["booking_state"]
            supervision: string | null
            supervision_checks: Json | null
            terms_confirmed_at: string | null
            terms_note: string | null
            terms_set_id: string | null
            updated_at: string
            work_country_code: string
            worker_org_id: string | null
            worker_profile_id: string | null
          } | null
          inquiry_response_view: Json | null
          response_asked_again: boolean | null
          response_open: boolean | null
          response_placed: boolean | null
        }
        ComputedFields:
          | "ask_answer_shows"
          | "ask_response_askable"
          | "inquiry_also_project"
          | "inquiry_response_job"
          | "inquiry_response_view"
          | "response_asked_again"
          | "response_open"
          | "response_placed"
        Insert: {
          answer: string
          asked_again_at?: string | null
          available_days?: string[] | null
          changed_at?: string | null
          decided_at?: string | null
          decided_by?: string | null
          ends_at?: string | null
          id?: string
          inquiry_item_id: string
          note?: string | null
          outcome?: string | null
          proposed_terms_set_id?: string | null
          recipient_id: string
          responded_at?: string
          standing_agreement_id?: string | null
          starts_at?: string | null
          terms_decided_at?: string | null
          terms_decided_by?: string | null
          terms_decision?: string | null
          terms_note?: string | null
          valid_until: string
        }
        Update: {
          answer?: string
          asked_again_at?: string | null
          available_days?: string[] | null
          changed_at?: string | null
          decided_at?: string | null
          decided_by?: string | null
          ends_at?: string | null
          id?: string
          inquiry_item_id?: string
          note?: string | null
          outcome?: string | null
          proposed_terms_set_id?: string | null
          recipient_id?: string
          responded_at?: string
          standing_agreement_id?: string | null
          starts_at?: string | null
          terms_decided_at?: string | null
          terms_decided_by?: string | null
          terms_decision?: string | null
          terms_note?: string | null
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_responses_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_inquiry_item_id_fkey"
            columns: ["inquiry_item_id"]
            isOneToOne: false
            referencedRelation: "inquiry_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_proposed_terms_set_id_fkey"
            columns: ["proposed_terms_set_id"]
            isOneToOne: false
            referencedRelation: "terms_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "inquiry_recipients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_standing_agreement_id_fkey"
            columns: ["standing_agreement_id"]
            isOneToOne: false
            referencedRelation: "standing_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_terms_decided_by_fkey"
            columns: ["terms_decided_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_responses_terms_decided_by_fkey"
            columns: ["terms_decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_supplier_lines: {
        Row: {
          ask_names: boolean
          count: number
          id: string
          inquiry_id: string
          inquiry_item_id: string
          preferred: string[]
          supplier_connection_id: string
        }
        ComputedFields: never
        Insert: {
          ask_names?: boolean
          count: number
          id?: string
          inquiry_id: string
          inquiry_item_id: string
          preferred?: string[]
          supplier_connection_id: string
        }
        Update: {
          ask_names?: boolean
          count?: number
          id?: string
          inquiry_id?: string
          inquiry_item_id?: string
          preferred?: string[]
          supplier_connection_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_supplier_lines_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_supplier_lines_inquiry_item_id_fkey"
            columns: ["inquiry_item_id"]
            isOneToOne: false
            referencedRelation: "inquiry_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_supplier_lines_supplier_connection_id_fkey"
            columns: ["supplier_connection_id"]
            isOneToOne: false
            referencedRelation: "supplier_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_versions: {
        Row: {
          created_at: string
          id: string
          is_current: boolean
          last_checked_at: string
          published_at: string | null
          questions: NonNullable<Json>
          source_note: string | null
          source_url: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_current?: boolean
          last_checked_at: string
          published_at?: string | null
          questions: NonNullable<Json>
          source_note?: string | null
          source_url?: string | null
          version: string
        }
        Update: {
          created_at?: string
          id?: string
          is_current?: boolean
          last_checked_at?: string
          published_at?: string | null
          questions?: NonNullable<Json>
          source_note?: string | null
          source_url?: string | null
          version?: string
        }
        Relationships: []
      }
      kordis_admins: {
        Row: {
          added_at: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          profile_id: string
        }
        Update: {
          added_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kordis_admins_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kordis_admins_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          document_key: string
          id: string
          ip_address: unknown
          org_id: string | null
          profile_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          document_key: string
          id?: string
          ip_address?: unknown
          org_id?: string | null
          profile_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          document_key?: string
          id?: string
          ip_address?: unknown
          org_id?: string | null
          profile_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_acceptances_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_acceptances_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_acceptances_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_acceptances_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_thresholds: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          key: string
          last_checked_at: string
          source_note: string
          source_url: string | null
          unit: string
          valid_from: string
          valid_until: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          key: string
          last_checked_at: string
          source_note: string
          source_url?: string | null
          unit?: string
          valid_from: string
          valid_until?: string | null
          version: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          key?: string
          last_checked_at?: string
          source_note?: string
          source_url?: string | null
          unit?: string
          valid_from?: string
          valid_until?: string | null
          version?: string
        }
        Relationships: []
      }
      mail_log: {
        Row: {
          created_at: string
          error: string | null
          id: string
          is_reminder: boolean
          kind: string
          profile_id: string | null
          provider_id: string | null
          status: string
          subject_id: string | null
          subject_table: string | null
          to_email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          is_reminder?: boolean
          kind: string
          profile_id?: string | null
          provider_id?: string | null
          status?: string
          subject_id?: string | null
          subject_table?: string | null
          to_email: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          is_reminder?: boolean
          kind?: string
          profile_id?: string | null
          provider_id?: string | null
          status?: string
          subject_id?: string | null
          subject_table?: string | null
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "mail_log_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mail_log_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_rates: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          org_id: string
          org_member_id: string
          rate_cents: number
          valid_from: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          org_id: string
          org_member_id: string
          rate_cents: number
          valid_from: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          org_id?: string
          org_member_id?: string
          rate_cents?: number
          valid_from?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_rates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_rates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_rates_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_rates_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_rates_org_member_id_fkey"
            columns: ["org_member_id"]
            isOneToOne: false
            referencedRelation: "org_members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_work_roles: {
        Row: {
          created_at: string
          org_id: string
          org_member_id: string
          work_role_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          org_id: string
          org_member_id: string
          work_role_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          org_member_id?: string
          work_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_work_roles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_work_roles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_work_roles_org_member_id_fkey"
            columns: ["org_member_id"]
            isOneToOne: false
            referencedRelation: "org_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_work_roles_work_role_id_fkey"
            columns: ["work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          description: Json | null
          is_available: boolean
          is_public: boolean
          key: string
          monthly_price_cents: number
          name: NonNullable<Json>
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description?: Json | null
          is_available?: boolean
          is_public?: boolean
          key: string
          monthly_price_cents: number
          name: NonNullable<Json>
          sort_order?: number
        }
        Update: {
          description?: Json | null
          is_available?: boolean
          is_public?: boolean
          key?: string
          monthly_price_cents?: number
          name?: NonNullable<Json>
          sort_order?: number
        }
        Relationships: []
      }
      newsletter_subscriptions: {
        Row: {
          confirmed_at: string | null
          confirmed_ip: unknown
          created_at: string
          email: string
          id: string
          locale: string
          requested_at: string
          source: string
          unsubscribed_at: string | null
          updated_at: string
          newsletter_state: string | null
        }
        ComputedFields: "newsletter_state"
        Insert: {
          confirmed_at?: string | null
          confirmed_ip?: unknown
          created_at?: string
          email: string
          id?: string
          locale?: string
          requested_at?: string
          source?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          confirmed_at?: string | null
          confirmed_ip?: unknown
          created_at?: string
          email?: string
          id?: string
          locale?: string
          requested_at?: string
          source?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          by_email: boolean
          kind: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          by_email?: boolean
          kind: string
          profile_id: string
        }
        Update: {
          by_email?: boolean
          kind?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          detail_id: string | null
          emailed_at: string | null
          id: string
          is_deadline: boolean
          kind: string
          org_id: string | null
          profile_id: string
          read_at: string | null
          reminder_day: string | null
          subject_id: string | null
          subject_table: string | null
          crew_job_of_notification: string | null
          crew_staff_project: string | null
          notification_group_of: string | null
          notification_item: Json | null
          notification_item_before_planning: Json | null
          notification_item_planning: Json | null
          notification_item_without_ask: Json | null
          notification_item_without_crew_dates: Json | null
          notification_item_without_crew_jobs: Json | null
          notification_item_without_inquiry_team: Json | null
          notification_item_without_removed: Json | null
          notification_supplier_side: boolean | null
        }
        ComputedFields:
          | "crew_job_of_notification"
          | "crew_staff_project"
          | "notification_group_of"
          | "notification_item"
          | "notification_item_before_planning"
          | "notification_item_planning"
          | "notification_item_without_ask"
          | "notification_item_without_crew_dates"
          | "notification_item_without_crew_jobs"
          | "notification_item_without_inquiry_team"
          | "notification_item_without_removed"
          | "notification_supplier_side"
        Insert: {
          created_at?: string
          detail_id?: string | null
          emailed_at?: string | null
          id?: string
          is_deadline?: boolean
          kind: string
          org_id?: string | null
          profile_id: string
          read_at?: string | null
          reminder_day?: string | null
          subject_id?: string | null
          subject_table?: string | null
        }
        Update: {
          created_at?: string
          detail_id?: string | null
          emailed_at?: string | null
          id?: string
          is_deadline?: boolean
          kind?: string
          org_id?: string | null
          profile_id?: string
          read_at?: string | null
          reminder_day?: string | null
          subject_id?: string | null
          subject_table?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      org_entitlements: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          module_key: string
          org_id: string
          source: string
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          module_key: string
          org_id: string
          source?: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          module_key?: string
          org_id?: string
          source?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_entitlements_module_key_fkey"
            columns: ["module_key"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "org_entitlements_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_entitlements_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_insurances: {
        Row: {
          archived_at: string | null
          created_at: string
          file_path: string | null
          id: string
          insured_amount_cents: number | null
          insurer: string | null
          kind: string
          org_id: string
          policy_number: string | null
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          file_path?: string | null
          id?: string
          insured_amount_cents?: number | null
          insurer?: string | null
          kind: string
          org_id: string
          policy_number?: string | null
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          file_path?: string | null
          id?: string
          insured_amount_cents?: number | null
          insurer?: string | null
          kind?: string
          org_id?: string
          policy_number?: string | null
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_insurances_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_insurances_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_members: {
        Row: {
          created_at: string
          id: string
          invited_at: string | null
          is_active: boolean
          joined_at: string | null
          org_id: string
          profile_id: string
          role: Database["public"]["Enums"]["org_role"]
          shares_passport: boolean
          shares_passport_changed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invited_at?: string | null
          is_active?: boolean
          joined_at?: string | null
          org_id: string
          profile_id: string
          role: Database["public"]["Enums"]["org_role"]
          shares_passport?: boolean
          shares_passport_changed_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_at?: string | null
          is_active?: boolean
          joined_at?: string | null
          org_id?: string
          profile_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          shares_passport?: boolean
          shares_passport_changed_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address_line: string | null
          business_email: string | null
          business_phone: string | null
          can_host_projects: boolean
          can_supply_crew: boolean
          city: string | null
          country_code: string
          created_at: string
          crew_supply_since: string | null
          free_dossiers_used: number
          id: string
          kind: Database["public"]["Enums"]["org_kind"]
          legal_name: string | null
          lending_status: string
          name: string
          postal_code: string | null
          registration_checked_at: string | null
          registration_kind: string
          registration_number: string | null
          registration_verified_at: string | null
          sector_key: string
          signer_name: string | null
          signer_title: string | null
          trade_name: string | null
          trade_register_number: string | null
          updated_at: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          address_line?: string | null
          business_email?: string | null
          business_phone?: string | null
          can_host_projects?: boolean
          can_supply_crew?: boolean
          city?: string | null
          country_code?: string
          created_at?: string
          crew_supply_since?: string | null
          free_dossiers_used?: number
          id?: string
          kind?: Database["public"]["Enums"]["org_kind"]
          legal_name?: string | null
          lending_status?: string
          name: string
          postal_code?: string | null
          registration_checked_at?: string | null
          registration_kind?: string
          registration_number?: string | null
          registration_verified_at?: string | null
          sector_key?: string
          signer_name?: string | null
          signer_title?: string | null
          trade_name?: string | null
          trade_register_number?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          address_line?: string | null
          business_email?: string | null
          business_phone?: string | null
          can_host_projects?: boolean
          can_supply_crew?: boolean
          city?: string | null
          country_code?: string
          created_at?: string
          crew_supply_since?: string | null
          free_dossiers_used?: number
          id?: string
          kind?: Database["public"]["Enums"]["org_kind"]
          legal_name?: string | null
          lending_status?: string
          name?: string
          postal_code?: string | null
          registration_checked_at?: string | null
          registration_kind?: string
          registration_number?: string | null
          registration_verified_at?: string | null
          sector_key?: string
          signer_name?: string | null
          signer_title?: string | null
          trade_name?: string | null
          trade_register_number?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_sector_key_fkey"
            columns: ["sector_key"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["key"]
          },
        ]
      }
      own_terms: {
        Row: {
          archived_at: string | null
          created_at: string
          id: string
          name: string
          org_id: string
          terms_set_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          id?: string
          name: string
          org_id: string
          terms_set_id: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          terms_set_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "own_terms_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "own_terms_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "own_terms_terms_set_id_fkey"
            columns: ["terms_set_id"]
            isOneToOne: false
            referencedRelation: "terms_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          cta: string | null
          device: string
          entry: boolean
          id: number
          path: string
          referrer_host: string | null
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          cta?: string | null
          device: string
          entry?: boolean
          id?: never
          path: string
          referrer_host?: string | null
          viewed_at?: string
        }
        Update: {
          cta?: string | null
          device?: string
          entry?: boolean
          id?: never
          path?: string
          referrer_host?: string | null
          viewed_at?: string
        }
        Relationships: []
      }
      pilot_applications: {
        Row: {
          company_name: string | null
          created_at: string
          email: string
          handled_at: string | null
          handled_note: string | null
          hires_per_year: string | null
          id: string
          invite_token_id: string | null
          locale: string
          message: string | null
          name: string
          party_kind: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          email: string
          handled_at?: string | null
          handled_note?: string | null
          hires_per_year?: string | null
          id?: string
          invite_token_id?: string | null
          locale?: string
          message?: string | null
          name: string
          party_kind: string
          state?: string
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          email?: string
          handled_at?: string | null
          handled_note?: string | null
          hires_per_year?: string | null
          id?: string
          invite_token_id?: string | null
          locale?: string
          message?: string | null
          name?: string
          party_kind?: string
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pilot_applications_invite_token_id_fkey"
            columns: ["invite_token_id"]
            isOneToOne: false
            referencedRelation: "access_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_certificates: {
        Row: {
          archived_at: string | null
          certificate_number: string | null
          created_at: string
          custom_name: string | null
          file_path: string | null
          id: string
          issued_on: string | null
          issuer_name: string | null
          profile_id: string
          reminder_sent_at: string | null
          type_key: string
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          certificate_number?: string | null
          created_at?: string
          custom_name?: string | null
          file_path?: string | null
          id?: string
          issued_on?: string | null
          issuer_name?: string | null
          profile_id: string
          reminder_sent_at?: string | null
          type_key: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          archived_at?: string | null
          certificate_number?: string | null
          created_at?: string
          custom_name?: string | null
          file_path?: string | null
          id?: string
          issued_on?: string | null
          issuer_name?: string | null
          profile_id?: string
          reminder_sent_at?: string | null
          type_key?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_certificates_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_certificates_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_certificates_type_key_fkey"
            columns: ["type_key"]
            isOneToOne: false
            referencedRelation: "certificate_types"
            referencedColumns: ["key"]
          },
        ]
      }
      profile_intakes: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          filled_at: string
          id: string
          intake_version_id: string
          profile_id: string
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          filled_at?: string
          id?: string
          intake_version_id: string
          profile_id: string
          valid_until: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          filled_at?: string
          id?: string
          intake_version_id?: string
          profile_id?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_intakes_intake_version_id_fkey"
            columns: ["intake_version_id"]
            isOneToOne: false
            referencedRelation: "intake_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_intakes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_intakes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          busy_from_hours: number
          created_at: string
          date_of_birth: string | null
          deleted_at: string | null
          deletion_due_at: string | null
          deletion_finished_at: string | null
          deletion_login_closed_at: string | null
          deletion_mail_to: string | null
          deletion_requested_at: string | null
          email: string
          first_name: string
          hold_days: number
          id: string
          is_available_for_work: boolean
          last_name: string
          locale: string
          nationality: string | null
          phone: string | null
          show_reviews: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          busy_from_hours?: number
          created_at?: string
          date_of_birth?: string | null
          deleted_at?: string | null
          deletion_due_at?: string | null
          deletion_finished_at?: string | null
          deletion_login_closed_at?: string | null
          deletion_mail_to?: string | null
          deletion_requested_at?: string | null
          email: string
          first_name: string
          hold_days?: number
          id: string
          is_available_for_work?: boolean
          last_name: string
          locale?: string
          nationality?: string | null
          phone?: string | null
          show_reviews?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          busy_from_hours?: number
          created_at?: string
          date_of_birth?: string | null
          deleted_at?: string | null
          deletion_due_at?: string | null
          deletion_finished_at?: string | null
          deletion_login_closed_at?: string | null
          deletion_mail_to?: string | null
          deletion_requested_at?: string | null
          email?: string
          first_name?: string
          hold_days?: number
          id?: string
          is_available_for_work?: boolean
          last_name?: string
          locale?: string
          nationality?: string | null
          phone?: string | null
          show_reviews?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      project_budgets: {
        Row: {
          amount_cents: number
          project_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          project_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount_cents?: number
          project_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_budgets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_budgets_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_budgets_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_leads: {
        Row: {
          created_at: string
          profile_id: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          profile_id: string
          project_id: string
        }
        Update: {
          created_at?: string
          profile_id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_leads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_leads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_leads_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_role_answers: {
        Row: {
          answered_at: string
          answered_by: string
          id: string
          is_proposal: boolean
          note: string | null
          project_role_id: string
          question_id: string
          value: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          answered_by: string
          id?: string
          is_proposal?: boolean
          note?: string | null
          project_role_id: string
          question_id: string
          value: string
        }
        Update: {
          answered_at?: string
          answered_by?: string
          id?: string
          is_proposal?: boolean
          note?: string | null
          project_role_id?: string
          question_id?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_role_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_role_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_role_answers_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_role_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "checklist_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_role_certificates: {
        Row: {
          added_by: string | null
          created_at: string
          custom_name: string | null
          id: string
          project_role_id: string
          type_key: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          custom_name?: string | null
          id?: string
          project_role_id: string
          type_key: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          custom_name?: string | null
          id?: string
          project_role_id?: string
          type_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_role_certificates_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_role_certificates_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_role_certificates_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_role_certificates_type_key_fkey"
            columns: ["type_key"]
            isOneToOne: false
            referencedRelation: "certificate_types"
            referencedColumns: ["key"]
          },
        ]
      }
      project_roles: {
        Row: {
          archived_at: string | null
          checklist_version_id: string
          created_at: string
          ends_on: string
          headcount: number
          hiring_org_id: string
          id: string
          name: string
          project_id: string
          starts_on: string
          updated_at: string
          work_country_code: string
          work_role_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          checklist_version_id: string
          created_at?: string
          ends_on: string
          headcount?: number
          hiring_org_id: string
          id?: string
          name: string
          project_id: string
          starts_on: string
          updated_at?: string
          work_country_code?: string
          work_role_id: string
        }
        Update: {
          archived_at?: string | null
          checklist_version_id?: string
          created_at?: string
          ends_on?: string
          headcount?: number
          hiring_org_id?: string
          id?: string
          name?: string
          project_id?: string
          starts_on?: string
          updated_at?: string
          work_country_code?: string
          work_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_roles_checklist_version_id_fkey"
            columns: ["checklist_version_id"]
            isOneToOne: false
            referencedRelation: "checklist_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_roles_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_roles_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_roles_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_roles_work_role_id_fkey"
            columns: ["work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_site_details: {
        Row: {
          address: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          parking: string | null
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          parking?: string | null
          project_id: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          parking?: string | null
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_site_details_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          archived_at: string | null
          city: string | null
          client_confirmed_at: string | null
          client_confirmed_by: string | null
          client_name: string | null
          country_code: string
          created_at: string
          ends_on: string
          id: string
          is_auto_created: boolean
          location_name: string | null
          name: string
          org_id: string
          planning_confirmed_at: string | null
          planning_confirmed_by: string | null
          reference: string | null
          starts_on: string
          updated_at: string
          inquiry_shift_project: Json | null
          project_contact: Json | null
        }
        ComputedFields: "inquiry_shift_project" | "project_contact"
        Insert: {
          archived_at?: string | null
          city?: string | null
          client_confirmed_at?: string | null
          client_confirmed_by?: string | null
          client_name?: string | null
          country_code?: string
          created_at?: string
          ends_on: string
          id?: string
          is_auto_created?: boolean
          location_name?: string | null
          name: string
          org_id: string
          planning_confirmed_at?: string | null
          planning_confirmed_by?: string | null
          reference?: string | null
          starts_on: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          city?: string | null
          client_confirmed_at?: string | null
          client_confirmed_by?: string | null
          client_name?: string | null
          country_code?: string
          created_at?: string
          ends_on?: string
          id?: string
          is_auto_created?: boolean
          location_name?: string | null
          name?: string
          org_id?: string
          planning_confirmed_at?: string | null
          planning_confirmed_by?: string | null
          reference?: string | null
          starts_on?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_confirmed_by_fkey"
            columns: ["client_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_client_confirmed_by_fkey"
            columns: ["client_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_planning_confirmed_by_fkey"
            columns: ["planning_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_planning_confirmed_by_fkey"
            columns: ["planning_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_holidays: {
        Row: {
          country_code: string
          day: string
          name: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string
          day: string
          name: string
        }
        Update: {
          country_code?: string
          day?: string
          name?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action: string
          hits: number
          key_hash: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action: string
          hits?: number
          key_hash: string
          window_start: string
        }
        Update: {
          action?: string
          hits?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      replacement_proposal_places: {
        Row: {
          assignment_id: string
          proposal_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          proposal_id: string
        }
        Update: {
          assignment_id?: string
          proposal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "replacement_proposal_places_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "shift_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposal_places_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "replacement_proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      replacement_proposals: {
        Row: {
          booking_id: string
          connection_id: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          email: string
          id: string
          name: string
          parent_booking_id: string | null
          project_id: string
          proposed_by: string | null
          state: string
          reads_replacement: boolean | null
        }
        ComputedFields: "reads_replacement"
        Insert: {
          booking_id: string
          connection_id?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          email: string
          id?: string
          name: string
          parent_booking_id?: string | null
          project_id: string
          proposed_by?: string | null
          state?: string
        }
        Update: {
          booking_id?: string
          connection_id?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          email?: string
          id?: string
          name?: string
          parent_booking_id?: string | null
          project_id?: string
          proposed_by?: string | null
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "replacement_proposals_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_parent_booking_id_fkey"
            columns: ["parent_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replacement_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_answers: {
        Row: {
          choice: string
          part: string
          review_id: string
          side: string
        }
        ComputedFields: never
        Insert: {
          choice: string
          part: string
          review_id: string
          side: string
        }
        Update: {
          choice?: string
          part?: string
          review_id?: string
          side?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_answers_review_id_side_fkey"
            columns: ["review_id", "side"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id", "side"]
          },
        ]
      }
      reviews: {
        Row: {
          booking_id: string
          id: string
          note: string | null
          side: string
          submitted_at: string
          submitted_by: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          id?: string
          note?: string | null
          side: string
          submitted_at?: string
          submitted_by?: string | null
        }
        Update: {
          booking_id?: string
          id?: string
          note?: string | null
          side?: string
          submitted_at?: string
          submitted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sectors: {
        Row: {
          is_active: boolean
          key: string
          name: NonNullable<Json>
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean
          key: string
          name: NonNullable<Json>
          sort_order?: number
        }
        Update: {
          is_active?: boolean
          key?: string
          name?: NonNullable<Json>
          sort_order?: number
        }
        Relationships: []
      }
      shift_assignments: {
        Row: {
          booking_id: string | null
          chosen_at: string | null
          confirmed_at: string | null
          created_at: string
          created_by: string | null
          crew_request_slot_id: string | null
          ends_at: string | null
          id: string
          kind: string
          org_member_id: string | null
          project_role_id: string
          shift_id: string
          signed_off_at: string | null
          starts_at: string | null
          state: string
          updated_at: string
          assignment_clash: Json | null
          assignment_ends: string | null
          assignment_occupies: boolean | null
          assignment_offer_ends: string | null
          assignment_offer_starts: string | null
          assignment_profile: string | null
          assignment_starts: string | null
          assignment_state: string | null
          is_my_assignment: boolean | null
          worker_shift_clash: Json | null
        }
        ComputedFields:
          | "assignment_clash"
          | "assignment_ends"
          | "assignment_occupies"
          | "assignment_offer_ends"
          | "assignment_offer_starts"
          | "assignment_profile"
          | "assignment_starts"
          | "assignment_state"
          | "is_my_assignment"
          | "worker_shift_clash"
        Insert: {
          booking_id?: string | null
          chosen_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          created_by?: string | null
          crew_request_slot_id?: string | null
          ends_at?: string | null
          id?: string
          kind: string
          org_member_id?: string | null
          project_role_id: string
          shift_id: string
          signed_off_at?: string | null
          starts_at?: string | null
          state: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          chosen_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          created_by?: string | null
          crew_request_slot_id?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          org_member_id?: string | null
          project_role_id?: string
          shift_id?: string
          signed_off_at?: string | null
          starts_at?: string | null
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_assignments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_crew_slot"
            columns: ["crew_request_slot_id"]
            isOneToOne: false
            referencedRelation: "crew_request_slots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_org_member_id_fkey"
            columns: ["org_member_id"]
            isOneToOne: false
            referencedRelation: "org_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_needs: {
        Row: {
          headcount: number
          project_role_id: string
          shift_id: string
        }
        ComputedFields: never
        Insert: {
          headcount: number
          project_role_id: string
          shift_id: string
        }
        Update: {
          headcount?: number
          project_role_id?: string
          shift_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_needs_project_role_id_fkey"
            columns: ["project_role_id"]
            isOneToOne: false
            referencedRelation: "project_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_needs_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_proposal_lines: {
        Row: {
          assignment_id: string | null
          day: string | null
          ends_at: string | null
          id: string
          kind: string
          proposal_id: string
          shift_id: string | null
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          day?: string | null
          ends_at?: string | null
          id?: string
          kind: string
          proposal_id: string
          shift_id?: string | null
          starts_at?: string | null
        }
        Update: {
          assignment_id?: string | null
          day?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          proposal_id?: string
          shift_id?: string | null
          starts_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shift_proposal_lines_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "shift_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_proposal_lines_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "shift_proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_proposal_lines_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_proposals: {
        Row: {
          answered_at: string | null
          answered_by: string | null
          booking_id: string
          created_at: string
          id: string
          proposed_by: string | null
          side: string
          state: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          answered_by?: string | null
          booking_id: string
          created_at?: string
          id?: string
          proposed_by?: string | null
          side: string
          state?: string
        }
        Update: {
          answered_at?: string | null
          answered_by?: string | null
          booking_id?: string
          created_at?: string
          id?: string
          proposed_by?: string | null
          side?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_proposals_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_proposals_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_proposals_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shifts: {
        Row: {
          created_at: string
          created_by: string | null
          day: string
          ends_at: string
          id: string
          name: string
          org_id: string
          project_id: string
          removed_at: string | null
          starts_at: string
          updated_at: string
          shift_mail_line: Json | null
        }
        ComputedFields: "shift_mail_line"
        Insert: {
          created_at?: string
          created_by?: string | null
          day: string
          ends_at: string
          id?: string
          name: string
          org_id: string
          project_id: string
          removed_at?: string | null
          starts_at: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          day?: string
          ends_at?: string
          id?: string
          name?: string
          org_id?: string
          project_id?: string
          removed_at?: string | null
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shifts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      signature_requests: {
        Row: {
          created_at: string
          decline_reason: string | null
          declined_at: string | null
          document_id: string
          expires_at: string
          id: string
          sent_at: string | null
          signer_email: string
          signer_name: string
          signer_profile_id: string | null
          updated_at: string
          viewed_at: string | null
          withdrawn_at: string | null
          signature_request_status: string | null
          signing_view: Json | null
        }
        ComputedFields: "signature_request_status" | "signing_view"
        Insert: {
          created_at?: string
          decline_reason?: string | null
          declined_at?: string | null
          document_id: string
          expires_at: string
          id?: string
          sent_at?: string | null
          signer_email: string
          signer_name: string
          signer_profile_id?: string | null
          updated_at?: string
          viewed_at?: string | null
          withdrawn_at?: string | null
        }
        Update: {
          created_at?: string
          decline_reason?: string | null
          declined_at?: string | null
          document_id?: string
          expires_at?: string
          id?: string
          sent_at?: string | null
          signer_email?: string
          signer_name?: string
          signer_profile_id?: string | null
          updated_at?: string
          viewed_at?: string | null
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "signature_requests_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signature_requests_signer_profile_id_fkey"
            columns: ["signer_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signature_requests_signer_profile_id_fkey"
            columns: ["signer_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      signatures: {
        Row: {
          created_at: string
          document_hash: string
          email_verified_at: string
          evidence: NonNullable<Json>
          id: string
          ip_address: unknown
          signature_request_id: string
          signed_at: string
          signer_email: string
          signer_name: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_hash: string
          email_verified_at: string
          evidence: NonNullable<Json>
          id?: string
          ip_address: unknown
          signature_request_id: string
          signed_at?: string
          signer_email: string
          signer_name: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          document_hash?: string
          email_verified_at?: string
          evidence?: NonNullable<Json>
          id?: string
          ip_address?: unknown
          signature_request_id?: string
          signed_at?: string
          signer_email?: string
          signer_name?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "signatures_signature_request_id_fkey"
            columns: ["signature_request_id"]
            isOneToOne: false
            referencedRelation: "signature_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      standing_agreements: {
        Row: {
          connection_id: string
          created_at: string
          created_by: string
          effective_from: string | null
          ended_at: string | null
          ended_reason: string | null
          id: string
          name: string
          signed_at: string | null
          state: Database["public"]["Enums"]["standing_agreement_state"]
          supersedes_id: string | null
          terms_set_id: string | null
          updated_at: string
          work_role_ids: string[]
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          created_at?: string
          created_by: string
          effective_from?: string | null
          ended_at?: string | null
          ended_reason?: string | null
          id?: string
          name: string
          signed_at?: string | null
          state?: Database["public"]["Enums"]["standing_agreement_state"]
          supersedes_id?: string | null
          terms_set_id?: string | null
          updated_at?: string
          work_role_ids?: string[]
        }
        Update: {
          connection_id?: string
          created_at?: string
          created_by?: string
          effective_from?: string | null
          ended_at?: string | null
          ended_reason?: string | null
          id?: string
          name?: string
          signed_at?: string | null
          state?: Database["public"]["Enums"]["standing_agreement_state"]
          supersedes_id?: string | null
          terms_set_id?: string | null
          updated_at?: string
          work_role_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "standing_agreements_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "standing_agreements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "standing_agreements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "standing_agreements_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "standing_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "standing_agreements_terms_set_id_fkey"
            columns: ["terms_set_id"]
            isOneToOne: false
            referencedRelation: "terms_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          id: string
          org_id: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          id?: string
          org_id: string
          status: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          id?: string
          org_id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_connections: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          created_by: string | null
          crew_visible: boolean
          ended_at: string | null
          ended_by: string | null
          ended_by_side: string | null
          hiring_org_id: string
          id: string
          invite_email: string | null
          invite_name: string | null
          reminded_at: string | null
          state: Database["public"]["Enums"]["connection_state"]
          supplier_org_id: string | null
          updated_at: string
          supplier_reminded_today: boolean | null
        }
        ComputedFields: "supplier_reminded_today"
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          crew_visible?: boolean
          ended_at?: string | null
          ended_by?: string | null
          ended_by_side?: string | null
          hiring_org_id: string
          id?: string
          invite_email?: string | null
          invite_name?: string | null
          reminded_at?: string | null
          state?: Database["public"]["Enums"]["connection_state"]
          supplier_org_id?: string | null
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          crew_visible?: boolean
          ended_at?: string | null
          ended_by?: string | null
          ended_by_side?: string | null
          hiring_org_id?: string
          id?: string
          invite_email?: string | null
          invite_name?: string | null
          reminded_at?: string | null
          state?: Database["public"]["Enums"]["connection_state"]
          supplier_org_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_connections_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_hiring_org_id_fkey"
            columns: ["hiring_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_connections_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      support_access_grants: {
        Row: {
          created_at: string
          granted_at: string
          id: string
          org_id: string | null
          profile_id: string
          reason: string | null
          revoked_at: string | null
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted_at?: string
          id?: string
          org_id?: string | null
          profile_id: string
          reason?: string | null
          revoked_at?: string | null
          valid_until: string
        }
        Update: {
          created_at?: string
          granted_at?: string
          id?: string
          org_id?: string | null
          profile_id?: string
          reason?: string | null
          revoked_at?: string | null
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_access_grants_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_access_grants_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_access_grants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_access_grants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_access_log: {
        Row: {
          grant_id: string
          id: number
          occurred_at: string
          opened_by: string
          subject_id: string | null
          subject_table: string
        }
        ComputedFields: never
        Insert: {
          grant_id: string
          id?: number
          occurred_at?: string
          opened_by: string
          subject_id?: string | null
          subject_table: string
        }
        Update: {
          grant_id?: string
          id?: number
          occurred_at?: string
          opened_by?: string
          subject_id?: string | null
          subject_table?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_access_log_grant_id_fkey"
            columns: ["grant_id"]
            isOneToOne: false
            referencedRelation: "support_access_grants"
            referencedColumns: ["id"]
          },
        ]
      }
      terms_proposals: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          note: string | null
          proposed_by: string
          responded_at: string | null
          responded_by: string | null
          side: string
          standing_agreement_id: string | null
          state: string
          terms_set_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          proposed_by: string
          responded_at?: string | null
          responded_by?: string | null
          side: string
          standing_agreement_id?: string | null
          state?: string
          terms_set_id: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          proposed_by?: string
          responded_at?: string | null
          responded_by?: string | null
          side?: string
          standing_agreement_id?: string | null
          state?: string
          terms_set_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "terms_proposals_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_proposals_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_proposals_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_proposals_standing_agreement_id_fkey"
            columns: ["standing_agreement_id"]
            isOneToOne: false
            referencedRelation: "standing_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_proposals_terms_set_id_fkey"
            columns: ["terms_set_id"]
            isOneToOne: false
            referencedRelation: "terms_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      terms_sets: {
        Row: {
          authored_by: string
          authored_by_org_id: string
          cancellation: string | null
          created_at: string
          hours_per_day: number | null
          id: string
          lodging: string
          meal_breakfast: boolean
          meal_dinner: boolean
          meal_lunch: boolean
          note: string | null
          own_terms_id: string | null
          payment_term_days: number | null
          rate_cents: number
          rate_unit: string
          surcharge_evening_cents: number | null
          surcharge_evening_pct: number | null
          surcharge_evening_unit: string | null
          surcharge_holiday_cents: number | null
          surcharge_holiday_pct: number | null
          surcharge_holiday_unit: string | null
          surcharge_night_cents: number | null
          surcharge_night_pct: number | null
          surcharge_night_unit: string | null
          surcharge_weekend_cents: number | null
          surcharge_weekend_pct: number | null
          surcharge_weekend_unit: string | null
          travel_cost_cents_per_km: number | null
          travel_cost_kind: string
          travel_time_own_minutes: number | null
          travel_time_paid_pct: number | null
          terms_hourly_equivalent: number | null
          terms_surcharges: Json | null
        }
        ComputedFields: "terms_hourly_equivalent" | "terms_surcharges"
        Insert: {
          authored_by: string
          authored_by_org_id: string
          cancellation?: string | null
          created_at?: string
          hours_per_day?: number | null
          id?: string
          lodging?: string
          meal_breakfast?: boolean
          meal_dinner?: boolean
          meal_lunch?: boolean
          note?: string | null
          own_terms_id?: string | null
          payment_term_days?: number | null
          rate_cents: number
          rate_unit: string
          surcharge_evening_cents?: number | null
          surcharge_evening_pct?: number | null
          surcharge_evening_unit?: string | null
          surcharge_holiday_cents?: number | null
          surcharge_holiday_pct?: number | null
          surcharge_holiday_unit?: string | null
          surcharge_night_cents?: number | null
          surcharge_night_pct?: number | null
          surcharge_night_unit?: string | null
          surcharge_weekend_cents?: number | null
          surcharge_weekend_pct?: number | null
          surcharge_weekend_unit?: string | null
          travel_cost_cents_per_km?: number | null
          travel_cost_kind?: string
          travel_time_own_minutes?: number | null
          travel_time_paid_pct?: number | null
        }
        Update: {
          authored_by?: string
          authored_by_org_id?: string
          cancellation?: string | null
          created_at?: string
          hours_per_day?: number | null
          id?: string
          lodging?: string
          meal_breakfast?: boolean
          meal_dinner?: boolean
          meal_lunch?: boolean
          note?: string | null
          own_terms_id?: string | null
          payment_term_days?: number | null
          rate_cents?: number
          rate_unit?: string
          surcharge_evening_cents?: number | null
          surcharge_evening_pct?: number | null
          surcharge_evening_unit?: string | null
          surcharge_holiday_cents?: number | null
          surcharge_holiday_pct?: number | null
          surcharge_holiday_unit?: string | null
          surcharge_night_cents?: number | null
          surcharge_night_pct?: number | null
          surcharge_night_unit?: string | null
          surcharge_weekend_cents?: number | null
          surcharge_weekend_pct?: number | null
          surcharge_weekend_unit?: string | null
          travel_cost_cents_per_km?: number | null
          travel_cost_kind?: string
          travel_time_own_minutes?: number | null
          travel_time_paid_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "terms_sets_authored_by_fkey"
            columns: ["authored_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_sets_authored_by_fkey"
            columns: ["authored_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_sets_authored_by_org_id_fkey"
            columns: ["authored_by_org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_sets_authored_by_org_id_fkey"
            columns: ["authored_by_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_sets_own_terms_id_fkey"
            columns: ["own_terms_id"]
            isOneToOne: false
            referencedRelation: "own_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      test_mails: {
        Row: {
          created_at: string
          id: string
          kind: string
          subject: string
          text: string
          to_email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          subject: string
          text: string
          to_email: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          subject?: string
          text?: string
          to_email?: string
        }
        Relationships: []
      }
      work_role_answers: {
        Row: {
          answered_at: string
          answered_by: string
          id: string
          note: string | null
          question_id: string
          value: string
          work_role_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          answered_by: string
          id?: string
          note?: string | null
          question_id: string
          value: string
          work_role_id: string
        }
        Update: {
          answered_at?: string
          answered_by?: string
          id?: string
          note?: string | null
          question_id?: string
          value?: string
          work_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_role_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profile_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_role_answers_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_role_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "checklist_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_role_answers_work_role_id_fkey"
            columns: ["work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      work_role_certificates: {
        Row: {
          custom_name: string | null
          id: string
          type_key: string
          work_role_id: string
        }
        ComputedFields: never
        Insert: {
          custom_name?: string | null
          id?: string
          type_key: string
          work_role_id: string
        }
        Update: {
          custom_name?: string | null
          id?: string
          type_key?: string
          work_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_role_certificates_type_key_fkey"
            columns: ["type_key"]
            isOneToOne: false
            referencedRelation: "certificate_types"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "work_role_certificates_work_role_id_fkey"
            columns: ["work_role_id"]
            isOneToOne: false
            referencedRelation: "work_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      work_roles: {
        Row: {
          archived_at: string | null
          created_at: string
          description: string | null
          example_key: string | null
          id: string
          is_listed: boolean
          name: string
          org_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          example_key?: string | null
          id?: string
          is_listed?: boolean
          name: string
          org_id: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          example_key?: string | null
          id?: string
          is_listed?: boolean
          name?: string
          org_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_roles_example_key_fkey"
            columns: ["example_key"]
            isOneToOne: false
            referencedRelation: "example_roles"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "work_roles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "org_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_roles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      org_cards: {
        Row: {
          address_line: string | null
          business_email: string | null
          business_phone: string | null
          city: string | null
          country_code: string | null
          id: string | null
          kind: Database["public"]["Enums"]["org_kind"] | null
          legal_name: string | null
          lending_status: string | null
          name: string | null
          postal_code: string | null
          registration_kind: string | null
          registration_number: string | null
          registration_verified_at: string | null
          signer_name: string | null
          signer_title: string | null
          trade_name: string | null
          trade_register_number: string | null
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          address_line?: string | null
          business_email?: string | null
          business_phone?: string | null
          city?: string | null
          country_code?: string | null
          id?: string | null
          kind?: Database["public"]["Enums"]["org_kind"] | null
          legal_name?: string | null
          lending_status?: string | null
          name?: string | null
          postal_code?: string | null
          registration_kind?: string | null
          registration_number?: string | null
          registration_verified_at?: string | null
          signer_name?: string | null
          signer_title?: string | null
          trade_name?: string | null
          trade_register_number?: string | null
          vat_number?: string | null
        }
        Update: {
          address_line?: string | null
          business_email?: string | null
          business_phone?: string | null
          city?: string | null
          country_code?: string | null
          id?: string | null
          kind?: Database["public"]["Enums"]["org_kind"] | null
          legal_name?: string | null
          lending_status?: string | null
          name?: string | null
          postal_code?: string | null
          registration_kind?: string | null
          registration_number?: string | null
          registration_verified_at?: string | null
          signer_name?: string | null
          signer_title?: string | null
          trade_name?: string | null
          trade_register_number?: string | null
          vat_number?: string | null
        }
        Relationships: []
      }
      profile_cards: {
        Row: {
          avatar_url: string | null
          email: string | null
          first_name: string | null
          id: string | null
          last_name: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          email?: never
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          phone?: never
        }
        Update: {
          avatar_url?: string | null
          email?: never
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          phone?: never
        }
        Relationships: []
      }
    }
    Functions: {
      accept_connection: {
        Args: {
          p_connection?: string
          p_org?: string
          p_token_hash?: string
          p_user: string
        }
        Returns: Record<string, unknown>
      }
      accept_org_invite: {
        Args: {
          p_first_name: string
          p_last_name: string
          p_token_hash: string
          p_user_id: string
        }
        Returns: Record<string, unknown>
      }
      accept_supplier_connection: {
        Args: { p_actor: string; p_connection: string; p_supplier_org?: string }
        Returns: Json
      }
      account_email_taken: { Args: { p_email: string }; Returns: boolean }
      account_login_closed: { Args: { p_profile: string }; Returns: boolean }
      acts_on_inquiry_as: {
        Args: { p_actor: string; p_inquiry: string }
        Returns: boolean
      }
      add_ask_places_as: {
        Args: {
          p_actor: string
          p_inquiry: string
          p_items: Json
          p_recipients: string[]
        }
        Returns: Json
      }
      add_ask_recipients_as: {
        Args: {
          p_actor: string
          p_inquiry: string
          p_people: Json
          p_tokens: Json
        }
        Returns: Json
      }
      add_certificate: {
        Args: {
          p_custom_name: string
          p_file_path: string
          p_issued_on: string
          p_issuer: string
          p_number: string
          p_replaces?: string
          p_type: string
          p_valid_until: string
        }
        Returns: string
      }
      add_crew_member: {
        Args: {
          p_actor: string
          p_connection: string
          p_member: string
          p_org: string
          p_roles: string[]
        }
        Returns: Json
      }
      add_crew_slots: {
        Args: { p_actor: string; p_request: string; p_slots: Json }
        Returns: Json
      }
      add_insurance: {
        Args: {
          p_amount_cents: number
          p_file_path: string
          p_insurer: string
          p_kind: string
          p_org: string
          p_policy: string
          p_valid_until: string
        }
        Returns: string
      }
      add_project_document_as: {
        Args: {
          p_actor: string
          p_file_hash: string
          p_file_path: string
          p_project: string
          p_role?: string
          p_sign: boolean
          p_title: string
        }
        Returns: Json
      }
      add_project_role: {
        Args: {
          country?: string
          ends?: string
          role_headcount?: number
          starts?: string
          target_org: string
          target_project: string
          target_role: string
        }
        Returns: string
      }
      add_project_roles: {
        Args: {
          p_examples: string[]
          p_org: string
          p_own: string[]
          p_project: string
        }
        Returns: number
      }
      add_role_requirement: {
        Args: { p_custom_name?: string; p_role: string; p_type: string }
        Returns: {
          notified: number
          outcome: string
        }[]
      }
      add_shifts: {
        Args: {
          p_actor: string
          p_days: string[]
          p_ends: string
          p_name: string
          p_needs: Json
          p_project: string
          p_starts: string
        }
        Returns: Json
      }
      admin_add_admin: { Args: { p_email: string }; Returns: string }
      admin_add_certificate_type: {
        Args: {
          p_group: string
          p_link_name?: string
          p_months: number
          p_name: string
        }
        Returns: string
      }
      admin_admins: {
        Args: Record<PropertyKey, never>
        Returns: {
          added_at: string
          email: string
          has_code: boolean
          is_self: boolean
          name: string
          profile_id: string
        }[]
      }
      admin_answer_report_as: {
        Args: { p_actor: string; p_answer: string; p_report: string }
        Returns: Json
      }
      admin_certificate_types: {
        Args: Record<PropertyKey, never>
        Returns: {
          group_key: string
          in_use: number
          key: string
          name: string
          sort_order: number
          typical_validity_months: number
        }[]
      }
      admin_check_dates: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_custom_certificate_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          chosen: number
          name: string
          people: number
        }[]
      }
      admin_customer: { Args: { p_org: string }; Returns: Json }
      admin_customers: {
        Args: { p_query: string }
        Returns: {
          country_code: string
          created_at: string
          kind: string
          members: number
          name: string
          org_id: string
          registration_number: string
        }[]
      }
      admin_errors: {
        Args: {
          p_before?: string
          p_block: string
          p_days?: number
          p_reference?: string
        }
        Returns: Json
      }
      admin_inbox: {
        Args: { p_open?: boolean }
        Returns: {
          company_name: string
          created_at: string
          email: string
          handled_at: string
          handled_note: string
          hires_per_year: string
          id: string
          kind: string
          message: string
          name: string
          party_kind: string
          state: string
        }[]
      }
      admin_link_custom_name: {
        Args: { p_name: string; p_type: string }
        Returns: string
      }
      admin_log: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_record: string
          p_table: string
        }
        Returns: undefined
      }
      admin_newsletter: {
        Args: { p_before?: string; p_search?: string; p_state: string }
        Returns: Json
      }
      admin_newsletter_counts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_pilot_invite: {
        Args: { p_actor: string; p_email: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      admin_remove_admin: { Args: { p_profile: string }; Returns: string }
      admin_reports: { Args: { p_open?: boolean }; Returns: Json }
      admin_set_application: {
        Args: { p_id: string; p_note?: string; p_state: string }
        Returns: string
      }
      admin_set_message: {
        Args: { p_id: string; p_state: string }
        Returns: string
      }
      admin_set_setting: {
        Args: { p_key: string; p_value: number }
        Returns: string
      }
      admin_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          editable: boolean
          key: string
          max_value: number
          min_value: number
          updated_at: string
          value: number
        }[]
      }
      admin_step: { Args: Record<PropertyKey, never>; Returns: string }
      admin_visits: { Args: { p_block: string; p_days: number }; Returns: Json }
      adopt_example_role: {
        Args: { example: string; role_name?: string; target_org: string }
        Returns: string
      }
      adopt_role_answers: { Args: { p_dossier: string }; Returns: string }
      agenda_items: {
        Args: { from_day: string; p_org: string; to_day: string }
        Returns: Json
      }
      agreement_covers: {
        Args: { p_agreement: string; p_project_roles: string[] }
        Returns: boolean
      }
      agreement_roles: { Args: { p_agreement: string }; Returns: Json }
      answer_booking_shifts: {
        Args: {
          p_accept: string[]
          p_actor: string
          p_booking: string
          p_decline: string[]
        }
        Returns: Json
      }
      answer_booking_shifts_without_crew: {
        Args: {
          p_accept: string[]
          p_actor: string
          p_booking: string
          p_decline: string[]
        }
        Returns: Json
      }
      answer_country_question: {
        Args: { p_booking: string; p_question: string; p_value: boolean }
        Returns: Json
      }
      answer_crew_job_shifts: {
        Args: {
          p_accept: string[]
          p_actor: string
          p_booking: string
          p_decline: string[]
        }
        Returns: Json
      }
      answer_role_question: {
        Args: {
          p_note?: string
          p_question: string
          p_role: string
          p_value: string
        }
        Returns: string
      }
      answer_shift_change: {
        Args: { p_accept: boolean; p_actor: string; p_assignment: string }
        Returns: Json
      }
      answer_shift_change_without_crew: {
        Args: { p_accept: boolean; p_actor: string; p_assignment: string }
        Returns: Json
      }
      applicable_country_rules: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: {
          activity: string | null
          applies_when: boolean | null
          certainty: string
          country_code: string
          created_at: string
          creates_item: boolean
          days_before_start: number | null
          description: NonNullable<Json>
          id: string
          is_required: boolean
          last_checked_at: string
          name: NonNullable<Json>
          portal_url: string | null
          question_key: string | null
          requirement_key: string
          responsible_party: string
          source_note: string
          source_url: string
          valid_from: string
          valid_until: string | null
          version: string
          worker_kind: string
        }[]
        SetofOptions: {
          from: "bookings"
          to: "country_rules"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      apply_standing_agreement: {
        Args: { target_agreement?: string; target_booking: string }
        Returns: string
      }
      archive_booking: { Args: { target_booking: string }; Returns: string }
      archive_work_role: { Args: { p_role: string }; Returns: string }
      ask_agreement_holds: {
        Args: { p_connection: string; p_item: string }
        Returns: boolean
      }
      ask_answer_mails: {
        Args: Record<PropertyKey, never>
        Returns: {
          emails: string[]
          inquiry_id: string
          project_id: string
          project_name: string
        }[]
      }
      ask_answer_shows: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      ask_answers: {
        Args: { p_manager: boolean; p_recipient: string }
        Returns: Json
      }
      ask_company_people: { Args: { p_inquiry: string }; Returns: string[] }
      ask_crew_names: { Args: { p_request: string }; Returns: Json }
      ask_crew_preferred: { Args: { p_request: string }; Returns: Json }
      ask_item_line: { Args: { p_item: string }; Returns: Json }
      ask_kind: { Args: { p_kind: string }; Returns: string }
      ask_line: { Args: { p_response: string }; Returns: Json }
      ask_mail_rows: {
        Args: { p_ids: string[] }
        Returns: {
          actor_name: string
          crew_request_id: string
          day: string
          feedback_by: string
          first_day: string
          inquiry_id: string
          last_day: string
          mail_kind: string
          notification_id: string
          org_name: string
          person_name: string
          preferred: boolean
          project_id: string
          project_name: string
          shifts: Json
          to_email: string
        }[]
      }
      ask_network: {
        Args: { p_project: string; p_shifts: string[] }
        Returns: Json
      }
      ask_placed_shift: { Args: { p_recipient: string }; Returns: string }
      ask_recipient_lines: {
        Args: { p_inquiry: string }
        Returns: {
          first_day: string
          last_day: string
          project_name: string
          recipient_id: string
          shifts: Json
        }[]
      }
      ask_recipient_open_as: {
        Args: { p_actor: string; p_recipient: string }
        Returns: Record<string, unknown>
      }
      ask_recipient_waits: { Args: { p_recipient: string }; Returns: boolean }
      ask_response_askable: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      ask_shift_answer: {
        Args: { p_org: string; p_profile: string; p_shift: string }
        Returns: string
      }
      ask_worker_agreements: {
        Args: {
          p_connection: string
          p_day: string
          p_manager: boolean
          p_project: string
        }
        Returns: Json
      }
      assign_crew_member: {
        Args: {
          p_actor: string
          p_booking?: string
          p_crew_member: string
          p_slots: string[]
        }
        Returns: Json
      }
      assign_inquiry_as: {
        Args: {
          p_action: string
          p_actor: string
          p_response: string
          p_token_hashes?: string[]
        }
        Returns: Json
      }
      assign_inquiry_shifts_as: {
        Args: {
          p_action: string
          p_actor: string
          p_project: string
          p_recipient: string
          p_responses: string[]
          p_token_hashes?: string[]
        }
        Returns: Json
      }
      assignment_clash: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      assignment_ends: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      assignment_occupies: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      assignment_offer_ends: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      assignment_offer_starts: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      assignment_profile: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      assignment_starts: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      assignment_state: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      attach_agreement_document_as: {
        Args: {
          p_actor: string
          p_agreement: string
          p_body: string
          p_file_hash: string
          p_file_path: string
          p_token_hash: string
        }
        Returns: Json
      }
      attach_confirmation_as: {
        Args: {
          p_actor: string
          p_body: string
          p_dossier: string
          p_file_hash: string
          p_file_path: string
          p_ip: unknown
          p_token_hash: string
          p_user_agent: string
        }
        Returns: Json
      }
      attach_signed_copy_as: {
        Args: { p_document: string; p_path: string }
        Returns: string
      }
      audit_org_id: { Args: { rec: Json; tbl: string }; Returns: string }
      audit_org_id_before_crew: {
        Args: { rec: Json; tbl: string }
        Returns: string
      }
      booking_abroad: { Args: { p_booking: string }; Returns: Json }
      booking_chain_replacement_proposals: {
        Args: { p_booking: string }
        Returns: Json
      }
      booking_copy: { Args: { p_booking: string }; Returns: Json }
      booking_document_ids: {
        Args: { p_booking: string; p_dossier: string }
        Returns: string[]
      }
      booking_draft: { Args: { p_booking: string }; Returns: Json }
      booking_has_custom_requirements: {
        Args: { target_booking: string }
        Returns: boolean
      }
      booking_inquiry: { Args: { p_booking: string }; Returns: Json }
      booking_is_prepared: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      booking_messages_for: { Args: { p_booking: string }; Returns: Json }
      booking_missing_names: { Args: { p_booking: string }; Returns: Json }
      booking_missing_required: {
        Args: { target_booking: string }
        Returns: number
      }
      booking_opening_proposal: { Args: { p_booking: string }; Returns: string }
      booking_person_name: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: string
      }
      booking_person_step: {
        Args: { p_booking: string; p_viewer: string }
        Returns: string
      }
      booking_proposal_side: { Args: { p_booking: string }; Returns: string }
      booking_reminded_today: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      booking_replacement_proposals: {
        Args: { p_booking: string }
        Returns: Json
      }
      booking_role_answered_at: { Args: { p_booking: string }; Returns: string }
      booking_shift_lines: { Args: { p_booking: string }; Returns: Json }
      booking_shift_proposals: { Args: { p_booking: string }; Returns: Json }
      booking_signer_counts: {
        Args: { p_booking: string; p_document: string; p_signer: string }
        Returns: boolean
      }
      booking_step_inputs: { Args: { p_booking: string }; Returns: Json }
      booking_terms_facts: {
        Args: { target_booking: string }
        Returns: {
          both_sides_proposed: boolean
          deviates_from_standing: boolean
          first_side: string
          proposals: number
          rate_unit: string
        }[]
      }
      booking_terms_seen: { Args: { target_booking: string }; Returns: Json }
      booking_timeline: {
        Args: { p_booking: string; p_dossier: string }
        Returns: Json
      }
      build_country_items: { Args: { p_booking: string }; Returns: undefined }
      calendar_busy: {
        Args: { p_ends: string; p_profile: string; p_starts: string }
        Returns: boolean
      }
      calendar_busy_put: {
        Args: { p_busy: Json; p_source: string }
        Returns: undefined
      }
      calendar_busy_valid: { Args: { p_busy: Json }; Returns: boolean }
      calendar_feed: { Args: { p_token_hash: string }; Returns: Json }
      calendar_feed_allowed: {
        Args: { p_actor: string; p_project: string }
        Returns: boolean
      }
      calendar_feed_status: { Args: { p_project?: string }; Returns: Json }
      calendar_feed_token: {
        Args: { p_actor: string; p_project: string }
        Returns: {
          created_at: string
          created_by: string | null
          email: string | null
          expires_at: string | null
          failed_attempts: number
          id: string
          last_used_at: string | null
          org_id: string | null
          payload: Json | null
          purpose: string
          revoked_at: string | null
          subject_id: string | null
          token_hash: string
          used_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "access_tokens"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      calendar_feed_without_shifts: {
        Args: { p_token_hash: string }
        Returns: Json
      }
      calendar_sources_to_fetch: {
        Args: { p_source?: string }
        Returns: {
          address_encrypted: string
          last_fetched_at: string
          profile_id: string
          source_id: string
        }[]
      }
      can_delete_project_as: {
        Args: { p_actor: string; p_project: string }
        Returns: boolean
      }
      can_hire: { Args: { target_org: string }; Returns: boolean }
      can_manage_bookings: {
        Args: { target_org: string; target_project: string }
        Returns: boolean
      }
      can_manage_bookings_as: {
        Args: { p_actor: string; p_org: string; p_project: string }
        Returns: boolean
      }
      can_manage_document: {
        Args: {
          target_booking: string
          target_org: string
          target_project: string
        }
        Returns: boolean
      }
      can_manage_project: { Args: { target_project: string }; Returns: boolean }
      can_manage_project_role: {
        Args: { target_role: string }
        Returns: boolean
      }
      can_plan_as: {
        Args: { p_actor: string; p_project: string }
        Returns: boolean
      }
      can_plan_shift: { Args: { p_shift: string }; Returns: boolean }
      can_read_agreement: {
        Args: { target_agreement: string }
        Returns: boolean
      }
      can_read_booking: { Args: { target_booking: string }; Returns: boolean }
      can_read_connection: {
        Args: { target_connection: string }
        Returns: boolean
      }
      can_read_document: { Args: { target_document: string }; Returns: boolean }
      can_read_passport: { Args: { target_profile: string }; Returns: boolean }
      can_read_project: { Args: { target_project: string }; Returns: boolean }
      can_read_project_role: { Args: { target_role: string }; Returns: boolean }
      can_read_review: {
        Args: { p_booking: string; p_side: string }
        Returns: boolean
      }
      can_read_review_answers: { Args: { p_review: string }; Returns: boolean }
      can_read_signature_requests: {
        Args: { p_document: string }
        Returns: boolean
      }
      can_read_terms: { Args: { target_terms: string }; Returns: boolean }
      can_see_contact: { Args: { target_profile: string }; Returns: boolean }
      can_see_phone: { Args: { target_profile: string }; Returns: boolean }
      can_see_profile: { Args: { target_profile: string }; Returns: boolean }
      cancel_account_deletion: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cancel_booking: {
        Args: {
          p_actor: string
          p_booking: string
          p_reason: string
          p_token_hash?: string
        }
        Returns: Record<string, unknown>
      }
      cancel_booking_without_crew: {
        Args: {
          p_actor: string
          p_booking: string
          p_reason: string
          p_token_hash?: string
        }
        Returns: Record<string, unknown>
      }
      cancel_email_change: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      certificate_status: { Args: { valid_until: string }; Returns: string }
      chain_for_booking: {
        Args: { root_booking: string }
        Returns: {
          booking_id: string
          depth: number
          ends_on: string
          has_locked_dossier: boolean
          missing_required_certificates: number
          parent_booking_id: string
          role_names: string[]
          starts_on: string
          worker_name: string
          worker_org_name: string
        }[]
      }
      chain_parent_of: {
        Args: { p_booking: string }
        Returns: {
          archived_at: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by_side: string | null
          chain_kind: Database["public"]["Enums"]["chain_kind"]
          connection_id: string | null
          created_at: string
          crew_request_id: string | null
          decline_reason: string | null
          ends_on: string
          hiring_org_id: string
          id: string
          inquiry_response_id: string | null
          intake_confirmed_at: string | null
          intake_confirmed_id: string | null
          invite_email: string | null
          invite_message: string | null
          invite_name: string | null
          invited_at: string | null
          message_mailed_at: string | null
          offered_agreement_id: string | null
          offered_terms_set_id: string | null
          origin: string
          parent_booking_id: string | null
          project_id: string
          reminded_at: string | null
          responded_at: string | null
          response_deadline: string | null
          route: string
          standing_agreement_id: string | null
          starts_on: string
          state: Database["public"]["Enums"]["booking_state"]
          supervision: string | null
          supervision_checks: Json | null
          terms_confirmed_at: string | null
          terms_note: string | null
          terms_set_id: string | null
          updated_at: string
          work_country_code: string
          worker_org_id: string | null
          worker_profile_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      change_impact: {
        Args: { p_drop: boolean; p_project: string; p_shifts: string[] }
        Returns: Json
      }
      change_people: {
        Args: { p_drop: boolean; p_project: string; p_shifts: string[] }
        Returns: {
          booking_id: string
          crew_request_id: string
          emails: string[]
          grp: string
          has_account: boolean
          inquiry_id: string
          last: boolean
          name: string
          shift_id: string
          signed: boolean
          who: string
        }[]
      }
      change_schedule: {
        Args: {
          p_actor: string
          p_cancel: string[]
          p_drops: string[]
          p_from: string
          p_moves: Json
          p_project: string
          p_reason: string
          p_to: string
        }
        Returns: Json
      }
      choose_crew_name_as: {
        Args: { p_actor: string; p_assignment: string }
        Returns: Json
      }
      claim_account_deletions: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      clear_assignment: {
        Args: { p_actor: string; p_assignment: string; p_tell?: boolean }
        Returns: Json
      }
      clear_assignments: {
        Args: { p_actor: string; p_assignments: string[]; p_tell?: boolean }
        Returns: Json
      }
      clear_dossier_outcome: { Args: { p_dossier: string }; Returns: undefined }
      client_detail: { Args: { p_connection: string }; Returns: Json }
      client_overview: {
        Args: { p_org: string }
        Returns: {
          accepted_at: string
          city: string
          created_at: string
          ended_at: string
          id: string
          initiated_by_side: string
          invite_email: string
          jobs: number
          org_name: string
          shares_passport: boolean
          state: Database["public"]["Enums"]["connection_state"]
        }[]
      }
      client_reviews: { Args: { p_org: string }; Returns: Json }
      close_inquiry_as: {
        Args: { p_action: string; p_actor: string; p_inquiry: string }
        Returns: Json
      }
      close_inquiry_as_without_project: {
        Args: { p_action: string; p_actor: string; p_inquiry: string }
        Returns: Json
      }
      collect_project_rows: { Args: { p_project: string }; Returns: undefined }
      confirm_planning: {
        Args: { p_actor: string; p_assignments?: string[]; p_project: string }
        Returns: Json
      }
      confirm_role_answers: {
        Args: {
          p_dossier: string
          p_facts?: string
          p_role_answered_at?: string
        }
        Returns: Json
      }
      confirm_role_answers_for_role: {
        Args: {
          p_bookings: string[]
          p_facts: string
          p_role: string
          p_role_answered_at: string
        }
        Returns: {
          booking_id: string
          confirmed: number
          dossier_id: string
          result: string
        }[]
      }
      confirm_role_rows: {
        Args: { p_dossier: string; p_how: string; p_with_terms: boolean }
        Returns: number
      }
      connected_worker: { Args: { target_profile: string }; Returns: boolean }
      connected_worker_org: { Args: { target_org: string }; Returns: boolean }
      connection_agreement_states: {
        Args: { p_org: string }
        Returns: {
          agreement_state: string
          agreements: number
          connection_id: string
        }[]
      }
      connection_agreements: { Args: { p_connection: string }; Returns: Json }
      connection_availability: {
        Args: { from_day: string; p_connections: string[]; to_day: string }
        Returns: {
          connection_id: string
          day: string
          is_available: boolean
        }[]
      }
      connection_hiring_org: { Args: { p_connection: string }; Returns: string }
      connection_invite_target: {
        Args: { p_actor: string; p_connection: string }
        Returns: {
          email: string
          name: string
          org_id: string
          side: string
        }[]
      }
      connection_side_of: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["connections"]["Row"],
            Database["public"]["Tables"]["connections"]["ComputedFields"]
          >
          p_actor: string
        }
        Returns: string
      }
      connection_side_people: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["connections"]["Row"],
            Database["public"]["Tables"]["connections"]["ComputedFields"]
          >
          p_side: string
        }
        Returns: {
          email: string
          org_id: string
          profile_id: string
        }[]
      }
      conversation_closed: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
        }
        Returns: string
      }
      conversation_contacts: { Args: { p_org: string }; Returns: Json }
      conversation_item: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: Json
      }
      conversation_items: {
        Args: { p_only_unread: boolean; p_org: string }
        Returns: Json[]
      }
      conversation_mail_rows: {
        Args: { p_ids: string[] }
        Returns: {
          link_id: string
          mail_group: string
          name: string
          notification_id: string
          org_name: string
          profile_id: string
          project_name: string
          soort: string
          template: string
          to_email: string
        }[]
      }
      conversation_messages_for: {
        Args: { p_conversation: string }
        Returns: Json
      }
      conversation_other_name: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: string
      }
      conversation_readable: {
        Args: { p_conversation: string }
        Returns: boolean
      }
      conversation_reader_org: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: string
      }
      conversation_readers: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
        }
        Returns: string[]
      }
      conversation_reads_as: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: boolean
      }
      conversation_sender_org: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["conversations"]["Row"],
            Database["public"]["Tables"]["conversations"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: string
      }
      copy_ready_as: { Args: { p_actor: string }; Returns: Json }
      copy_shifts: {
        Args: { p_actor: string; p_days: string[]; p_shifts: string[] }
        Returns: Json
      }
      cost_days: {
        Args: { p_project: string }
        Returns: {
          day: string
          group_key: string
          group_name: string
          hours_cents: number
          hours_per_day: number
          kind: string
          kinds: string[]
          minutes: number
          name: string
          person_key: string
          priced: boolean
          rate_cents: number
          rate_unit: string
          shifts: number
          surcharge_cents: number
          surcharges: Json
          via: string
        }[]
      }
      cost_places: {
        Args: { p_project: string }
        Returns: Record<string, unknown>
      }
      counter_shift_proposal: {
        Args: { p_actor: string; p_lines: Json; p_proposal: string }
        Returns: Json
      }
      country_item_state: {
        Args: {
          i: Omit<
            Database["public"]["Tables"]["booking_country_items"]["Row"],
            Database["public"]["Tables"]["booking_country_items"]["ComputedFields"]
          >
        }
        Returns: string
      }
      country_items_of: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      country_overview: {
        Args: { p_bookings: string[]; p_country: string }
        Returns: Json
      }
      country_rule_view: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["country_rules"]["Row"],
            Database["public"]["Tables"]["country_rules"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      create_calendar_feed: {
        Args: { p_actor: string; p_project: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      create_connection_invite: {
        Args: {
          p_actor: string
          p_email: string
          p_name: string
          p_org: string
          p_side: string
          p_token_hash: string
        }
        Returns: Record<string, unknown>
      }
      create_org_invite: {
        Args: {
          p_actor: string
          p_email: string
          p_name?: string
          p_org: string
          p_role: Database["public"]["Enums"]["org_role"]
          p_token_hash: string
          p_work_roles?: string[]
        }
        Returns: Record<string, unknown>
      }
      create_pilot_invite: {
        Args: { p_email: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      create_project: {
        Args: {
          auto_created?: boolean
          client?: string
          contact?: Json
          country?: string
          ends: string
          leads?: string[]
          location?: string
          p_address?: string
          p_budget?: number
          p_confirmed?: boolean
          project_city?: string
          project_name: string
          reference_code?: string
          starts: string
          target_org: string
        }
        Returns: string
      }
      create_project_role: {
        Args: {
          p_answers?: Json
          p_certificates?: Json
          p_country?: string
          p_ends?: string
          p_headcount?: number
          p_listed?: boolean
          p_name?: string
          p_org: string
          p_project: string
          p_ref?: string
          p_source: string
          p_starts?: string
        }
        Returns: string
      }
      create_sub_booking: {
        Args: {
          p_actor: string
          p_booking: string
          p_crew_member?: string
          p_slots?: string[]
          p_token_hash: string
        }
        Returns: Record<string, unknown>
      }
      create_sub_booking_one: {
        Args: { p_actor: string; p_booking: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      create_supplier_invite: {
        Args: {
          p_actor: string
          p_email: string
          p_name: string
          p_org: string
          p_token_hash: string
        }
        Returns: Json
      }
      crew_agreement_detail: { Args: { p_agreement: string }; Returns: Json }
      crew_agreement_detail_without_side: {
        Args: { p_agreement: string }
        Returns: Json
      }
      crew_agreement_last_day: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["crew_agreements"]["Row"],
            Database["public"]["Tables"]["crew_agreements"]["ComputedFields"]
          >
        }
        Returns: string
      }
      crew_agreement_on: {
        Args: { p_connection: string; p_day: string }
        Returns: {
          answered_at: string | null
          answered_by: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          created_by: string | null
          ended_at: string | null
          ended_by: string | null
          ended_from: string | null
          id: string
          note: string | null
          proposed_at: string
          state: string
          supersedes_id: string | null
          supplier_connection_id: string
          surcharge_evening_cents: number | null
          surcharge_evening_pct: number | null
          surcharge_evening_unit: string | null
          surcharge_holiday_cents: number | null
          surcharge_holiday_pct: number | null
          surcharge_holiday_unit: string | null
          surcharge_night_cents: number | null
          surcharge_night_pct: number | null
          surcharge_night_unit: string | null
          surcharge_weekend_cents: number | null
          surcharge_weekend_pct: number | null
          surcharge_weekend_unit: string | null
          updated_at: string
          valid_from: string
          valid_until: string
        }
        SetofOptions: {
          from: "*"
          to: "crew_agreements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      crew_agreement_price: {
        Args: { p_connection: string; p_day: string; p_role: string }
        Returns: Json
      }
      crew_agreement_surcharges: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["crew_agreements"]["Row"],
            Database["public"]["Tables"]["crew_agreements"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      crew_agreement_turn: { Args: { p_agreement: string }; Returns: string }
      crew_agreement_word: {
        Args: { p_connection: string; p_side: string }
        Returns: Json
      }
      crew_agreements_ending: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      crew_assignment_changed: {
        Args: { p_actor: string; p_assignment: string }
        Returns: string[]
      }
      crew_assignment_missing: { Args: { p_slot: string }; Returns: boolean }
      crew_assignment_name: { Args: { p_slot: string }; Returns: string }
      crew_assignment_removed: {
        Args: { p_actor: string; p_assignment: string }
        Returns: string[]
      }
      crew_assignment_signed_off: {
        Args: { p_actor: string; p_assignment: string }
        Returns: string[]
      }
      crew_availability: {
        Args: { p_from: string; p_org: string; p_to: string }
        Returns: {
          answer: string
          crew_member_id: string
          day: string
          project_id: string
          request_id: string
        }[]
      }
      crew_candidates: {
        Args: { p_request: string; p_slots: string[] }
        Returns: Json
      }
      crew_for_client: {
        Args: { p_connection: string; p_project: string }
        Returns: Json
      }
      crew_for_job: { Args: { p_parent: string }; Returns: Json }
      crew_hire_context: { Args: { p_parent: string }; Returns: Json }
      crew_job_of_notification: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: string
      }
      crew_job_shifts: { Args: { p_booking: string }; Returns: Json }
      crew_list: { Args: { p_org: string }; Returns: Json }
      crew_mail_rows: {
        Args: { p_ids: string[] }
        Returns: {
          actor_name: string
          agreement_id: string
          audience: string
          date: string
          group: string
          kind: string
          notification_id: string
          org_name: string
          supplier_connection_id: string
          to_email: string
        }[]
      }
      crew_member_detail: { Args: { p_crew_member: string }; Returns: Json }
      crew_member_profile: { Args: { p_member: string }; Returns: string }
      crew_missing_required: {
        Args: { p_day: string; p_profile: string; p_role: string }
        Returns: boolean
      }
      crew_names_given: { Args: { p_request: string }; Returns: string[] }
      crew_parent: {
        Args: { p_parent: string }
        Returns: {
          archived_at: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by_side: string | null
          chain_kind: Database["public"]["Enums"]["chain_kind"]
          connection_id: string | null
          created_at: string
          crew_request_id: string | null
          decline_reason: string | null
          ends_on: string
          hiring_org_id: string
          id: string
          inquiry_response_id: string | null
          intake_confirmed_at: string | null
          intake_confirmed_id: string | null
          invite_email: string | null
          invite_message: string | null
          invite_name: string | null
          invited_at: string | null
          message_mailed_at: string | null
          offered_agreement_id: string | null
          offered_terms_set_id: string | null
          origin: string
          parent_booking_id: string | null
          project_id: string
          reminded_at: string | null
          responded_at: string | null
          response_deadline: string | null
          route: string
          standing_agreement_id: string | null
          starts_on: string
          state: Database["public"]["Enums"]["booking_state"]
          supervision: string | null
          supervision_checks: Json | null
          terms_confirmed_at: string | null
          terms_note: string | null
          terms_set_id: string | null
          updated_at: string
          work_country_code: string
          worker_org_id: string | null
          worker_profile_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      crew_placed_shift: { Args: { p_request: string }; Returns: string }
      crew_project_readers: { Args: { p_project: string }; Returns: string[] }
      crew_request_close_if_empty: {
        Args: { p_actor: string; p_request: string }
        Returns: undefined
      }
      crew_request_detail: { Args: { p_request: string }; Returns: Json }
      crew_request_hire_context: {
        Args: { p_request: string; p_slots: string[] }
        Returns: Json
      }
      crew_request_mail_rows: {
        Args: { p_ids: string[] }
        Returns: {
          actor_name: string
          audience: string
          crew_request_id: string
          first_day: string
          group: string
          kind: string
          last_day: string
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shifts: Json
          to_email: string
        }[]
      }
      crew_request_mail_rows_without_jobs: {
        Args: { p_ids: string[] }
        Returns: {
          actor_name: string
          audience: string
          crew_request_id: string
          first_day: string
          group: string
          kind: string
          last_day: string
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shifts: Json
          to_email: string
        }[]
      }
      crew_request_names: { Args: { p_project: string }; Returns: Json }
      crew_request_names_without_word: {
        Args: { p_project: string }
        Returns: Json
      }
      crew_request_settle: { Args: { p_request: string }; Returns: undefined }
      crew_request_word: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["crew_requests"]["Row"],
            Database["public"]["Tables"]["crew_requests"]["ComputedFields"]
          >
        }
        Returns: string
      }
      crew_requests_for_supplier: { Args: { p_org: string }; Returns: Json }
      crew_role_available: {
        Args: { p_project_role: string; p_request: string; p_shift: string }
        Returns: Json
      }
      crew_role_for: {
        Args: { p_project_role: string; p_supplier: string }
        Returns: string
      }
      crew_shift_answer: {
        Args: {
          p_is_worker: boolean
          p_profile: string
          p_shift: string
          p_supplier: string
        }
        Returns: Json
      }
      crew_slot_profile: { Args: { p_slot: string }; Returns: string }
      crew_slot_role_name: {
        Args: { p_booking: string; p_slot: string }
        Returns: string
      }
      crew_slot_signed_off: { Args: { p_slot: string }; Returns: boolean }
      crew_slot_withdraw: {
        Args: { p_actor: string; p_slot: string }
        Returns: string[]
      }
      crew_staff_project: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: string
      }
      crew_supplier_role: {
        Args: { p_company_role: string; p_request: string }
        Returns: string
      }
      crew_supplier_work_role: {
        Args: { p_company_role: string; p_supplier: string }
        Returns: string
      }
      crew_supply_busy: { Args: { p_org: string }; Returns: boolean }
      crew_supply_open: { Args: { p_org: string }; Returns: boolean }
      crew_sync: { Args: { p_slot: string }; Returns: undefined }
      crew_visible_to: {
        Args: { p_connection: string; p_member: string }
        Returns: boolean
      }
      current_profile_id: { Args: Record<PropertyKey, never>; Returns: string }
      decide_ask_terms_as: {
        Args: { p_accept: boolean; p_actor: string; p_recipient: string }
        Returns: Json
      }
      decides_booking_as: {
        Args: { p_actor: string; p_booking: string }
        Returns: boolean
      }
      decides_replacement: {
        Args: {
          p_actor: string
          r: Omit<
            Database["public"]["Tables"]["replacement_proposals"]["Row"],
            Database["public"]["Tables"]["replacement_proposals"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      decline_connection: {
        Args: { p_connection?: string; p_token_hash?: string; p_user?: string }
        Returns: Json
      }
      decline_crew_request: {
        Args: { p_actor: string; p_message: string; p_request: string }
        Returns: Json
      }
      decline_crew_slots: {
        Args: {
          p_actor: string
          p_message: string
          p_request: string
          p_slots: string[]
        }
        Returns: Json
      }
      decline_org_invite: { Args: { p_token_hash: string }; Returns: Json }
      decline_replacement: {
        Args: { p_actor: string; p_proposal: string }
        Returns: Json
      }
      decline_signature_as: {
        Args: {
          p_actor: string
          p_reason: string
          p_request: string
          p_token_hash: string
        }
        Returns: Json
      }
      default_response_deadline: {
        Args: { job_starts: string }
        Returns: string
      }
      delete_account_data: { Args: { p_profile: string }; Returns: Json }
      delete_certificate: {
        Args: { p_id: string }
        Returns: {
          file_path: string
          outcome: string
        }[]
      }
      delete_insurance: {
        Args: { p_id: string }
        Returns: {
          file_path: string
          outcome: string
        }[]
      }
      delete_project_as: {
        Args: { p_actor: string; p_name: string; p_project: string }
        Returns: Json
      }
      deletion_blockers: { Args: Record<PropertyKey, never>; Returns: string[] }
      deletion_blockers_for: { Args: { p_actor: string }; Returns: Json }
      disable_calendar_feed: { Args: { p_project?: string }; Returns: boolean }
      disable_hiring: { Args: { p_org: string }; Returns: string }
      disable_hiring_without_crew: { Args: { p_org: string }; Returns: string }
      discard_project_inquiry: { Args: { p_inquiry: string }; Returns: Json }
      document_signers: { Args: { p_document: string }; Returns: Json }
      dossier_bundle_as: {
        Args: { p_actor: string; p_dossier: string }
        Returns: Json
      }
      dossier_chain_parent: { Args: { p_dossier: string }; Returns: string }
      dossier_completion: { Args: { p_dossier: string }; Returns: Json }
      dossier_completion_without_chain: {
        Args: { p_dossier: string }
        Returns: Json
      }
      dossier_content: { Args: { p_dossier: string }; Returns: Json }
      dossier_overview: {
        Args: { p_filters: Json; p_org: string }
        Returns: Json
      }
      dossier_signature_state: { Args: { p_dossier: string }; Returns: Json }
      dossier_snapshot: { Args: { p_dossier: string }; Returns: Json }
      dossier_view: { Args: { p_dossier: string }; Returns: Json }
      dossier_view_without_chain: { Args: { p_dossier: string }; Returns: Json }
      dossiers_open: { Args: { p_project: string }; Returns: boolean }
      drop_unused_prepared: {
        Args: { p_connection: string; p_project: string }
        Returns: undefined
      }
      duplicate_project: {
        Args: {
          client?: string
          contact?: Json
          country?: string
          ends: string
          leads?: string[]
          location?: string
          p_address?: string
          p_budget?: number
          p_confirmed?: boolean
          p_days?: boolean
          p_documents?: boolean
          p_people?: boolean
          p_roles?: boolean
          p_source: string
          project_city?: string
          project_name: string
          reference_code?: string
          starts: string
        }
        Returns: string
      }
      dutch_today: { Args: Record<PropertyKey, never>; Returns: string }
      enable_hiring: { Args: { target_org: string }; Returns: undefined }
      end_connection: {
        Args: { target_connection: string }
        Returns: undefined
      }
      end_crew_agreement: {
        Args: { p_actor: string; p_agreement: string; p_from: string }
        Returns: Json
      }
      end_standing_agreement: {
        Args: { p_actor: string; p_agreement: string }
        Returns: Record<string, unknown>
      }
      end_supplier_connection: {
        Args: { p_actor: string; p_connection: string }
        Returns: Json
      }
      evaluate_dossier_as: {
        Args: { p_actor: string; p_dossier: string }
        Returns: Record<string, unknown>
      }
      expired_copies: { Args: Record<PropertyKey, never>; Returns: string[] }
      export_allowed_as: {
        Args: { p_actor: string; p_org: string }
        Returns: boolean
      }
      export_ready_as: {
        Args: { p_actor: string; p_org: string }
        Returns: Json
      }
      fast_route_blockers: {
        Args: { target_booking: string }
        Returns: string[]
      }
      finish_account_deletion: { Args: { p_profile: string }; Returns: boolean }
      get_inquiry_by_token: {
        Args: { p_token_hash: string; p_user?: string }
        Returns: Json
      }
      get_job_by_token: {
        Args: { p_token_hash: string; p_user?: string }
        Returns: Json
      }
      get_signing_by_token: { Args: { p_token_hash: string }; Returns: Json }
      grant_support_access: {
        Args: { days?: number; grant_reason?: string; target_org?: string }
        Returns: string
      }
      has_entitlement: {
        Args: { module: string; target_org: string }
        Returns: boolean
      }
      has_org_role: {
        Args: {
          roles: Database["public"]["Enums"]["org_role"][]
          target_org: string
        }
        Returns: boolean
      }
      hire_candidates: {
        Args: { p_manager: boolean; p_org: string; p_project: string }
        Returns: Json
      }
      hire_connection_visible: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["connections"]["Row"],
            Database["public"]["Tables"]["connections"]["ComputedFields"]
          >
          p_viewer: string
        }
        Returns: boolean
      }
      hire_context: { Args: { p_project: string }; Returns: Json }
      hires_org: { Args: { target_org: string }; Returns: boolean }
      hires_people: { Args: { p_org: string }; Returns: boolean }
      hires_profile: { Args: { target_profile: string }; Returns: boolean }
      hiring_enable: {
        Args: {
          p_actor: string
          p_dpa_version: string
          p_ip: unknown
          p_org: string
        }
        Returns: string
      }
      hiring_orgs_of: { Args: { p_profile: string }; Returns: string[] }
      history_place: { Args: { rec: Json }; Returns: string }
      history_place_name: { Args: { rec: Json }; Returns: string }
      history_place_profile: { Args: { rec: Json }; Returns: string }
      history_recipient: {
        Args: { p_recipient: string }
        Returns: Record<string, unknown>
      }
      in_network: { Args: { target_profile: string }; Returns: boolean }
      inquiry_agreements:
        | { Args: { p_connection: string; p_day: string }; Returns: Json }
        | {
            Args: { p_connection: string; p_day: string; p_role: string }
            Returns: Json
          }
      inquiry_also_project: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: string
      }
      inquiry_day_runs: {
        Args: { p_days: string[] }
        Returns: {
          ends_on: string
          starts_on: string
        }[]
      }
      inquiry_detail: { Args: { p_inquiry: string }; Returns: Json }
      inquiry_draft: { Args: { p_inquiry: string }; Returns: Json }
      inquiry_draft_context: { Args: { p_org: string }; Returns: Json }
      inquiry_for_recipient: {
        Args: {
          rc: Omit<
            Database["public"]["Tables"]["inquiry_recipients"]["Row"],
            Database["public"]["Tables"]["inquiry_recipients"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      inquiry_history: {
        Args: { target_connection: string }
        Returns: {
          asked: number
          said_no: number
          said_yes: number
        }[]
      }
      inquiry_hold_until: {
        Args: { answered_on?: string; target_recipient: string }
        Returns: string
      }
      inquiry_is_per_shift: {
        Args: { target_inquiry: string }
        Returns: boolean
      }
      inquiry_item_assigned: { Args: { p_item: string }; Returns: number }
      inquiry_item_gone: { Args: { p_item: string }; Returns: boolean }
      inquiry_item_span: {
        Args: {
          it: Omit<
            Database["public"]["Tables"]["inquiry_items"]["Row"],
            Database["public"]["Tables"]["inquiry_items"]["ComputedFields"]
          >
        }
        Returns: Record<string, unknown>
      }
      inquiry_item_view: {
        Args: {
          it: Omit<
            Database["public"]["Tables"]["inquiry_items"]["Row"],
            Database["public"]["Tables"]["inquiry_items"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      inquiry_job_of: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_recipient: string
        }
        Returns: boolean
      }
      inquiry_line_agenda: {
        Args: { item: Json; p_inquiry: string; p_me: string }
        Returns: Json
      }
      inquiry_managers: {
        Args: { p_org: string }
        Returns: {
          email: string
          profile_id: string
        }[]
      }
      inquiry_managers_of: {
        Args: { p_inquiry: string }
        Returns: {
          email: string
          profile_id: string
        }[]
      }
      inquiry_overview: { Args: { p_org: string }; Returns: Json }
      inquiry_project_rows: { Args: { p_inquiry: string }; Returns: Json }
      inquiry_projects: { Args: { p_inquiry: string }; Returns: Json }
      inquiry_recipient_for: {
        Args: { p_actor: string; p_inquiry: string }
        Returns: {
          connection_id: string
          id: string
          inquiry_id: string
          reminded_at: string | null
          removed_at: string | null
          responded_at: string | null
          sent_at: string | null
          skipped_items: string[]
          viewed_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "inquiry_recipients"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      inquiry_recipient_ids_as: {
        Args: { p_actor: string; p_inquiry: string }
        Returns: Json
      }
      inquiry_response_job: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: {
          archived_at: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by_side: string | null
          chain_kind: Database["public"]["Enums"]["chain_kind"]
          connection_id: string | null
          created_at: string
          crew_request_id: string | null
          decline_reason: string | null
          ends_on: string
          hiring_org_id: string
          id: string
          inquiry_response_id: string | null
          intake_confirmed_at: string | null
          intake_confirmed_id: string | null
          invite_email: string | null
          invite_message: string | null
          invite_name: string | null
          invited_at: string | null
          message_mailed_at: string | null
          offered_agreement_id: string | null
          offered_terms_set_id: string | null
          origin: string
          parent_booking_id: string | null
          project_id: string
          reminded_at: string | null
          responded_at: string | null
          response_deadline: string | null
          route: string
          standing_agreement_id: string | null
          starts_on: string
          state: Database["public"]["Enums"]["booking_state"]
          supervision: string | null
          supervision_checks: Json | null
          terms_confirmed_at: string | null
          terms_note: string | null
          terms_set_id: string | null
          updated_at: string
          work_country_code: string
          worker_org_id: string | null
          worker_profile_id: string | null
        }
        SetofOptions: {
          from: "inquiry_responses"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      inquiry_response_view: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      inquiry_shift_context: { Args: { p_project: string }; Returns: Json }
      inquiry_shift_project: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["projects"]["Row"],
            Database["public"]["Tables"]["projects"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      inquiry_team_project: { Args: { p_inquiry: string }; Returns: string }
      inquiry_token: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      insert_agreement_terms: {
        Args: { p_actor: string; p_org: string; p_terms: Json }
        Returns: string
      }
      insert_terms_set: {
        Args: {
          p_actor: string
          p_org: string
          p_terms: Json
          p_units: string[]
        }
        Returns: string
      }
      intake_summary_for: {
        Args: { p_day: string; p_profile: string }
        Returns: Json
      }
      intake_supports_entrepreneur: {
        Args: { p_day: string; p_profile: string }
        Returns: boolean
      }
      intro_terms: { Args: { p_token_hash: string }; Returns: Json }
      intro_token: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      intro_view: {
        Args: { p_token_hash: string; p_user?: string }
        Returns: Json
      }
      invite_token: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      invite_view: { Args: { p_token_hash: string }; Returns: Json }
      is_active_owner: {
        Args: { p_actor: string; p_org: string }
        Returns: boolean
      }
      is_connection_worker: {
        Args: { target_connection: string }
        Returns: boolean
      }
      is_inquiry_recipient: {
        Args: { target_inquiry: string }
        Returns: boolean
      }
      is_job_worker: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_actor: string
        }
        Returns: boolean
      }
      is_kordis_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_lead_candidate: {
        Args: { target_profile: string; target_project: string }
        Returns: boolean
      }
      is_my_assignment: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      is_my_assignment_id: { Args: { p_assignment: string }; Returns: boolean }
      is_org_manager_as: {
        Args: { p_actor: string; p_org: string }
        Returns: boolean
      }
      is_org_member: { Args: { target_org: string }; Returns: boolean }
      is_project_admin: { Args: { target_project: string }; Returns: boolean }
      is_project_lead: { Args: { target_project: string }; Returns: boolean }
      issue_signature_token_as: {
        Args: { p_actor: string; p_request: string; p_token_hash: string }
        Returns: Json
      }
      job_abroad: { Args: { p_booking: string }; Returns: Json }
      job_detail: { Args: { p_booking: string }; Returns: Json }
      job_documents: { Args: { p_booking: string }; Returns: Json }
      job_hiring_people: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: {
          email: string
          org_id: string
          profile_id: string
        }[]
      }
      job_messages_item: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: Json
      }
      job_messages_reads_as: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: boolean
      }
      job_previous_terms: { Args: { p_proposal: string }; Returns: Json }
      job_proposals: { Args: { p_project: string }; Returns: Json }
      job_shifts: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_worker: string
        }
        Returns: Json
      }
      job_threshold: { Args: { p_day: string }; Returns: Json }
      job_token: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      job_view: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_worker: string
        }
        Returns: Json
      }
      job_view_base: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_worker: string
        }
        Returns: Json
      }
      job_view_without_crew: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_worker: string
        }
        Returns: Json
      }
      job_view_without_shifts: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          p_worker: string
        }
        Returns: Json
      }
      join_project_documents: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      keep_assignment: {
        Args: { p_actor: string; p_assignment: string }
        Returns: Json
      }
      kordis_admin_check: { Args: { p_actor: string }; Returns: boolean }
      lapse_replacements: { Args: Record<PropertyKey, never>; Returns: number }
      leave_project_documents: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      legal_threshold_on: {
        Args: { day: string; threshold_key: string }
        Returns: {
          amount_cents: number
          created_at: string
          id: string
          key: string
          last_checked_at: string
          source_note: string
          source_url: string | null
          unit: string
          valid_from: string
          valid_until: string | null
          version: string
        }
        SetofOptions: {
          from: "*"
          to: "legal_thresholds"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      list_filter_date: { Args: { p_value: string }; Returns: string }
      list_filter_uuid: { Args: { p_value: string }; Returns: string }
      lock_dossier_as: {
        Args: { p_actor: string; p_dossier: string }
        Returns: Json
      }
      mail_wanted: {
        Args: { p_email: string; p_group: string }
        Returns: boolean
      }
      manages_booking: { Args: { target_booking: string }; Returns: boolean }
      manages_connection: {
        Args: { target_connection: string }
        Returns: boolean
      }
      manages_crew_agreement: {
        Args: { p_agreement: string }
        Returns: boolean
      }
      manages_crew_member: { Args: { p_member: string }; Returns: boolean }
      manages_inquiry: { Args: { target_inquiry: string }; Returns: boolean }
      manages_inquiry_as: {
        Args: { p_actor: string; p_org: string }
        Returns: boolean
      }
      manages_inquiry_of_as: {
        Args: { p_actor: string; p_inquiry: string }
        Returns: boolean
      }
      manages_signing: {
        Args: {
          d: Omit<
            Database["public"]["Tables"]["documents"]["Row"],
            Database["public"]["Tables"]["documents"]["ComputedFields"]
          >
          p_actor: string
        }
        Returns: boolean
      }
      manages_supplier_connection: {
        Args: { p_connection: string }
        Returns: boolean
      }
      mark_conversation_read: {
        Args: { p_booking: string; p_conversation: string }
        Returns: string
      }
      mark_notifications_read: {
        Args: { p_id?: string; p_org: string }
        Returns: number
      }
      member_missing_required: {
        Args: { p_day: string; p_profile: string; p_role: string }
        Returns: boolean
      }
      my_availability: {
        Args: { from_day: string; to_day: string }
        Returns: {
          blocked: boolean
          day: string
          held: Json
          is_available: boolean
          jobs: string[]
          rule: boolean
        }[]
      }
      my_calendar_busy: {
        Args: { from_day: string; to_day: string }
        Returns: Json
      }
      my_calendar_sources: { Args: Record<PropertyKey, never>; Returns: Json }
      my_conversations: { Args: { p_org: string }; Returns: Json }
      my_conversations_unread: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      my_data_as: { Args: { p_actor: string }; Returns: Json }
      my_data_as_without_messages: { Args: { p_actor: string }; Returns: Json }
      my_employers: { Args: Record<PropertyKey, never>; Returns: Json }
      my_inquiries: { Args: { p_org: string }; Returns: Json }
      my_inquiry: { Args: { p_inquiry: string }; Returns: Json }
      my_jobs: { Args: { p_org: string }; Returns: Json }
      my_mail_preferences: { Args: Record<PropertyKey, never>; Returns: Json }
      my_reviews: { Args: { p_org: string }; Returns: Json }
      my_shifts: { Args: { p_from: string; p_to: string }; Returns: Json }
      my_signing: { Args: { p_org: string }; Returns: Json }
      network_availability:
        | {
            Args: { from_day: string; target_profile: string; to_day: string }
            Returns: {
              day: string
              is_available: boolean
            }[]
          }
        | {
            Args: {
              except_project: string
              from_day: string
              target_profile: string
              to_day: string
            }
            Returns: {
              day: string
              is_available: boolean
            }[]
          }
      network_overview: {
        Args: { p_org: string }
        Returns: {
          accepted_at: string
          business_name: string
          certificates: Json
          city: string
          created_at: string
          ended_at: string
          groups: string[]
          id: string
          initiated_by_side: string
          invite_email: string
          invite_name: string
          last_job: string
          person_name: string
          shares_passport: boolean
          state: Database["public"]["Enums"]["connection_state"]
        }[]
      }
      network_person: { Args: { p_connection: string }; Returns: Json }
      newsletter_confirm: {
        Args: { p_ip: unknown; p_token_hash: string }
        Returns: string
      }
      newsletter_state: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["newsletter_subscriptions"]["Row"],
            Database["public"]["Tables"]["newsletter_subscriptions"]["ComputedFields"]
          >
        }
        Returns: string
      }
      newsletter_subscribe: {
        Args: { p_email: string; p_source: string; p_token_hash: string }
        Returns: boolean
      }
      newsletter_token: {
        Args: { p_purpose: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      newsletter_unsubscribe: {
        Args: { p_token_hash: string }
        Returns: string
      }
      notification_count: { Args: { p_org: string }; Returns: Json }
      notification_feed: {
        Args: {
          p_before?: string
          p_limit?: number
          p_org: string
          p_unread?: boolean
        }
        Returns: Json
      }
      notification_giver: {
        Args: {
          me: string
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
          p: Omit<
            Database["public"]["Tables"]["projects"]["Row"],
            Database["public"]["Tables"]["projects"]["ComputedFields"]
          >
        }
        Returns: string
      }
      notification_group: { Args: { p_kind: string }; Returns: string }
      notification_group_of: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: string
      }
      notification_item: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_before_planning: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_planning: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_without_ask: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_without_crew_dates: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_without_crew_jobs: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_without_inquiry_team: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_item_without_removed: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      notification_other_of_booking: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
          me: string
        }
        Returns: string
      }
      notification_other_of_connection: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["connections"]["Row"],
            Database["public"]["Tables"]["connections"]["ComputedFields"]
          >
        }
        Returns: string
      }
      notification_other_orgs: { Args: { p_org: string }; Returns: Json }
      notification_project_target: {
        Args: {
          me: string
          p: Omit<
            Database["public"]["Tables"]["projects"]["Row"],
            Database["public"]["Tables"]["projects"]["ComputedFields"]
          >
          p_day: string
        }
        Returns: Json
      }
      notification_supplier_side: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["notifications"]["Row"],
            Database["public"]["Tables"]["notifications"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      notification_time: { Args: { p_at: string }; Returns: string }
      notify_many: {
        Args: {
          p_detail: string
          p_kind: string
          p_org: string
          p_profiles: string[]
          p_subject: string
          p_table: string
        }
        Returns: string[]
      }
      notify_once: {
        Args: {
          p_detail: string
          p_kind: string
          p_org: string
          p_profiles: string[]
          p_subject: string
          p_table: string
        }
        Returns: string[]
      }
      open_dossier: { Args: { p_booking: string }; Returns: Json }
      open_responses: {
        Args: { p_connection: string; p_project: string }
        Returns: {
          answer: string
          asked_again_at: string | null
          available_days: string[] | null
          changed_at: string | null
          decided_at: string | null
          decided_by: string | null
          ends_at: string | null
          id: string
          inquiry_item_id: string
          note: string | null
          outcome: string | null
          proposed_terms_set_id: string | null
          recipient_id: string
          responded_at: string
          standing_agreement_id: string | null
          starts_at: string | null
          terms_decided_at: string | null
          terms_decided_by: string | null
          terms_decision: string | null
          terms_note: string | null
          valid_until: string
        }[]
        SetofOptions: {
          from: "*"
          to: "inquiry_responses"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      org_display_name: { Args: { p_org: string }; Returns: string }
      org_managers: { Args: { p_org: string }; Returns: string[] }
      org_owner_name: { Args: { target_org: string }; Returns: string }
      org_passport_shared_with_me: {
        Args: { target_org: string }
        Returns: boolean
      }
      own_terms_offered: { Args: { p_own_terms: string }; Returns: boolean }
      owns_calendar_source: { Args: { p_source: string }; Returns: boolean }
      party_documents: {
        Args: { p_profile: string; p_project: string }
        Returns: Json
      }
      party_people: {
        Args: { root_booking: string }
        Returns: {
          booking_id: string
          depth: number
          name: string
          worker_profile_id: string
        }[]
      }
      party_people_open: {
        Args: { p_project: string; root_booking: string }
        Returns: string[]
      }
      passport_shared_with_me: {
        Args: { target_profile: string }
        Returns: boolean
      }
      pending_crew_mails: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      pending_planning_mails: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      pending_signature_requests: { Args: { p_booking: string }; Returns: Json }
      person_assignments: {
        Args: { p_profile: string }
        Returns: {
          booking_id: string | null
          chosen_at: string | null
          confirmed_at: string | null
          created_at: string
          created_by: string | null
          crew_request_slot_id: string | null
          ends_at: string | null
          id: string
          kind: string
          org_member_id: string | null
          project_role_id: string
          shift_id: string
          signed_off_at: string | null
          starts_at: string | null
          state: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "shift_assignments"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      person_name: { Args: { p_profile: string }; Returns: string }
      person_reviews: { Args: { p_connection: string }; Returns: Json }
      pilot_invite_check: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      place_asked: {
        Args: { p_role: string; p_shift: string }
        Returns: number
      }
      place_yes: { Args: { p_role: string; p_shift: string }; Returns: number }
      plan_member: {
        Args: { p_actor: string; p_member: string; p_slots: Json }
        Returns: Json
      }
      planning_board: {
        Args: { p_from: string; p_org: string; p_to: string }
        Returns: Json
      }
      planning_confirmable: {
        Args: { p_needed: number; p_placed: number; p_project: string }
        Returns: boolean
      }
      planning_mail_rows: {
        Args: { p_ids: string[] }
        Returns: {
          audience: string
          booking_id: string
          end_time: string
          kind: string
          next_day: boolean
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shift_day: string
          shift_name: string
          shifts: Json
          start_time: string
          to_email: string
          was_end: string
          was_next_day: boolean
          was_start: string
        }[]
      }
      planning_mail_rows_without_answers: {
        Args: { p_ids: string[] }
        Returns: {
          audience: string
          booking_id: string
          end_time: string
          kind: string
          next_day: boolean
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shift_day: string
          shift_name: string
          shifts: Json
          start_time: string
          to_email: string
          was_end: string
          was_next_day: boolean
          was_start: string
        }[]
      }
      planning_mail_rows_without_crew: {
        Args: { p_ids: string[] }
        Returns: {
          audience: string
          booking_id: string
          end_time: string
          kind: string
          next_day: boolean
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shift_day: string
          shift_name: string
          shifts: Json
          start_time: string
          to_email: string
          was_end: string
          was_next_day: boolean
          was_start: string
        }[]
      }
      planning_mail_rows_without_crew_jobs: {
        Args: { p_ids: string[] }
        Returns: {
          audience: string
          booking_id: string
          end_time: string
          kind: string
          next_day: boolean
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shift_day: string
          shift_name: string
          shifts: Json
          start_time: string
          to_email: string
          was_end: string
          was_next_day: boolean
          was_start: string
        }[]
      }
      planning_mail_rows_without_replacements: {
        Args: { p_ids: string[] }
        Returns: {
          audience: string
          booking_id: string
          end_time: string
          kind: string
          next_day: boolean
          notification_id: string
          org_name: string
          person_name: string
          project_id: string
          project_name: string
          shift_day: string
          shift_name: string
          shifts: Json
          start_time: string
          to_email: string
          was_end: string
          was_next_day: boolean
          was_start: string
        }[]
      }
      planning_open: { Args: { p_project: string }; Returns: boolean }
      planning_recipients: { Args: { p_project: string }; Returns: string[] }
      planning_slots_project: {
        Args: { p_actor: string; p_slots: Json }
        Returns: string
      }
      post_booking_message: {
        Args: { p_body: string; p_booking: string }
        Returns: string
      }
      post_booking_message_as: {
        Args: { p_actor: string; p_body: string; p_booking: string }
        Returns: Record<string, unknown>
      }
      post_conversation_message: {
        Args: { p_actor: string; p_body: string; p_conversation: string }
        Returns: Json
      }
      prefill_dossier_answers: {
        Args: { target_dossier: string }
        Returns: number
      }
      prepare_agreement_signature_as: {
        Args: { p_actor: string; p_agreement: string }
        Returns: Json
      }
      prepare_dossier: {
        Args: { p_project: string; p_recipient: string }
        Returns: Json
      }
      presumption_applies: {
        Args: {
          day: string
          target_terms: Omit<
            Database["public"]["Tables"]["terms_sets"]["Row"],
            Database["public"]["Tables"]["terms_sets"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      privacy_overview: { Args: { p_org: string }; Returns: Json }
      project_abroad: { Args: { p_project: string }; Returns: Json }
      project_asks: { Args: { p_project: string }; Returns: Json }
      project_bundle_dossiers_as: {
        Args: { p_actor: string; p_project: string }
        Returns: Json
      }
      project_chain: { Args: { p_project: string }; Returns: Json }
      project_chat_reader_groups: {
        Args: { p_project: string }
        Returns: {
          lead: boolean
          org_id: string
          profile_id: string
          reader_group: string
          role: string
        }[]
      }
      project_chat_readers: { Args: { p_project: string }; Returns: string[] }
      project_contact: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["projects"]["Row"],
            Database["public"]["Tables"]["projects"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      project_contact_values: {
        Args: { p_contact: Json }
        Returns: Record<string, unknown>
      }
      project_cost_totals: {
        Args: { p_org: string }
        Returns: {
          estimate_cents: number
          full_cents: number
          project_id: string
        }[]
      }
      project_costs: { Args: { p_project: string }; Returns: Json }
      project_delete_preview: { Args: { p_project: string }; Returns: Json }
      project_detail: {
        Args: { p_project: string }
        Returns: {
          address: string
          archived_at: string
          budget_cents: number
          city: string
          client_confirmed_at: string
          client_name: string
          contact: Json
          country_code: string
          ends_on: string
          id: string
          is_auto_created: boolean
          leads: Json
          location_name: string
          name: string
          org_id: string
          people: Json
          planning_confirmed_at: string
          reference: string
          starts_on: string
          viewer: string
        }[]
      }
      project_document_reaches: {
        Args: {
          d: Omit<
            Database["public"]["Tables"]["documents"]["Row"],
            Database["public"]["Tables"]["documents"]["ComputedFields"]
          >
          p_profile: string
        }
        Returns: boolean
      }
      project_document_reaches_me: {
        Args: { p_document: string }
        Returns: boolean
      }
      project_documents: { Args: { p_project: string }; Returns: Json }
      project_history: {
        Args: { p_before: Json; p_filters: Json; p_project: string }
        Returns: Json
      }
      project_inquiries: { Args: { p_project: string }; Returns: Json }
      project_inquiry_answers: {
        Args: { p_inquiry: string; p_project: string }
        Returns: Json
      }
      project_lead_candidates: {
        Args: { p_org: string }
        Returns: {
          first_name: string
          last_name: string
          profile_id: string
        }[]
      }
      project_overview: {
        Args: { p_org: string }
        Returns: {
          archived_at: string
          city: string
          client_confirmed_at: string
          client_name: string
          country_code: string
          ends_on: string
          id: string
          is_auto_created: boolean
          leads: Json
          location_name: string
          name: string
          people: Json
          planning_confirmed_at: string
          reference: string
          starts_on: string
          viewer: string
        }[]
      }
      project_parties: { Args: { p_project: string }; Returns: Json }
      project_people: { Args: { p_project: string }; Returns: Json }
      project_places: {
        Args: { p_org: string }
        Returns: {
          can_confirm: boolean
          contact: Json
          days: number
          filled: number
          firm: number
          open_ahead: number
          project_id: string
          shifts: number
          to_choose: number
          total: number
        }[]
      }
      project_planning: { Args: { p_project: string }; Returns: Json }
      project_provisional: { Args: { p_project: string }; Returns: Json }
      project_replacement_proposals: {
        Args: { p_project: string }
        Returns: Json
      }
      project_role_certificates_json: {
        Args: { p_role: string }
        Returns: Json
      }
      project_role_choices: {
        Args: { p_org: string; p_project: string }
        Returns: {
          answered: number
          certificates: Json
          id: string
          last_project: string
          name: string
        }[]
      }
      project_role_detail: {
        Args: { p_role: string }
        Returns: {
          answers: Json
          certificates: Json
          country_code: string
          ends_on: string
          from_example: boolean
          has_invites: boolean
          headcount: number
          hiring_org_id: string
          id: string
          invited: number
          locked_dossiers: number
          name: string
          project_id: string
          starts_on: string
          used_on: number
          work_role_id: string
          work_role_listed: boolean
        }[]
      }
      project_role_has_invites: {
        Args: { target_role: string }
        Returns: boolean
      }
      project_role_questions: {
        Args: { p_role: string }
        Returns: {
          help: string
          hints: string[]
          id: string
          last_checked_at: string
          options: Json
          question: string
          review_at_completion: boolean
          sort_order: number
          source_note: string
          source_url: string
          version: string
          viewpoint_name: string
        }[]
      }
      project_roles_overview: {
        Args: { p_org: string; p_project: string }
        Returns: {
          answered: number
          certificates: Json
          country_code: string
          ends_on: string
          has_invites: boolean
          headcount: number
          hired: number
          id: string
          name: string
          proposals: number
          questions: number
          starts_on: string
        }[]
      }
      project_viewer: { Args: { p_org: string }; Returns: string }
      propose_crew_agreement: {
        Args: {
          p_actor: string
          p_agreement: string
          p_connection: string
          p_note: string
          p_rates: Json
          p_supersedes: string
          p_surcharges: Json
          p_valid_from: string
          p_valid_until: string
        }
        Returns: Json
      }
      propose_job_terms: {
        Args: {
          p_actor: string
          p_agreement?: string
          p_booking: string
          p_note?: string
          p_terms: Json
        }
        Returns: Record<string, unknown>
      }
      propose_shift_times: {
        Args: { p_actor: string; p_booking: string; p_lines: Json }
        Returns: Json
      }
      propose_standing_terms: {
        Args: {
          p_actor: string
          p_agreement: string
          p_connection: string
          p_effective_from: string
          p_name: string
          p_note?: string
          p_own_terms?: string
          p_supersedes?: string
          p_terms: Json
          p_work_roles?: string[]
        }
        Returns: Record<string, unknown>
      }
      proposed_clause: {
        Args: { p_dossier: string; p_viewpoint: string }
        Returns: string
      }
      purge_expired: { Args: Record<PropertyKey, never>; Returns: Json }
      purge_test_mails: { Args: Record<PropertyKey, never>; Returns: number }
      queue_ask_reminders: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      queue_dossiers_open: { Args: { p_today: string }; Returns: string[] }
      queue_review_asks: { Args: Record<PropertyKey, never>; Returns: Json }
      rate_limit_hit: {
        Args: {
          p_action: string
          p_key_hash: string
          p_max: number
          p_window: string
        }
        Returns: boolean
      }
      reads_replacement: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["replacement_proposals"]["Row"],
            Database["public"]["Tables"]["replacement_proposals"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      ready_recipients: {
        Args: { p_project: string }
        Returns: {
          connection_id: string
          mixed: boolean
          open_role: string
          prepared_at: string
          prepared_booking: string
          recipient_id: string
          roles: string[]
          terms_pending: boolean
          worker_profile_id: string
        }[]
      }
      recent_shift_names: { Args: { p_org: string }; Returns: Json }
      record_calendar_error: {
        Args: { p_error: string; p_source: string }
        Returns: Json
      }
      record_dossier_decision: {
        Args: { p_decision: string; p_dossier: string; p_rationale: string }
        Returns: string
      }
      register_account: {
        Args: {
          p_country: string
          p_email: string
          p_first_name: string
          p_invite_hash: string
          p_ip: unknown
          p_kind: Database["public"]["Enums"]["org_kind"]
          p_last_name: string
          p_org_name: string
          p_registration_kind: string
          p_registration_number: string
          p_sector: string
          p_trade_register_number: string
          p_user_id: string
          p_vat_number: string
          p_versions: Json
        }
        Returns: Record<string, unknown>
      }
      registration_check_cancel: { Args: { p_org: string }; Returns: undefined }
      registration_check_start: {
        Args: { p_actor: string; p_org: string }
        Returns: Record<string, unknown>
      }
      registration_invite_check: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      registration_update: {
        Args: {
          p_actor: string
          p_country: string
          p_kind: string
          p_number: string
          p_org: string
          p_trade_register: string
          p_vat: string
        }
        Returns: string
      }
      registration_verified: {
        Args: { p_number: string; p_org: string }
        Returns: string
      }
      remind_booking: {
        Args: { p_actor: string; p_booking: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      remind_country_item_as: {
        Args: { p_actor: string; p_item: string }
        Returns: Json
      }
      remind_inquiry_as: {
        Args: {
          p_actor: string
          p_inquiry: string
          p_recipient?: string
          p_request?: string
        }
        Returns: Json
      }
      remind_inquiry_as_without_project: {
        Args: { p_actor: string; p_inquiry: string; p_recipient?: string }
        Returns: Json
      }
      remind_party_documents_as: {
        Args: { p_actor: string; p_booking: string }
        Returns: Json
      }
      remind_signature_as: {
        Args: { p_actor: string; p_request: string; p_token_hash: string }
        Returns: Json
      }
      remind_supplier_invite: {
        Args: { p_actor: string; p_connection: string }
        Returns: Json
      }
      reminder_emailed: { Args: { p_id: string }; Returns: undefined }
      reminder_mails: { Args: { p_ids: string[] }; Returns: Json }
      reminder_managers: {
        Args: { p_org: string; p_project: string }
        Returns: {
          profile_id: string
        }[]
      }
      remove_ask_recipient_as: {
        Args: { p_actor: string; p_recipient: string }
        Returns: Json
      }
      remove_calendar_source: { Args: { p_source: string }; Returns: Json }
      remove_crew_member: {
        Args: {
          p_actor: string
          p_crew_member: string
          p_revoke_access?: boolean
        }
        Returns: Json
      }
      remove_member: {
        Args: { p_org: string; p_profile: string }
        Returns: string
      }
      remove_own_terms: { Args: { p_own_terms: string }; Returns: string }
      remove_project_role: { Args: { p_role: string }; Returns: string }
      remove_shift: {
        Args: { p_actor: string; p_any?: boolean; p_shift: string }
        Returns: Json
      }
      replace_calendar_busy: {
        Args: { p_busy: Json; p_source: string }
        Returns: Json
      }
      report_content: {
        Args: {
          p_kind: string
          p_message?: string
          p_page?: string
          p_rule?: string
          p_subject?: string
          p_url?: string
          p_version?: string
        }
        Returns: string
      }
      request_account_deletion_as: { Args: { p_actor: string }; Returns: Json }
      request_crew: {
        Args: {
          p_actor: string
          p_connection: string
          p_message: string
          p_slots: Json
        }
        Returns: Json
      }
      request_new_invite: { Args: { p_token_hash: string }; Returns: Json }
      reschedule_project_role: {
        Args: {
          country?: string
          ends: string
          starts: string
          target_role: string
        }
        Returns: undefined
      }
      reset_role_note: {
        Args: { p_old_note: string; p_question: string; p_role: string }
        Returns: undefined
      }
      reset_role_question: {
        Args: { p_question: string; p_role: string }
        Returns: undefined
      }
      reset_terms_answers: { Args: { p_booking: string }; Returns: undefined }
      respond_job_terms: {
        Args: { p_action: string; p_actor: string; p_proposal: string }
        Returns: Record<string, unknown>
      }
      respond_standing_terms: {
        Args: { p_action: string; p_actor: string; p_proposal: string }
        Returns: Record<string, unknown>
      }
      respond_to_booking: {
        Args: {
          p_action: string
          p_actor: string
          p_booking: string
          p_reason?: string
          p_token_hash: string
        }
        Returns: Record<string, unknown>
      }
      respond_to_booking_without_crew: {
        Args: {
          p_action: string
          p_actor: string
          p_booking: string
          p_reason?: string
          p_token_hash: string
        }
        Returns: Record<string, unknown>
      }
      respond_to_crew_agreement: {
        Args: { p_accept: boolean; p_actor: string; p_agreement: string }
        Returns: Json
      }
      respond_to_crew_shift_change: {
        Args: { p_actor: string; p_request: string; p_shift: string }
        Returns: Json
      }
      respond_to_inquiry_as: {
        Args: { p_actor: string; p_answers: Json; p_inquiry: string }
        Returns: Json
      }
      respond_to_inquiry_as_unchecked: {
        Args: { p_actor: string; p_answers: Json; p_inquiry: string }
        Returns: Json
      }
      respond_to_shift_proposal: {
        Args: { p_accept: boolean; p_actor: string; p_proposal: string }
        Returns: Json
      }
      response_asked_again: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      response_open: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      response_placed: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["inquiry_responses"]["Row"],
            Database["public"]["Tables"]["inquiry_responses"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      return_crew_name_as: {
        Args: { p_actor: string; p_reason: string; p_slot: string }
        Returns: Json
      }
      review_company_recipient: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["bookings"]["Row"],
            Database["public"]["Tables"]["bookings"]["ComputedFields"]
          >
        }
        Returns: string
      }
      review_for_booking: { Args: { p_booking: string }; Returns: Json }
      review_last_day: { Args: { p_booking: string }; Returns: string }
      review_mail_rows: {
        Args: { p_ids: string[] }
        Returns: {
          booking_id: string
          bundle_ids: string[]
          kind: string
          name: string
          notification_id: string
          profile_id: string
          project_name: string
          to_email: string
          until: string
        }[]
      }
      review_readable: { Args: { p_booking: string }; Returns: boolean }
      review_reader_side: { Args: { p_booking: string }; Returns: string }
      review_side_out: {
        Args: { p_booking: string; p_side: string }
        Returns: Json
      }
      review_term_days: { Args: Record<PropertyKey, never>; Returns: number }
      review_until: { Args: { p_booking: string }; Returns: string }
      reviews_for_profile: { Args: { p_profile: string }; Returns: Json }
      revoke_connection_invite: {
        Args: { p_connection: string }
        Returns: string
      }
      revoke_org_invite: {
        Args: { p_org: string; p_token: string }
        Returns: string
      }
      revoke_support_access: {
        Args: { target_grant: string }
        Returns: undefined
      }
      role_agreed_answers: {
        Args: { p_booking: string }
        Returns: {
          answered_at: string
          answered_by: string
          note: string
          project_role_id: string
          question_id: string
          value: string
        }[]
      }
      role_answered_at: { Args: { p_role: string }; Returns: string }
      role_answers_valid: {
        Args: { p_answers: Json; p_version: string }
        Returns: boolean
      }
      role_booking_reason: {
        Args: { p_booking: string; p_role: string }
        Returns: string
      }
      role_certificate_rows: {
        Args: { p: Json }
        Returns: {
          custom_name: string
          type_key: string
        }[]
      }
      role_certificates_valid: { Args: { p: Json }; Returns: boolean }
      role_others: { Args: { p_except: string; p_role: string }; Returns: Json }
      role_questions: {
        Args: { p_org: string }
        Returns: {
          help: string
          hints: string[]
          id: string
          last_checked_at: string
          options: Json
          question: string
          review_at_completion: boolean
          sort_order: number
          source_note: string
          source_url: string
          version: string
          viewpoint_name: string
        }[]
      }
      run_reminders: { Args: Record<PropertyKey, never>; Returns: Json }
      same_moment: { Args: { a: string; b: string }; Returns: boolean }
      save_booking_draft: {
        Args: {
          p_agreement?: string
          p_booking?: string
          p_connection?: string
          p_crew_request?: string
          p_deadline?: string
          p_email?: string
          p_ends?: string
          p_message?: string
          p_name?: string
          p_parent?: string
          p_project: string
          p_roles?: string[]
          p_starts?: string
          p_supervision?: string
          p_supervision_checks?: Json
          p_terms?: Json
          p_terms_note?: string
        }
        Returns: Record<string, unknown>
      }
      save_calendar_source: {
        Args: {
          p_actor: string
          p_address_encrypted: string
          p_busy: Json
          p_name: string
          p_provider: string
          p_source: string
        }
        Returns: Json
      }
      save_inquiry_draft: {
        Args: {
          p_connections?: string[]
          p_feedback_by?: string
          p_groups?: string[]
          p_inquiry?: string
          p_items?: Json
          p_message?: string
          p_org: string
          p_title?: string
        }
        Returns: Record<string, unknown>
      }
      save_own_terms: {
        Args: {
          p_name: string
          p_org: string
          p_own_terms: string
          p_terms: Json
        }
        Returns: {
          outcome: string
          own_terms_id: string
          terms_set_id: string
        }[]
      }
      save_project_inquiry: {
        Args: {
          p_feedback_by: string
          p_inquiry: string
          p_items: Json
          p_message: string
          p_people: Json
          p_project: string
          p_suppliers: Json
        }
        Returns: Json
      }
      save_project_role: {
        Args: {
          p_answers?: Json
          p_certificates?: Json
          p_headcount: number
          p_name: string
          p_role: string
        }
        Returns: string
      }
      save_shift: {
        Args: {
          p_actor: string
          p_day: string
          p_ends: string
          p_name: string
          p_needs: Json
          p_project: string
          p_shift: string
          p_starts: string
        }
        Returns: Json
      }
      save_shift_inquiry_draft: {
        Args: {
          p_connections?: string[]
          p_feedback_by?: string
          p_groups?: string[]
          p_inquiry?: string
          p_items?: Json
          p_message?: string
          p_org: string
          p_title?: string
        }
        Returns: Record<string, unknown>
      }
      save_work_role: {
        Args: {
          p_answers?: Json
          p_certificates: Json
          p_name: string
          p_org: string
          p_role: string
        }
        Returns: {
          id: string
          outcome: string
        }[]
      }
      send_booking_invite: {
        Args: { p_actor: string; p_booking: string; p_token_hash: string }
        Returns: Record<string, unknown>
      }
      send_inquiry_as: {
        Args: { p_actor: string; p_inquiry: string; p_tokens: Json }
        Returns: Json
      }
      send_inquiry_as_without_names: {
        Args: { p_actor: string; p_inquiry: string; p_tokens: Json }
        Returns: Json
      }
      send_or_merge_inquiry_as: {
        Args: { p_actor: string; p_inquiry: string; p_tokens: Json }
        Returns: Json
      }
      send_project_inquiry_as: {
        Args: { p_actor: string; p_inquiry: string; p_tokens: Json }
        Returns: Json
      }
      send_signal: {
        Args: { p_event: string; p_topic: string }
        Returns: undefined
      }
      set_assignment_role: {
        Args: { p_actor: string; p_assignment: string; p_role: string }
        Returns: Json
      }
      set_booking_shifts: {
        Args: { p_actor: string; p_booking: string; p_slots: Json }
        Returns: Json
      }
      set_calendar_source: {
        Args: { p_counts: boolean; p_name: string; p_source: string }
        Returns: Json
      }
      set_conversation_muted: {
        Args: { p_booking: string; p_conversation: string; p_muted: boolean }
        Returns: string
      }
      set_crew_member_roles: {
        Args: {
          p_actor: string
          p_crew_member: string
          p_new_names?: string[]
          p_roles: string[]
        }
        Returns: Json
      }
      set_crew_role_link: {
        Args: {
          p_actor: string
          p_client_role: string
          p_own_role: string
          p_supplier_org: string
        }
        Returns: Json
      }
      set_crew_share: {
        Args: { p_actor: string; p_member: string; p_on: boolean }
        Returns: Json
      }
      set_crew_supply: {
        Args: { p_on: boolean; p_org: string }
        Returns: string
      }
      set_crew_visible: {
        Args: { p_actor: string; p_connection: string; p_on: boolean }
        Returns: Json
      }
      set_dossier_answer: {
        Args: {
          new_note?: string
          new_value: string
          shown_facts?: string
          target_dossier: string
          target_question: string
        }
        Returns: string
      }
      set_employer_passport_sharing: {
        Args: { p_org: string; p_share: boolean }
        Returns: string
      }
      set_mail_preference: {
        Args: { p_by_email: boolean; p_group: string }
        Returns: boolean
      }
      set_member_role: {
        Args: {
          p_org: string
          p_profile: string
          p_role: Database["public"]["Enums"]["org_role"]
        }
        Returns: string
      }
      set_passport_sharing: {
        Args: { share: boolean; target_connection: string }
        Returns: undefined
      }
      set_project_archived: {
        Args: { p_archived: boolean; p_project: string }
        Returns: string
      }
      set_project_budget: {
        Args: { p_cents: number; p_org: string; p_project: string }
        Returns: undefined
      }
      set_project_client_confirmed: {
        Args: { p_confirmed: boolean; p_project: string }
        Returns: string
      }
      set_project_leads: {
        Args: { p_leads: string[]; p_project: string }
        Returns: undefined
      }
      set_project_site: {
        Args: {
          p_address: string
          p_email: string
          p_name: string
          p_parking?: string
          p_phone: string
          p_project: string
        }
        Returns: undefined
      }
      set_viewpoint_note: {
        Args: {
          p_clause: string
          p_dossier: string
          p_include: boolean
          p_note: string
          p_viewpoint: string
        }
        Returns: string
      }
      setting_int: { Args: { setting_key: string }; Returns: number }
      shared_certificates: { Args: { p_connection: string }; Returns: Json }
      shift_availability: {
        Args: { p_profiles: string[]; p_shift: string }
        Returns: {
          answer: string
          profile_id: string
        }[]
      }
      shift_day: { Args: { p_at: string }; Returns: string }
      shift_like: {
        Args: {
          p_day: string
          p_ends: string
          p_name: string
          p_project: string
          p_starts: string
        }
        Returns: string
      }
      shift_mail_line: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["shifts"]["Row"],
            Database["public"]["Tables"]["shifts"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      shift_mail_line_was: {
        Args: {
          p_was_ends: string
          p_was_starts: string
          s: Omit<
            Database["public"]["Tables"]["shifts"]["Row"],
            Database["public"]["Tables"]["shifts"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      shift_moments: {
        Args: { p_day: string; p_ends: string; p_starts: string }
        Returns: Record<string, unknown>
      }
      shift_need_view: {
        Args: { p_needed: number; p_role: string; p_shift: string }
        Returns: Json
      }
      shift_proposal_settle: {
        Args: { p_actor: string; p_proposal: string }
        Returns: undefined
      }
      shifts_without_answer: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      sign_off: {
        Args: { p_actor: string; p_assignments: string[]; p_proposal?: Json }
        Returns: Json
      }
      signal_documents: { Args: { p_documents: string[] }; Returns: undefined }
      signal_org_once: {
        Args: { p_event: string; p_org: string }
        Returns: undefined
      }
      signal_topic_allowed: { Args: { p_topic: string }; Returns: boolean }
      signature_request_status: {
        Args: {
          sr: Omit<
            Database["public"]["Tables"]["signature_requests"]["Row"],
            Database["public"]["Tables"]["signature_requests"]["ComputedFields"]
          >
        }
        Returns: string
      }
      signature_token: {
        Args: { p_token_hash: string }
        Returns: Record<string, unknown>
      }
      signing_document: { Args: { p_request: string }; Returns: Json }
      signing_party_org: {
        Args: {
          d: Omit<
            Database["public"]["Tables"]["documents"]["Row"],
            Database["public"]["Tables"]["documents"]["ComputedFields"]
          >
          sr: Omit<
            Database["public"]["Tables"]["signature_requests"]["Row"],
            Database["public"]["Tables"]["signature_requests"]["ComputedFields"]
          >
        }
        Returns: string
      }
      signing_status: {
        Args: {
          d: Omit<
            Database["public"]["Tables"]["documents"]["Row"],
            Database["public"]["Tables"]["documents"]["ComputedFields"]
          >
          sr: Omit<
            Database["public"]["Tables"]["signature_requests"]["Row"],
            Database["public"]["Tables"]["signature_requests"]["ComputedFields"]
          >
        }
        Returns: string
      }
      signing_view: {
        Args: {
          sr: Omit<
            Database["public"]["Tables"]["signature_requests"]["Row"],
            Database["public"]["Tables"]["signature_requests"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      signing_waiting: { Args: { p_org: string }; Returns: number }
      slot_holds: { Args: { p_state: string }; Returns: boolean }
      snapshot_hash_of: { Args: { p_snapshot: Json }; Returns: string }
      staff_certificates: {
        Args: { p_member: string; p_profile: string }
        Returns: Json
      }
      staff_member: { Args: { p_member: string }; Returns: Json }
      staff_overview: { Args: { p_org: string }; Returns: Json }
      staff_rate_now: { Args: { p_member: string }; Returns: Json }
      standing_agreement_names: {
        Args: { target_connection: string }
        Returns: {
          effective_from: string
          id: string
          name: string
        }[]
      }
      stands_on_shift: { Args: { p_shift: string }; Returns: boolean }
      start_conversation: {
        Args: { p_actor: string; p_kind: string; p_org: string; p_with: string }
        Returns: Json
      }
      start_conversation_without_supplier: {
        Args: { p_actor: string; p_kind: string; p_org: string; p_with: string }
        Returns: Json
      }
      start_dossier: { Args: { target_booking: string }; Returns: string }
      start_names: {
        Args: { p_actor: string; p_org: string }
        Returns: {
          day: string
          person: string
          project_id: string
          recipient_id: string
          supplier_org_id: string
          valid_until: string
        }[]
      }
      start_overview: { Args: { p_org: string }; Returns: Json }
      start_places: {
        Args: { p_actor: string; p_org: string }
        Returns: {
          day: string
          firm: number
          needed: number
          placed: number
          project_id: string
          role_id: string
          shift_id: string
        }[]
      }
      start_tasks: { Args: { p_group: string; p_org: string }; Returns: Json }
      submit_country_item: {
        Args: { p_file_path?: string; p_item: string; p_reference?: string }
        Returns: Json
      }
      submit_intake: {
        Args: { p_answers: Json }
        Returns: {
          intake_id: string
          outcome: string
          valid_until: string
        }[]
      }
      submit_review: {
        Args: {
          p_actor: string
          p_answers: Json
          p_booking: string
          p_note: string
        }
        Returns: Json
      }
      submit_signature_as: {
        Args: {
          p_actor: string
          p_document_hash: string
          p_ip: unknown
          p_name: string
          p_request: string
          p_token_hash: string
          p_user_agent: string
        }
        Returns: Json
      }
      supervision_points_at_client: {
        Args: { p_checks: Json; p_supervision: string }
        Returns: boolean
      }
      supplier_overview: { Args: { p_org: string }; Returns: Json }
      supplier_overview_without_reminder: {
        Args: { p_org: string }
        Returns: Json
      }
      supplier_reminded_today: {
        Args: {
          sc: Omit<
            Database["public"]["Tables"]["supplier_connections"]["Row"],
            Database["public"]["Tables"]["supplier_connections"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      supplier_side_of: {
        Args: {
          p_actor: string
          sc: Omit<
            Database["public"]["Tables"]["supplier_connections"]["Row"],
            Database["public"]["Tables"]["supplier_connections"]["ComputedFields"]
          >
        }
        Returns: string
      }
      supplies_crew_request: { Args: { p_request: string }; Returns: boolean }
      t: { Args: { field: Json; locale?: string }; Returns: string }
      take_replacement: {
        Args: { p_actor: string; p_proposal: string }
        Returns: Json
      }
      team_availability: {
        Args: { p_profile: string; p_shifts: string[] }
        Returns: string
      }
      team_candidates: {
        Args: { p_project: string; p_roles: string[]; p_shifts: string[] }
        Returns: Json
      }
      team_certificates: {
        Args: { p_day: string; p_profile: string; p_roles: string[] }
        Returns: string
      }
      team_invites: {
        Args: { p_org: string }
        Returns: {
          created_at: string
          email: string
          expires_at: string
          id: string
          role: Database["public"]["Enums"]["org_role"]
        }[]
      }
      team_members: {
        Args: { p_org: string }
        Returns: {
          email: string
          first_name: string
          joined_at: string
          last_name: string
          last_sign_in_at: string
          lead_projects: number
          profile_id: string
          role: Database["public"]["Enums"]["org_role"]
        }[]
      }
      terms_facts_of: {
        Args: { target_booking: string }
        Returns: {
          both_sides_proposed: boolean
          deviates_from_standing: boolean
          first_side: string
          proposals: number
          rate_unit: string
        }[]
      }
      terms_fingerprint: { Args: { target_booking: string }; Returns: string }
      terms_hourly_equivalent: {
        Args: {
          target_terms: Omit<
            Database["public"]["Tables"]["terms_sets"]["Row"],
            Database["public"]["Tables"]["terms_sets"]["ComputedFields"]
          >
        }
        Returns: number
      }
      terms_set_in_use: { Args: { target: string }; Returns: boolean }
      terms_surcharges: {
        Args: {
          t: Omit<
            Database["public"]["Tables"]["terms_sets"]["Row"],
            Database["public"]["Tables"]["terms_sets"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      terms_values: { Args: { target: string }; Returns: Json }
      transfer_ownership: {
        Args: { new_owner: string; target_org: string }
        Returns: undefined
      }
      unassign_crew_slot: {
        Args: { p_actor: string; p_slots: string[] }
        Returns: Json
      }
      update_ask_message_as: {
        Args: {
          p_actor: string
          p_feedback_by: string
          p_inquiry: string
          p_message: string
        }
        Returns: Json
      }
      update_ask_recipient_as: {
        Args: {
          p_actor: string
          p_again?: string[]
          p_feedback_by?: string
          p_items: string[]
          p_recipient: string
        }
        Returns: Json
      }
      update_project: {
        Args: {
          p_address?: string
          p_budget?: number
          p_budget_set?: boolean
          p_city?: string
          p_client?: string
          p_contact?: Json
          p_country?: string
          p_ends: string
          p_leads?: string[]
          p_location?: string
          p_name: string
          p_project: string
          p_reference?: string
          p_starts: string
        }
        Returns: {
          names: string[]
          outcome: string
        }[]
      }
      use_free_dossier: { Args: { target_org: string }; Returns: undefined }
      view_crew_request: { Args: { p_request: string }; Returns: Json }
      withdraw_agreement_as: {
        Args: { p_actor: string; p_document: string }
        Returns: Json
      }
      withdraw_crew_request: {
        Args: { p_actor: string; p_request: string }
        Returns: Json
      }
      withdraw_crew_slot: {
        Args: { p_actor: string; p_assignment: string }
        Returns: Json
      }
      withdraw_dossier_as: {
        Args: { p_actor: string; p_dossier: string; p_reason: string }
        Returns: Record<string, unknown>
      }
      work_role_certificates_json: { Args: { p_role: string }; Returns: Json }
      work_role_projects: {
        Args: { p_work_role: string }
        Returns: {
          city: string
          client_confirmed_at: string
          ends_on: string
          location_name: string
          name: string
          places: number
          planning_confirmed_at: string
          project_id: string
          shifts: number
          starts_on: string
        }[]
      }
      work_roles_overview: {
        Args: { p_org: string }
        Returns: {
          answers: Json
          certificates: Json
          example_key: string
          has_answers: boolean
          id: string
          name: string
          used_on: number
        }[]
      }
      worker_org_of: { Args: { p_profile: string }; Returns: string }
      worker_proposals: { Args: { p_project: string }; Returns: Json }
      worker_shift_clash: {
        Args: {
          a: Omit<
            Database["public"]["Tables"]["shift_assignments"]["Row"],
            Database["public"]["Tables"]["shift_assignments"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      works_for_org: { Args: { target_org: string }; Returns: boolean }
    }
    Enums: {
      agreement_state: "draft" | "awaiting_signature" | "signed" | "withdrawn"
      booking_state: "draft" | "sent" | "accepted" | "declined" | "cancelled"
      chain_kind: "direct" | "subcontract"
      connection_state: "invited" | "active" | "ended"
      crew_request_state:
        | "new"
        | "viewed"
        | "assigned"
        | "declined"
        | "expired"
        | "cancelled"
      document_state: "added" | "awaiting_signature" | "signed"
      dossier_outcome: "independent" | "attention" | "doubt"
      dossier_state: "draft" | "locked" | "withdrawn"
      foreign_item_state:
        | "not_required"
        | "to_submit"
        | "submitted"
        | "overdue"
        | "self_check"
      inquiry_state: "draft" | "sent" | "closed" | "cancelled"
      org_kind: "company" | "sole_trader"
      org_role: "owner" | "planner" | "project_lead" | "employee" | "crew"
      standing_agreement_state:
        | "draft"
        | "proposed"
        | "awaiting_signature"
        | "signed"
        | "ended"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      agreement_state: ["draft", "awaiting_signature", "signed", "withdrawn"],
      booking_state: ["draft", "sent", "accepted", "declined", "cancelled"],
      chain_kind: ["direct", "subcontract"],
      connection_state: ["invited", "active", "ended"],
      crew_request_state: [
        "new",
        "viewed",
        "assigned",
        "declined",
        "expired",
        "cancelled",
      ],
      document_state: ["added", "awaiting_signature", "signed"],
      dossier_outcome: ["independent", "attention", "doubt"],
      dossier_state: ["draft", "locked", "withdrawn"],
      foreign_item_state: [
        "not_required",
        "to_submit",
        "submitted",
        "overdue",
        "self_check",
      ],
      inquiry_state: ["draft", "sent", "closed", "cancelled"],
      org_kind: ["company", "sole_trader"],
      org_role: ["owner", "planner", "project_lead", "employee", "crew"],
      standing_agreement_state: [
        "draft",
        "proposed",
        "awaiting_signature",
        "signed",
        "ended",
      ],
    },
  },
} as const
