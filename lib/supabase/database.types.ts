export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      board_members: {
        Row: {
          board_id: string;
          created_at: string;
          permission: string;
          user_id: string;
        };
        Insert: {
          board_id: string;
          created_at?: string;
          permission?: string;
          user_id: string;
        };
        Update: {
          board_id?: string;
          created_at?: string;
          permission?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      boards: {
        Row: {
          canvas: Json;
          created_at: string;
          id: string;
          kind: string;
          owner_id: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          canvas?: Json;
          created_at?: string;
          id?: string;
          kind: string;
          owner_id: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          canvas?: Json;
          created_at?: string;
          id?: string;
          kind?: string;
          owner_id?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      invites: {
        Row: {
          board_id: string;
          created_at: string;
          created_by: string;
          expires_at: string;
          id: string;
          token: string;
        };
        Insert: {
          board_id: string;
          created_at?: string;
          created_by: string;
          expires_at: string;
          id?: string;
          token: string;
        };
        Update: {
          board_id?: string;
          created_at?: string;
          created_by?: string;
          expires_at?: string;
          id?: string;
          token?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string | null;
          id: string;
          nickname: string | null;
          role: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          id: string;
          nickname?: string | null;
          role?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          id?: string;
          nickname?: string | null;
          role?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      can_read_profile: { Args: { p_user_id: string }; Returns: boolean };
      create_board_invite: {
        Args: { p_board_id: string; p_days: number };
        Returns: { expires_at: string; token: string }[];
      };
      is_board_member: { Args: { p_board_id: string }; Returns: boolean };
      is_board_owner: { Args: { p_board_id: string }; Returns: boolean };
      join_board_invite: { Args: { p_token: string }; Returns: string };
      kick_board_member: {
        Args: { p_board_id: string; p_member_id: string };
        Returns: undefined;
      };
      preview_board_invite: {
        Args: { p_token: string };
        Returns: {
          board_id: string;
          board_title: string;
          expired: boolean;
          expires_at: string;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type BoardKind = "personal" | "team";
export type BoardPermission = "owner" | "edit";
export type InviteDays = 7 | 14;
