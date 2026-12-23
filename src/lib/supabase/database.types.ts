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
      badges: {
        Row: {
          active: boolean
          category: string
          code: string
          created_at: string
          description_cs: string
          description_en: string
          icon: string
          is_unique: boolean
          name_cs: string
          name_en: string
          rarity: Database["public"]["Enums"]["badge_rarity"]
          sort: number
          threshold: number | null
        }
        Insert: {
          active?: boolean
          category: string
          code: string
          created_at?: string
          description_cs: string
          description_en: string
          icon: string
          is_unique?: boolean
          name_cs: string
          name_en: string
          rarity?: Database["public"]["Enums"]["badge_rarity"]
          sort?: number
          threshold?: number | null
        }
        Update: {
          active?: boolean
          category?: string
          code?: string
          created_at?: string
          description_cs?: string
          description_en?: string
          icon?: string
          is_unique?: boolean
          name_cs?: string
          name_en?: string
          rarity?: Database["public"]["Enums"]["badge_rarity"]
          sort?: number
          threshold?: number | null
        }
        Relationships: []
      }
      crew_badges: {
        Row: {
          awarded_at: string
          badge_code: string
          context_key: string
          crew_id: string
          id: string
        }
        Insert: {
          awarded_at?: string
          badge_code: string
          context_key?: string
          crew_id: string
          id?: string
        }
        Update: {
          awarded_at?: string
          badge_code?: string
          context_key?: string
          crew_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_badges_badge_code_fkey"
            columns: ["badge_code"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "crew_badges_crew_id_fkey"
            columns: ["crew_id"]
            isOneToOne: false
            referencedRelation: "crews"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_members: {
        Row: {
          crew_id: string
          is_home: boolean
          joined_at: string
          role: Database["public"]["Enums"]["crew_role"]
          status: Database["public"]["Enums"]["crew_member_status"]
          user_id: string
        }
        Insert: {
          crew_id: string
          is_home?: boolean
          joined_at?: string
          role?: Database["public"]["Enums"]["crew_role"]
          status?: Database["public"]["Enums"]["crew_member_status"]
          user_id: string
        }
        Update: {
          crew_id?: string
          is_home?: boolean
          joined_at?: string
          role?: Database["public"]["Enums"]["crew_role"]
          status?: Database["public"]["Enums"]["crew_member_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crew_members_crew_id_fkey"
            columns: ["crew_id"]
            isOneToOne: false
            referencedRelation: "crews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crew_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      crews: {
        Row: {
          approved_at: string | null
          cover_format: string | null
          cover_key: string | null
          created_at: string
          description: string | null
          facebook_url: string | null
          focus: string | null
          founder_id: string
          id: string
          instagram_url: string | null
          join_policy: Database["public"]["Enums"]["crew_join_policy"]
          logo_format: string | null
          logo_key: string | null
          name: string
          name_key: string
          organizer_requested_at: string | null
          rejection_reason: string | null
          slug: string
          status: Database["public"]["Enums"]["crew_status"]
          tiktok_url: string | null
          updated_at: string
          website_url: string | null
          youtube_url: string | null
        }
        Insert: {
          approved_at?: string | null
          cover_format?: string | null
          cover_key?: string | null
          created_at?: string
          description?: string | null
          facebook_url?: string | null
          focus?: string | null
          founder_id: string
          id?: string
          instagram_url?: string | null
          join_policy?: Database["public"]["Enums"]["crew_join_policy"]
          logo_format?: string | null
          logo_key?: string | null
          name: string
          name_key: string
          organizer_requested_at?: string | null
          rejection_reason?: string | null
          slug: string
          status?: Database["public"]["Enums"]["crew_status"]
          tiktok_url?: string | null
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          approved_at?: string | null
          cover_format?: string | null
          cover_key?: string | null
          created_at?: string
          description?: string | null
          facebook_url?: string | null
          focus?: string | null
          founder_id?: string
          id?: string
          instagram_url?: string | null
          join_policy?: Database["public"]["Enums"]["crew_join_policy"]
          logo_format?: string | null
          logo_key?: string | null
          name?: string
          name_key?: string
          organizer_requested_at?: string | null
          rejection_reason?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["crew_status"]
          tiktok_url?: string | null
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crews_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dream_cars: {
        Row: {
          created_at: string
          id: string
          linked_vehicle_id: string | null
          make: string
          model: string
          note: string | null
          owner_id: string
          photo_format: string | null
          photo_key: string | null
          position: number
          status: Database["public"]["Enums"]["dream_status"]
          updated_at: string
          visibility: Database["public"]["Enums"]["visibility"]
          year_from: number | null
          year_to: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          linked_vehicle_id?: string | null
          make: string
          model: string
          note?: string | null
          owner_id: string
          photo_format?: string | null
          photo_key?: string | null
          position?: number
          status?: Database["public"]["Enums"]["dream_status"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["visibility"]
          year_from?: number | null
          year_to?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          linked_vehicle_id?: string | null
          make?: string
          model?: string
          note?: string | null
          owner_id?: string
          photo_format?: string | null
          photo_key?: string | null
          position?: number
          status?: Database["public"]["Enums"]["dream_status"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["visibility"]
          year_from?: number | null
          year_to?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "dream_cars_linked_vehicle_id_fkey"
            columns: ["linked_vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dream_cars_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attempts: number
          created_at: string
          id: string
          last_error: string | null
          locale: string
          payload: Json
          provider_id: string | null
          send_after: string
          sent_at: string | null
          status: Database["public"]["Enums"]["email_status"]
          template: string
          to_email: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          locale?: string
          payload?: Json
          provider_id?: string | null
          send_after?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          template: string
          to_email: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          locale?: string
          payload?: Json
          provider_id?: string | null
          send_after?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          template?: string
          to_email?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_cohosts: {
        Row: {
          created_at: string
          created_by: string | null
          decided_at: string | null
          event_id: string
          invited_by_host: boolean
          organizer_id: string
          status: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          event_id: string
          invited_by_host: boolean
          organizer_id: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          event_id?: string
          invited_by_host?: boolean
          organizer_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_cohosts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_cohosts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_cohosts_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "organizers"
            referencedColumns: ["id"]
          },
        ]
      }
      event_media_requests: {
        Row: {
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          message: string | null
          skills: string[]
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_email: string
          contact_phone: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_message?: string | null
          event_id: string
          id?: string
          message?: string | null
          skills?: string[]
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_email?: string
          contact_phone?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_message?: string | null
          event_id?: string
          id?: string
          message?: string | null
          skills?: string[]
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_media_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_media_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_media_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_media_info: {
        Row: {
          approved_body: string | null
          approved_body_en: string | null
          event_id: string
          rejected_body: string | null
          rejected_body_en: string | null
          updated_at: string
        }
        Insert: {
          approved_body?: string | null
          approved_body_en?: string | null
          event_id: string
          rejected_body?: string | null
          rejected_body_en?: string | null
          updated_at?: string
        }
        Update: {
          approved_body?: string | null
          approved_body_en?: string | null
          event_id?: string
          rejected_body?: string | null
          rejected_body_en?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_media_info_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_participant_info: {
        Row: {
          body: string | null
          body_en: string | null
          event_id: string
          payment_body: string | null
          payment_body_en: string | null
          rejection_body: string | null
          rejection_body_en: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          body?: string | null
          body_en?: string | null
          event_id: string
          payment_body?: string | null
          payment_body_en?: string | null
          rejection_body?: string | null
          rejection_body_en?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string | null
          body_en?: string | null
          event_id?: string
          payment_body?: string | null
          payment_body_en?: string | null
          rejection_body?: string | null
          rejection_body_en?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_participant_info_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_participant_info_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_photos: {
        Row: {
          caption: string | null
          created_at: string
          event_id: string
          height: number | null
          id: string
          photo_format: string
          photo_key: string
          uploaded_by: string | null
          width: number | null
        }
        Insert: {
          caption?: string | null
          created_at?: string
          event_id: string
          height?: number | null
          id?: string
          photo_format: string
          photo_key: string
          uploaded_by?: string | null
          width?: number | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          event_id?: string
          height?: number | null
          id?: string
          photo_format?: string
          photo_key?: string
          uploaded_by?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "event_photos_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_photos_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_questions: {
        Row: {
          created_at: string
          event_id: string
          id: string
          kind: Database["public"]["Enums"]["event_question_kind"]
          label: string
          options: string[] | null
          position: number
          required: boolean
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          kind: Database["public"]["Enums"]["event_question_kind"]
          label: string
          options?: string[] | null
          position?: number
          required?: boolean
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["event_question_kind"]
          label?: string
          options?: string[] | null
          position?: number
          required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "event_questions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registration_notes: {
        Row: {
          note: string
          registration_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          note: string
          registration_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          note?: string
          registration_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registration_notes_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registration_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registration_reviews: {
        Row: {
          draft_message: string | null
          draft_reason: Database["public"]["Enums"]["rejection_reason"] | null
          draft_status:
            | Database["public"]["Enums"]["registration_status"]
            | null
          rating: number | null
          registration_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          draft_message?: string | null
          draft_reason?: Database["public"]["Enums"]["rejection_reason"] | null
          draft_status?:
            | Database["public"]["Enums"]["registration_status"]
            | null
          rating?: number | null
          registration_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          draft_message?: string | null
          draft_reason?: Database["public"]["Enums"]["rejection_reason"] | null
          draft_status?:
            | Database["public"]["Enums"]["registration_status"]
            | null
          rating?: number | null
          registration_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registration_reviews_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registration_reviews_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        Insert: {
          answers?: Json
          attendance_confirmed_at?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          reg_number?: number
          confirm_requested_at?: string | null
          consent_at?: string
          contact_email: string
          contact_phone: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_message?: string | null
          event_id: string
          id?: string
          info_replied_at?: string | null
          info_reply?: string | null
          info_request?: string | null
          info_requested_at?: string | null
          message?: string | null
          offer_message?: string | null
          offered_at?: string | null
          offered_zone_id?: string | null
          paid_at?: string | null
          paid_by?: string | null
          private_vehicle_ack?: boolean
          rejection_reason?:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status?: Database["public"]["Enums"]["registration_status"]
          updated_at?: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        Update: {
          answers?: Json
          attendance_confirmed_at?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          reg_number?: number
          confirm_requested_at?: string | null
          consent_at?: string
          contact_email?: string
          contact_phone?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_message?: string | null
          event_id?: string
          id?: string
          info_replied_at?: string | null
          info_reply?: string | null
          info_request?: string | null
          info_requested_at?: string | null
          message?: string | null
          offer_message?: string | null
          offered_at?: string | null
          offered_zone_id?: string | null
          paid_at?: string | null
          paid_by?: string | null
          private_vehicle_ack?: boolean
          rejection_reason?:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status?: Database["public"]["Enums"]["registration_status"]
          updated_at?: string
          user_id?: string
          vehicle_id?: string
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "event_zones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_offered_zone_id_fkey"
            columns: ["offered_zone_id"]
            isOneToOne: false
            referencedRelation: "event_zones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_zone_texts: {
        Row: {
          approved_body: string | null
          approved_body_en: string | null
          paid_body: string | null
          paid_body_en: string | null
          updated_at: string
          zone_id: string
        }
        Insert: {
          approved_body?: string | null
          approved_body_en?: string | null
          paid_body?: string | null
          paid_body_en?: string | null
          updated_at?: string
          zone_id: string
        }
        Update: {
          approved_body?: string | null
          approved_body_en?: string | null
          paid_body?: string | null
          paid_body_en?: string | null
          updated_at?: string
          zone_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_zone_texts_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: true
            referencedRelation: "event_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      event_zones: {
        Row: {
          capacity: number | null
          created_at: string
          event_id: string
          id: string
          name: string
          position: number
        }
        Insert: {
          capacity?: number | null
          created_at?: string
          event_id: string
          id?: string
          name: string
          position?: number
        }
        Update: {
          capacity?: number | null
          created_at?: string
          event_id?: string
          id?: string
          name?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_zones_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          access: Database["public"]["Enums"]["event_access"]
          auto_approve: boolean
          capacity: number | null
          category: Database["public"]["Enums"]["event_category"]
          confirm_days_before: number | null
          country: string | null
          cover_format: string | null
          cover_path: string | null
          created_at: string
          description: string | null
          ends_at: string
          facebook_url: string | null
          hold_decisions: boolean
          id: string
          instagram_url: string | null
          lat: number | null
          lng: number | null
          media_capacity: number | null
          media_enabled: boolean
          min_photos: number
          organizer_id: string
          program: string | null
          published_at: string | null
          registration_closes_at: string | null
          registration_opens_at: string | null
          registration_verified_opens_at: string | null
          rules: string | null
          season_id: string | null
          selection_criteria: string | null
          slug: string
          starts_at: string
          status: Database["public"]["Enums"]["event_status"]
          tiktok_url: string | null
          timezone: string
          title: string
          updated_at: string
          venue_address: string | null
          venue_name: string | null
          verified_head_start_hours: number
          verified_priority: boolean
          website_url: string | null
          exhibitor_info: string | null
          payment_required: boolean
          tickets_note: string | null
          tickets_url: string | null
          youtube_url: string | null
        }
        Insert: {
          access?: Database["public"]["Enums"]["event_access"]
          auto_approve?: boolean
          capacity?: number | null
          category?: Database["public"]["Enums"]["event_category"]
          confirm_days_before?: number | null
          country?: string | null
          cover_format?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          ends_at: string
          facebook_url?: string | null
          hold_decisions?: boolean
          id?: string
          instagram_url?: string | null
          lat?: number | null
          lng?: number | null
          media_capacity?: number | null
          media_enabled?: boolean
          min_photos?: number
          organizer_id: string
          program?: string | null
          published_at?: string | null
          registration_closes_at?: string | null
          registration_opens_at?: string | null
          registration_verified_opens_at?: string | null
          rules?: string | null
          season_id?: string | null
          selection_criteria?: string | null
          slug: string
          starts_at: string
          status?: Database["public"]["Enums"]["event_status"]
          tiktok_url?: string | null
          timezone?: string
          title: string
          updated_at?: string
          venue_address?: string | null
          venue_name?: string | null
          verified_head_start_hours?: number
          verified_priority?: boolean
          website_url?: string | null
          exhibitor_info?: string | null
          payment_required?: boolean
          tickets_note?: string | null
          tickets_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          access?: Database["public"]["Enums"]["event_access"]
          auto_approve?: boolean
          capacity?: number | null
          category?: Database["public"]["Enums"]["event_category"]
          confirm_days_before?: number | null
          country?: string | null
          cover_format?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string
          facebook_url?: string | null
          hold_decisions?: boolean
          id?: string
          instagram_url?: string | null
          lat?: number | null
          lng?: number | null
          media_capacity?: number | null
          media_enabled?: boolean
          min_photos?: number
          organizer_id?: string
          program?: string | null
          published_at?: string | null
          registration_closes_at?: string | null
          registration_opens_at?: string | null
          registration_verified_opens_at?: string | null
          rules?: string | null
          season_id?: string | null
          selection_criteria?: string | null
          slug?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["event_status"]
          tiktok_url?: string | null
          timezone?: string
          title?: string
          updated_at?: string
          venue_address?: string | null
          venue_name?: string | null
          verified_head_start_hours?: number
          verified_priority?: boolean
          website_url?: string | null
          exhibitor_info?: string | null
          payment_required?: boolean
          tickets_note?: string | null
          tickets_url?: string | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "organizers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          contact_email: string | null
          created_at: string
          id: string
          message: string
          page_path: string | null
          resolved_at: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          contact_email?: string | null
          created_at?: string
          id?: string
          message: string
          page_path?: string | null
          resolved_at?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          id?: string
          message?: string
          page_path?: string | null
          resolved_at?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_broadcasts: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          recipient_count: number
          segment: Database["public"]["Enums"]["broadcast_segment"]
          subject: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          event_id: string
          id?: string
          recipient_count?: number
          segment: Database["public"]["Enums"]["broadcast_segment"]
          subject: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          event_id?: string
          id?: string
          recipient_count?: number
          segment?: Database["public"]["Enums"]["broadcast_segment"]
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_broadcasts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_broadcasts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          event_id: string | null
          id: string
          payload: Json
          read_at: string | null
          registration_id: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
          visible_from: string | null
        }
        Insert: {
          created_at?: string
          event_id?: string | null
          id?: string
          payload?: Json
          read_at?: string | null
          registration_id?: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
          visible_from?: string | null
        }
        Update: {
          created_at?: string
          event_id?: string | null
          id?: string
          payload?: Json
          read_at?: string | null
          registration_id?: string | null
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
          visible_from?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizer_follows: {
        Row: {
          created_at: string
          follower_id: string
          organizer_id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          organizer_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          organizer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizer_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizer_follows_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "organizers"
            referencedColumns: ["id"]
          },
        ]
      }
      organizer_members: {
        Row: {
          added_by: string | null
          created_at: string
          organizer_id: string
          user_id: string
        }
        Insert: {
          added_by?: string | null
          created_at?: string
          organizer_id: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          organizer_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizer_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizer_members_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "organizers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizer_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizers: {
        Row: {
          created_at: string
          crew_id: string | null
          description: string | null
          facebook_url: string | null
          id: string
          instagram_url: string | null
          logo_format: string | null
          logo_key: string | null
          name: string
          profile_id: string | null
          show_past_events: boolean
          slug: string
          status: Database["public"]["Enums"]["organizer_status"]
          tiktok_url: string | null
          updated_at: string
          website_url: string | null
          youtube_url: string | null
        }
        Insert: {
          created_at?: string
          crew_id?: string | null
          description?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          logo_format?: string | null
          logo_key?: string | null
          name: string
          profile_id?: string | null
          show_past_events?: boolean
          slug: string
          status?: Database["public"]["Enums"]["organizer_status"]
          tiktok_url?: string | null
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          created_at?: string
          crew_id?: string | null
          description?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          logo_format?: string | null
          logo_key?: string | null
          name?: string
          profile_id?: string | null
          show_past_events?: boolean
          slug?: string
          status?: Database["public"]["Enums"]["organizer_status"]
          tiktok_url?: string | null
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizers_crew_id_fkey"
            columns: ["crew_id"]
            isOneToOne: true
            referencedRelation: "crews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_items: {
        Row: {
          caption: string | null
          created_at: string
          event_id: string | null
          height: number | null
          hidden_in_event: boolean
          id: string
          kind: string
          owner_id: string
          photo_format: string | null
          photo_key: string | null
          pinned: boolean
          vehicle_id: string | null
          video_provider: string | null
          video_url: string | null
          width: number | null
        }
        Insert: {
          caption?: string | null
          created_at?: string
          event_id?: string | null
          height?: number | null
          hidden_in_event?: boolean
          id?: string
          kind: string
          owner_id?: string
          photo_format?: string | null
          photo_key?: string | null
          pinned?: boolean
          vehicle_id?: string | null
          video_provider?: string | null
          video_url?: string | null
          width?: number | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          event_id?: string | null
          height?: number | null
          hidden_in_event?: boolean
          id?: string
          kind?: string
          owner_id?: string
          photo_format?: string | null
          photo_key?: string | null
          pinned?: boolean
          vehicle_id?: string | null
          video_provider?: string | null
          video_url?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_items_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_items_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          banned_at: string | null
          banned_reason: string | null
          bio: string | null
          city: string | null
          country: string | null
          cover_format: string | null
          cover_key: string | null
          created_at: string
          creator_skills: string[]
          display_name: string | null
          facebook_url: string | null
          id: string
          instagram_url: string | null
          is_creator: boolean
          locale: string
          promo_consent_at: string | null
          promo_consent_version: string | null
          role: string
          tiktok_url: string | null
          updated_at: string
          username: string | null
          verified_at: string | null
          visibility: Database["public"]["Enums"]["visibility"]
          visibility_before_ban: Database["public"]["Enums"]["visibility"] | null
          website_url: string | null
          youtube_url: string | null
        }
        Insert: {
          avatar_path?: string | null
          banned_at?: string | null
          banned_reason?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          cover_format?: string | null
          cover_key?: string | null
          created_at?: string
          creator_skills?: string[]
          display_name?: string | null
          facebook_url?: string | null
          id: string
          instagram_url?: string | null
          is_creator?: boolean
          locale?: string
          promo_consent_at?: string | null
          promo_consent_version?: string | null
          role?: string
          tiktok_url?: string | null
          updated_at?: string
          username?: string | null
          verified_at?: string | null
          visibility?: Database["public"]["Enums"]["visibility"]
          visibility_before_ban?: Database["public"]["Enums"]["visibility"] | null
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          avatar_path?: string | null
          banned_at?: string | null
          banned_reason?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          cover_format?: string | null
          cover_key?: string | null
          created_at?: string
          creator_skills?: string[]
          display_name?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          is_creator?: boolean
          locale?: string
          promo_consent_at?: string | null
          promo_consent_version?: string | null
          role?: string
          tiktok_url?: string | null
          updated_at?: string
          username?: string | null
          verified_at?: string | null
          visibility?: Database["public"]["Enums"]["visibility"]
          visibility_before_ban?: Database["public"]["Enums"]["visibility"] | null
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      seasons: {
        Row: {
          created_at: string
          id: string
          name: string
          organizer_id: string
          updated_at: string
          year: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          organizer_id: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organizer_id?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "seasons_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "organizers"
            referencedColumns: ["id"]
          },
        ]
      }
      translations: {
        Row: {
          characters: number
          created_at: string
          source_hash: string
          source_lang: string | null
          target_lang: string
          translated: string
        }
        Insert: {
          characters?: number
          created_at?: string
          source_hash: string
          source_lang?: string | null
          target_lang: string
          translated: string
        }
        Update: {
          characters?: number
          created_at?: string
          source_hash?: string
          source_lang?: string | null
          target_lang?: string
          translated?: string
        }
        Relationships: []
      }
      turbo_days: {
        Row: {
          day: string
          user_id: string
        }
        Insert: {
          day: string
          user_id: string
        }
        Update: {
          day?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "turbo_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      turbos: {
        Row: {
          created_at: string
          giver_id: string
          id: string
          photo_id: string | null
          portfolio_item_id: string | null
          profile_id: string | null
          receiver_id: string
          vehicle_id: string | null
        }
        Insert: {
          created_at?: string
          giver_id: string
          id?: string
          photo_id?: string | null
          portfolio_item_id?: string | null
          profile_id?: string | null
          receiver_id: string
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          giver_id?: string
          id?: string
          photo_id?: string | null
          portfolio_item_id?: string | null
          profile_id?: string | null
          receiver_id?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "turbos_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turbos_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "vehicle_photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turbos_portfolio_item_id_fkey"
            columns: ["portfolio_item_id"]
            isOneToOne: false
            referencedRelation: "portfolio_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turbos_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turbos_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turbos_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          awarded_at: string
          awarded_by: string | null
          badge_code: string
          context_key: string
          id: string
          note: string | null
          source: string
          user_id: string
        }
        Insert: {
          awarded_at?: string
          awarded_by?: string | null
          badge_code: string
          context_key?: string
          id?: string
          note?: string | null
          source?: string
          user_id: string
        }
        Update: {
          awarded_at?: string
          awarded_by?: string | null
          badge_code?: string
          context_key?: string
          id?: string
          note?: string | null
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_awarded_by_fkey"
            columns: ["awarded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_badges_badge_code_fkey"
            columns: ["badge_code"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_mods: {
        Row: {
          category: Database["public"]["Enums"]["mod_category"]
          created_at: string
          description: string
          id: string
          position: number
          vehicle_id: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["mod_category"]
          created_at?: string
          description: string
          id?: string
          position?: number
          vehicle_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["mod_category"]
          created_at?: string
          description?: string
          id?: string
          position?: number
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_mods_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_photos: {
        Row: {
          created_at: string
          format: string
          height: number | null
          id: string
          position: number
          vehicle_id: string
          width: number | null
        }
        Insert: {
          created_at?: string
          format?: string
          height?: number | null
          id?: string
          position?: number
          vehicle_id: string
          width?: number | null
        }
        Update: {
          created_at?: string
          format?: string
          height?: number | null
          id?: string
          position?: number
          vehicle_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_photos_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          acquired_on: string | null
          category: Database["public"]["Enums"]["vehicle_category"]
          country: string | null
          created_at: string
          description: string | null
          engine: string | null
          highlighted: boolean
          id: string
          make: string
          model: string
          owner_id: string
          power_hp: number | null
          proud_of: string | null
          sold_on: string | null
          sort_order: number | null
          status: Database["public"]["Enums"]["vehicle_status"]
          story: string | null
          type: Database["public"]["Enums"]["vehicle_type"]
          updated_at: string
          visibility: Database["public"]["Enums"]["visibility"]
          year: number | null
        }
        Insert: {
          acquired_on?: string | null
          category: Database["public"]["Enums"]["vehicle_category"]
          country?: string | null
          created_at?: string
          description?: string | null
          engine?: string | null
          highlighted?: boolean
          id?: string
          make: string
          model: string
          owner_id?: string
          power_hp?: number | null
          proud_of?: string | null
          sold_on?: string | null
          sort_order?: number | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          story?: string | null
          type?: Database["public"]["Enums"]["vehicle_type"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["visibility"]
          year?: number | null
        }
        Update: {
          acquired_on?: string | null
          category?: Database["public"]["Enums"]["vehicle_category"]
          country?: string | null
          created_at?: string
          description?: string | null
          engine?: string | null
          highlighted?: boolean
          id?: string
          make?: string
          model?: string
          owner_id?: string
          power_hp?: number | null
          proud_of?: string | null
          sold_on?: string | null
          sort_order?: number | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          story?: string | null
          type?: Database["public"]["Enums"]["vehicle_type"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["visibility"]
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_promo_consent: { Args: { p_version: string }; Returns: undefined }
      add_organizer_member: {
        Args: { p_organizer_id: string; p_username: string }
        Returns: undefined
      }
      admin_award_badge: {
        Args: {
          p_code: string
          p_context?: string
          p_note?: string
          p_user_id: string
        }
        Returns: boolean
      }
      admin_award_crew_badge: {
        Args: { p_code: string; p_context?: string; p_crew_id: string }
        Returns: boolean
      }
      admin_list_crews: {
        Args: { p_status?: Database["public"]["Enums"]["crew_status"] }
        Returns: {
          created_at: string
          description: string
          focus: string
          founder_name: string
          founder_username: string
          id: string
          join_policy: Database["public"]["Enums"]["crew_join_policy"]
          members: number
          name: string
          organizer_requested_at: string
          organizer_status: Database["public"]["Enums"]["organizer_status"]
          slug: string
          status: Database["public"]["Enums"]["crew_status"]
        }[]
      }
      admin_list_users: {
        Args: { p_limit?: number; p_search?: string }
        Returns: {
          banned_at: string
          banned_reason: string
          created_at: string
          display_name: string
          email: string
          email_confirmed: boolean
          id: string
          last_sign_in_at: string
          organizer_name: string
          organizer_status: Database["public"]["Enums"]["organizer_status"]
          role: string
          username: string
          vehicle_count: number
          verified_at: string
          visibility: Database["public"]["Enums"]["visibility"]
        }[]
      }
      admin_delete_event: { Args: { p_event_id: string }; Returns: undefined }
      admin_delete_user: { Args: { p_user_id: string }; Returns: undefined }
      admin_list_events: {
        Args: never
        Returns: {
          created_at: string
          id: string
          organizer_name: string
          registrations: number
          slug: string
          starts_at: string
          status: Database["public"]["Enums"]["event_status"]
          title: string
        }[]
      }
      admin_list_organizers: {
        Args: never
        Returns: {
          created_at: string
          events: number
          id: string
          is_crew: boolean
          name: string
          owner_username: string
          slug: string
          status: Database["public"]["Enums"]["organizer_status"]
        }[]
      }
      admin_revoke_badge: {
        Args: { p_user_badge_id: string }
        Returns: undefined
      }
      admin_set_admin: {
        Args: { p_enabled: boolean; p_user_id: string }
        Returns: undefined
      }
      admin_set_banned: {
        Args: { p_banned: boolean; p_reason?: string; p_user_id: string }
        Returns: undefined
      }
      admin_set_crew_organizer: {
        Args: { p_crew_id: string; p_enabled: boolean }
        Returns: undefined
      }
      admin_set_crew_status: {
        Args: {
          p_crew_id: string
          p_reason?: string
          p_status: Database["public"]["Enums"]["crew_status"]
        }
        Returns: undefined
      }
      admin_set_organizer: {
        Args: { p_enabled: boolean; p_user_id: string }
        Returns: undefined
      }
      admin_set_organizer_status: {
        Args: {
          p_organizer_id: string
          p_status: Database["public"]["Enums"]["organizer_status"]
        }
        Returns: undefined
      }
      admin_set_verified: {
        Args: { p_user_id: string; p_verified: boolean }
        Returns: undefined
      }
      apply_registration_decision: {
        Args: {
          p_decision: Database["public"]["Enums"]["registration_status"]
          p_message: string
          p_reason: Database["public"]["Enums"]["rejection_reason"]
          p_registration_id: string
        }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      attendance_window_open: {
        Args: { p_event: Database["public"]["Tables"]["events"]["Row"] }
        Returns: boolean
      }
      award_badge: {
        Args: {
          p_by?: string
          p_code: string
          p_context?: string
          p_note?: string
          p_notify?: boolean
          p_source?: string
          p_user: string
        }
        Returns: boolean
      }
      award_crew_badge: {
        Args: { p_code: string; p_context?: string; p_crew_id: string }
        Returns: boolean
      }
      award_threshold_badges: {
        Args: { p_category: string; p_user: string; p_value: number }
        Returns: undefined
      }
      broadcast_recipient_count: {
        Args: {
          p_event_id: string
          p_segment: Database["public"]["Enums"]["broadcast_segment"]
        }
        Returns: number
      }
      broadcast_recipients: {
        Args: {
          p_event_id: string
          p_segment: Database["public"]["Enums"]["broadcast_segment"]
        }
        Returns: {
          user_id: string
        }[]
      }
      cancel_media_request: {
        Args: { p_request_id: string }
        Returns: {
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          message: string | null
          skills: string[]
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "event_media_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      cancel_registration: {
        Args: { p_registration_id: string }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      claim_email_batch: {
        Args: { p_daily_limit: number; p_limit: number }
        Returns: {
          attempts: number
          created_at: string
          id: string
          last_error: string | null
          locale: string
          payload: Json
          provider_id: string | null
          send_after: string
          sent_at: string | null
          status: Database["public"]["Enums"]["email_status"]
          template: string
          to_email: string
          updated_at: string
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "email_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      clean_registration_answers: {
        Args: { p_answers: Json; p_event_id: string }
        Returns: Json
      }
      cohost_check_event: {
        Args: {
          p_event: Database["public"]["Tables"]["events"]["Row"]
          p_organizer_id: string
        }
        Returns: undefined
      }
      cohost_payload: {
        Args: {
          p_event: Database["public"]["Tables"]["events"]["Row"]
          p_organizer_id: string
        }
        Returns: Json
      }
      complete_email: {
        Args: { p_id: string; p_provider_id: string }
        Returns: undefined
      }
      confirm_attendance: {
        Args: { p_registration_id: string }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_crew: {
        Args: {
          p_description?: string
          p_focus?: string
          p_join_policy?: Database["public"]["Enums"]["crew_join_policy"]
          p_name: string
        }
        Returns: string
      }
      crew_member_list: {
        Args: { p_crew_id: string; p_include_pending?: boolean }
        Returns: {
          avatar_path: string
          display_name: string
          joined_at: string
          role: Database["public"]["Enums"]["crew_role"]
          status: Database["public"]["Enums"]["crew_member_status"]
          user_id: string
          username: string
          verified: boolean
        }[]
      }
      crew_name_key: { Args: { p_name: string }; Returns: string }
      crew_stats: {
        Args: { p_crew_id: string }
        Returns: {
          members: number
          my_home: boolean
          my_role: Database["public"]["Enums"]["crew_role"]
          my_status: string
          pending: number
          turbos_month: number
          turbos_total: number
        }[]
      }
      crew_turbos_since: {
        Args: { p_crew_id: string; p_since: string }
        Returns: number
      }
      decide_crew_member: {
        Args: { p_action: string; p_crew_id: string; p_user_id: string }
        Returns: undefined
      }
      decide_event_cohost: {
        Args: { p_accept: boolean; p_event_id: string; p_organizer_id: string }
        Returns: undefined
      }
      decide_media_request: {
        Args: { p_decision: string; p_message?: string; p_request_id: string }
        Returns: {
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          message: string | null
          skills: string[]
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "event_media_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_registration: {
        Args: {
          p_decision: Database["public"]["Enums"]["registration_status"]
          p_message?: string
          p_reason?: Database["public"]["Enums"]["rejection_reason"]
          p_registration_id: string
        }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_organizer: { Args: { p_organizer_id: string }; Returns: undefined }
      enqueue_user_message: {
        Args: {
          p_event_id: string
          p_payload: Json
          p_registration_id: string
          p_send_email: boolean
          p_type: Database["public"]["Enums"]["notification_type"]
          p_user_id: string
        }
        Returns: undefined
      }
      event_audience: {
        Args: { p_event: Database["public"]["Tables"]["events"]["Row"] }
        Returns: string[]
      }
      event_email_queue_count: { Args: { p_event_id: string }; Returns: number }
      event_is_visible: { Args: { p_event_id: string }; Returns: boolean }
      event_media_list: {
        Args: { p_event_id: string }
        Returns: {
          avatar_path: string
          display_name: string
          skills: string[]
          user_id: string
          username: string
        }[]
      }
      event_media_works: {
        Args: { p_event_id: string }
        Returns: {
          caption: string
          created_at: string
          display_name: string
          hidden: boolean
          id: string
          kind: string
          owner_id: string
          photo_format: string
          photo_key: string
          username: string
          video_provider: string
          video_url: string
        }[]
      }
      fail_email: {
        Args: { p_error: string; p_id: string }
        Returns: undefined
      }
      fill_from_waitlist: { Args: { p_event_id: string }; Returns: undefined }
      invite_event_cohost: {
        Args: { p_event_id: string; p_organizer_slug: string }
        Returns: string
      }
      is_admin: { Args: never; Returns: boolean }
      is_approved_participant: {
        Args: { p_event_id: string }
        Returns: boolean
      }
      is_crew_manager: { Args: { p_crew_id: string }; Returns: boolean }
      is_event_organizer: { Args: { p_event_id: string }; Returns: boolean }
      is_organizer_crew_member: {
        Args: { p_organizer_id: string; p_user?: string }
        Returns: boolean
      }
      is_organizer_owner: { Args: { p_organizer_id: string }; Returns: boolean }
      is_registration_organizer: {
        Args: { p_registration_id: string }
        Returns: boolean
      }
      join_crew: {
        Args: { p_crew_id: string }
        Returns: Database["public"]["Enums"]["crew_member_status"]
      }
      leaderboard_crews: {
        Args: { p_limit?: number; p_mode?: string; p_period?: string }
        Returns: {
          crew_id: string
          focus: string
          logo_format: string
          logo_key: string
          members: number
          name: string
          score: number
          slug: string
        }[]
      }
      leaderboard_fans: {
        Args: { p_limit?: number; p_period?: string }
        Returns: {
          avatar_path: string
          display_name: string
          profile_id: string
          turbos: number
          username: string
          verified_at: string
        }[]
      }
      leaderboard_garages: {
        Args: { p_limit?: number; p_period?: string }
        Returns: {
          avatar_path: string
          display_name: string
          profile_id: string
          turbos: number
          username: string
          verified_at: string
        }[]
      }
      leaderboard_vehicles: {
        Args: { p_limit?: number; p_period?: string }
        Returns: {
          cover_format: string
          cover_photo_id: string
          make: string
          model: string
          owner_display_name: string
          owner_username: string
          turbos: number
          vehicle_id: string
          year: number
        }[]
      }
      leave_crew: { Args: { p_crew_id: string }; Returns: undefined }
      my_organizer_ids: { Args: never; Returns: string[] }
      my_organizers: {
        Args: never
        Returns: {
          crew_id: string
          crew_slug: string
          id: string
          name: string
          slug: string
        }[]
      }
      notify_cohost_audience: {
        Args: {
          p_event: Database["public"]["Tables"]["events"]["Row"]
          p_organizer_id: string
        }
        Returns: undefined
      }
      notify_organizer_managers: {
        Args: {
          p_event: Database["public"]["Tables"]["events"]["Row"]
          p_organizer_id: string
          p_payload: Json
          p_type: Database["public"]["Enums"]["notification_type"]
        }
        Returns: undefined
      }
      organizer_event_payload: {
        Args: { p_event: Database["public"]["Tables"]["events"]["Row"] }
        Returns: Json
      }
      organizer_manager_ids: {
        Args: { p_organizer_id: string }
        Returns: string[]
      }
      organizer_member_list: {
        Args: { p_organizer_id: string }
        Returns: {
          avatar_path: string
          created_at: string
          display_name: string
          user_id: string
          username: string
        }[]
      }
      organizer_social_stats: {
        Args: { p_organizer_id: string }
        Returns: {
          followers: number
          i_follow: boolean
        }[]
      }
      owns_vehicle: { Args: { p_vehicle_id: string }; Returns: boolean }
      period_start: { Args: { p_period: string }; Returns: string }
      photo_turbo_stats: {
        Args: { p_photo_ids: string[] }
        Returns: {
          mine: boolean
          photo_id: string
          turbos: number
        }[]
      }
      portfolio_turbo_stats: {
        Args: { p_item_ids: string[] }
        Returns: {
          item_id: string
          mine: boolean
          turbos: number
        }[]
      }
      prague_today: { Args: never; Returns: string }
      profile_crews: {
        Args: { p_profile_id: string }
        Returns: {
          crew_id: string
          is_home: boolean
          logo_format: string
          logo_key: string
          name: string
          role: Database["public"]["Enums"]["crew_role"]
          slug: string
        }[]
      }
      profile_social_stats: {
        Args: { p_profile_id: string }
        Returns: {
          followers: number
          following: number
          garage_turbos: number
          given_total: number
          i_follow: boolean
          i_turboed: boolean
          profile_turbos: number
          received_total: number
          streak: number
        }[]
      }
      public_crews: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string }
        Returns: {
          description: string
          focus: string
          id: string
          join_policy: Database["public"]["Enums"]["crew_join_policy"]
          logo_format: string
          logo_key: string
          members: number
          name: string
          slug: string
          turbos: number
        }[]
      }
      public_members: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string }
        Returns: {
          avatar_path: string
          city: string
          country: string
          created_at: string
          display_name: string
          id: string
          username: string
          vehicle_count: number
          verified_at: string
        }[]
      }
      public_organizers: {
        Args: never
        Returns: {
          description: string
          followers: number
          id: string
          logo_format: string
          logo_key: string
          name: string
          slug: string
          upcoming_events: number
        }[]
      }
      confirm_registration_payment: {
        Args: { p_paid: boolean; p_registration_id: string }
        Returns: Database["public"]["Tables"]["event_registrations"]["Row"]
      }
      event_zone_counts: {
        Args: { p_event_id: string }
        Returns: {
          approved: number
          waitlist: number
          zone_id: string
        }[]
      }
      offer_registration_zone: {
        Args: { p_message?: string; p_registration_id: string; p_zone_id: string | null }
        Returns: Database["public"]["Tables"]["event_registrations"]["Row"]
      }
      respond_zone_offer: {
        Args: { p_accept: boolean; p_registration_id: string }
        Returns: Database["public"]["Tables"]["event_registrations"]["Row"]
      }
      set_registration_zone: {
        Args: { p_registration_id: string; p_zone_id: string }
        Returns: Database["public"]["Tables"]["event_registrations"]["Row"]
      }
      organizer_cancel_media_request: {
        Args: { p_message?: string; p_request_id: string }
        Returns: Database["public"]["Tables"]["event_media_requests"]["Row"]
      }
      organizer_cancel_registration: {
        Args: { p_message?: string; p_registration_id: string }
        Returns: Database["public"]["Tables"]["event_registrations"]["Row"]
      }
      organizer_delete_media_request: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      organizer_delete_registration: {
        Args: { p_registration_id: string }
        Returns: undefined
      }
      register_for_event: {
        Args: {
          p_answers?: Json
          p_consent: boolean
          p_email: string
          p_event_id: string
          p_message: string
          p_phone: string
          p_private_ack: boolean
          p_vehicle_id: string
          p_zone_id?: string
        }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      release_registration_decisions: {
        Args: { p_event_id: string }
        Returns: number
      }
      remove_event_cohost: {
        Args: { p_event_id: string; p_organizer_id: string }
        Returns: undefined
      }
      remove_organizer_member: {
        Args: { p_organizer_id: string; p_user_id: string }
        Returns: undefined
      }
      reorder_vehicles: { Args: { p_vehicle_ids: string[] }; Returns: undefined }
      reply_registration_info: {
        Args: { p_registration_id: string; p_reply: string }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      request_crew_organizer: {
        Args: { p_crew_id: string }
        Returns: undefined
      }
      request_event_cohost: {
        Args: { p_event_id: string; p_organizer_id: string }
        Returns: string
      }
      request_media: {
        Args: {
          p_consent: boolean
          p_email: string
          p_event_id: string
          p_message: string
          p_phone: string
          p_skills: string[]
        }
        Returns: {
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          message: string | null
          skills: string[]
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "event_media_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      request_registration_info: {
        Args: { p_message: string; p_registration_id: string }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      resolve_feedback: {
        Args: { p_id: string; p_resolved: boolean }
        Returns: undefined
      }
      schedule_registration_open: {
        Args: {
          p_event: Database["public"]["Tables"]["events"]["Row"]
          p_user?: string
        }
        Returns: undefined
      }
      season_belongs_to: {
        Args: { p_organizer_id: string; p_season_id: string }
        Returns: boolean
      }
      send_attendance_requests: { Args: never; Returns: number }
      send_broadcast: {
        Args: {
          p_body: string
          p_event_id: string
          p_segment: Database["public"]["Enums"]["broadcast_segment"]
          p_subject: string
        }
        Returns: {
          body: string
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          recipient_count: number
          segment: Database["public"]["Enums"]["broadcast_segment"]
          subject: string
        }
        SetofOptions: {
          from: "*"
          to: "message_broadcasts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_crew_member_role: {
        Args: {
          p_crew_id: string
          p_role: Database["public"]["Enums"]["crew_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      set_event_photo_hidden: {
        Args: { p_hidden: boolean; p_item_id: string }
        Returns: undefined
      }
      set_home_crew: { Args: { p_crew_id: string }; Returns: undefined }
      set_registration_rating: {
        Args: { p_rating: number; p_registration_id: string }
        Returns: undefined
      }
      similar_crews: {
        Args: { p_name: string }
        Returns: {
          name: string
          slug: string
          status: Database["public"]["Enums"]["crew_status"]
        }[]
      }
      slugify: { Args: { p_text: string }; Returns: string }
      submit_feedback: {
        Args: {
          p_contact_email: string
          p_message: string
          p_page_path: string
          p_user_agent: string
        }
        Returns: string
      }
      toggle_follow: {
        Args: { p_profile_id: string }
        Returns: {
          followers: number
          following: boolean
        }[]
      }
      toggle_organizer_follow: {
        Args: { p_organizer_id: string }
        Returns: {
          followers: number
          following: boolean
        }[]
      }
      toggle_turbo: {
        Args: {
          p_photo_id?: string
          p_portfolio_item_id?: string
          p_profile_id?: string
        }
        Returns: {
          given: boolean
          total: number
        }[]
      }
      turbo_givers: {
        Args: {
          p_limit?: number
          p_photo_id?: string
          p_profile_id?: string
          p_vehicle_id?: string
        }
        Returns: {
          avatar_path: string
          display_name: string
          given_at: string
          username: string
        }[]
      }
      unschedule_registration_open: {
        Args: { p_event_id: string; p_user?: string }
        Returns: undefined
      }
      untag_vehicle_photo: { Args: { p_item_id: string }; Returns: undefined }
      update_registration: {
        Args: {
          p_email: string
          p_message: string
          p_phone: string
          p_registration_id: string
        }
        Returns: {
          answers: Json
          attendance_confirmed_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          reg_number: number
          confirm_requested_at: string | null
          consent_at: string
          contact_email: string
          contact_phone: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_message: string | null
          event_id: string
          id: string
          info_replied_at: string | null
          info_reply: string | null
          info_request: string | null
          info_requested_at: string | null
          message: string | null
          offer_message: string | null
          offered_at: string | null
          offered_zone_id: string | null
          paid_at: string | null
          paid_by: string | null
          private_vehicle_ack: boolean
          rejection_reason:
            | Database["public"]["Enums"]["rejection_reason"]
            | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
          user_id: string
          vehicle_id: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      user_streak: { Args: { p_user: string }; Returns: number }
      vehicle_creator_works: {
        Args: { p_vehicle_id: string }
        Returns: {
          caption: string
          created_at: string
          display_name: string
          id: string
          kind: string
          owner_id: string
          photo_format: string
          photo_key: string
          username: string
          video_provider: string
          video_url: string
        }[]
      }
      vehicle_has_event_history: {
        Args: { p_vehicle_id: string }
        Returns: boolean
      }
      vehicle_is_visible: { Args: { p_vehicle_id: string }; Returns: boolean }
      vehicle_social_stats: {
        Args: { p_vehicle_ids: string[] }
        Returns: {
          dreamers: number
          turbos: number
          vehicle_id: string
        }[]
      }
    }
    Enums: {
      badge_rarity: "common" | "rare" | "epic" | "legendary"
      broadcast_segment:
        | "approved"
        | "pending"
        | "waitlist"
        | "approved_verified"
        | "all_active"
      crew_join_policy: "open" | "approval"
      crew_member_status: "pending" | "active"
      crew_role: "founder" | "admin" | "member"
      crew_status: "pending" | "approved" | "rejected" | "suspended"
      dream_status: "dreaming" | "planning" | "searching"
      email_status: "queued" | "sending" | "sent" | "failed"
      event_access: "public" | "verified_only" | "invite_only" | "crew_only"
      event_category:
        | "tuning"
        | "youngtimer"
        | "american"
        | "veteran"
        | "classic"
        | "motorcycle"
        | "mix"
      event_question_kind: "text" | "number" | "boolean" | "choice"
      event_status: "draft" | "published" | "closed" | "cancelled"
      mod_category:
        | "engine"
        | "drivetrain"
        | "exhaust"
        | "suspension"
        | "wheels"
        | "brakes"
        | "exterior"
        | "interior"
        | "audio"
        | "other"
      notification_type:
        | "registration_received"
        | "registration_approved"
        | "registration_rejected"
        | "registration_waitlist"
        | "registration_promoted"
        | "registration_cancelled"
        | "broadcast"
        | "turbo_received"
        | "new_follower"
        | "badge_awarded"
        | "organizer_event_published"
        | "organizer_registration_open"
        | "organizer_event_cancelled"
        | "crew_review"
        | "crew_approved"
        | "crew_rejected"
        | "crew_join_request"
        | "crew_member_approved"
        | "crew_organizer_request"
        | "crew_organizer_approved"
        | "organizer_member_added"
        | "crew_admin_added"
        | "media_approved"
        | "media_rejected"
        | "cohost_request"
        | "cohost_invite"
        | "cohost_accepted"
        | "vehicle_tagged"
        | "registration_info_requested"
        | "registration_info_provided"
        | "attendance_confirm_request"
        | "media_request_received"
        | "media_requested"
        | "registration_zone_offered"
        | "registration_offer_answered"
        | "registration_paid"
        | "registration_cancelled_by_organizer"
        | "media_cancelled"
      organizer_status: "pending" | "approved" | "suspended"
      registration_status:
        | "pending"
        | "approved"
        | "rejected"
        | "waitlist"
        | "cancelled"
      rejection_reason: "capacity" | "criteria" | "incomplete" | "other"
      vehicle_category:
        | "tuning"
        | "youngtimer"
        | "american"
        | "performance"
        | "drift"
        | "veteran"
        | "classic"
        | "motorcycle"
        | "other"
      vehicle_status: "current" | "former"
      vehicle_type: "car" | "motorcycle"
      visibility: "public" | "private"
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
      badge_rarity: ["common", "rare", "epic", "legendary"],
      broadcast_segment: [
        "approved",
        "pending",
        "waitlist",
        "approved_verified",
        "all_active",
      ],
      crew_join_policy: ["open", "approval"],
      crew_member_status: ["pending", "active"],
      crew_role: ["founder", "admin", "member"],
      crew_status: ["pending", "approved", "rejected", "suspended"],
      dream_status: ["dreaming", "planning", "searching"],
      email_status: ["queued", "sending", "sent", "failed"],
      event_access: ["public", "verified_only", "invite_only", "crew_only"],
      event_category: [
        "tuning",
        "youngtimer",
        "american",
        "veteran",
        "classic",
        "motorcycle",
        "mix",
      ],
      event_question_kind: ["text", "number", "boolean", "choice"],
      event_status: ["draft", "published", "closed", "cancelled"],
      mod_category: [
        "engine",
        "drivetrain",
        "exhaust",
        "suspension",
        "wheels",
        "brakes",
        "exterior",
        "interior",
        "audio",
        "other",
      ],
      notification_type: [
        "registration_received",
        "registration_approved",
        "registration_rejected",
        "registration_waitlist",
        "registration_promoted",
        "registration_cancelled",
        "broadcast",
        "turbo_received",
        "new_follower",
        "badge_awarded",
        "organizer_event_published",
        "organizer_registration_open",
        "organizer_event_cancelled",
        "crew_review",
        "crew_approved",
        "crew_rejected",
        "crew_join_request",
        "crew_member_approved",
        "crew_organizer_request",
        "crew_organizer_approved",
        "organizer_member_added",
        "crew_admin_added",
        "media_approved",
        "media_rejected",
        "cohost_request",
        "cohost_invite",
        "cohost_accepted",
        "vehicle_tagged",
        "registration_info_requested",
        "registration_info_provided",
        "attendance_confirm_request",
        "media_request_received",
        "media_requested",
        "registration_zone_offered",
        "registration_offer_answered",
        "registration_paid",
        "registration_cancelled_by_organizer",
        "media_cancelled",
      ],
      organizer_status: ["pending", "approved", "suspended"],
      registration_status: [
        "pending",
        "approved",
        "rejected",
        "waitlist",
        "cancelled",
      ],
      rejection_reason: ["capacity", "criteria", "incomplete", "other"],
      vehicle_category: [
        "tuning",
        "youngtimer",
        "american",
        "performance",
        "drift",
        "veteran",
        "classic",
        "motorcycle",
        "other",
      ],
      vehicle_status: ["current", "former"],
      vehicle_type: ["car", "motorcycle"],
      visibility: ["public", "private"],
    },
  },
} as const
