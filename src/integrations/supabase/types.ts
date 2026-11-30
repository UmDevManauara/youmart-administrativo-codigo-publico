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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      etapas: {
        Row: {
          atualizado_em: string
          criado_em: string
          criado_por: string
          descricao: string
          id: string
          mensagem_resposta_id: string | null
          ordem_pedido_id: string
          prazo: string
          respondida_em: string | null
          responsavel_id: string
          status: Database["public"]["Enums"]["etapa_status"]
        }
        Insert: {
          atualizado_em?: string
          criado_em?: string
          criado_por: string
          descricao: string
          id?: string
          mensagem_resposta_id?: string | null
          ordem_pedido_id: string
          prazo: string
          respondida_em?: string | null
          responsavel_id: string
          status?: Database["public"]["Enums"]["etapa_status"]
        }
        Update: {
          atualizado_em?: string
          criado_em?: string
          criado_por?: string
          descricao?: string
          id?: string
          mensagem_resposta_id?: string | null
          ordem_pedido_id?: string
          prazo?: string
          respondida_em?: string | null
          responsavel_id?: string
          status?: Database["public"]["Enums"]["etapa_status"]
        }
        Relationships: [
          {
            foreignKeyName: "etapas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etapas_mensagem_resposta_id_fkey"
            columns: ["mensagem_resposta_id"]
            isOneToOne: false
            referencedRelation: "mensagens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etapas_ordem_pedido_id_fkey"
            columns: ["ordem_pedido_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etapas_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      leituras_ordem: {
        Row: {
          lido_em: string
          ordem_pedido_id: string
          usuario_id: string
        }
        Insert: {
          lido_em?: string
          ordem_pedido_id: string
          usuario_id: string
        }
        Update: {
          lido_em?: string
          ordem_pedido_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leituras_ordem_ordem_pedido_id_fkey"
            columns: ["ordem_pedido_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens: {
        Row: {
          conteudo: string | null
          criado_em: string
          id: string
          mencoes: string[]
          ordem_pedido_id: string
          tipo: Database["public"]["Enums"]["tipo_mensagem"]
          url_midia: string | null
          usuario_id: string
        }
        Insert: {
          conteudo?: string | null
          criado_em?: string
          id?: string
          mencoes?: string[]
          ordem_pedido_id: string
          tipo?: Database["public"]["Enums"]["tipo_mensagem"]
          url_midia?: string | null
          usuario_id: string
        }
        Update: {
          conteudo?: string | null
          criado_em?: string
          id?: string
          mencoes?: string[]
          ordem_pedido_id?: string
          tipo?: Database["public"]["Enums"]["tipo_mensagem"]
          url_midia?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_ordem_pedido_id_fkey"
            columns: ["ordem_pedido_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      ordens: {
        Row: {
          atualizado_em: string
          criado_em: string
          criado_por: string | null
          id: string
          prioridade: Database["public"]["Enums"]["prioridade_ordem"]
          setor: Database["public"]["Enums"]["setor_app"]
          status: Database["public"]["Enums"]["status_ordem"]
          tipo: string
          titulo: string
        }
        Insert: {
          atualizado_em?: string
          criado_em?: string
          criado_por?: string | null
          id?: string
          prioridade?: Database["public"]["Enums"]["prioridade_ordem"]
          setor: Database["public"]["Enums"]["setor_app"]
          status?: Database["public"]["Enums"]["status_ordem"]
          tipo: string
          titulo: string
        }
        Update: {
          atualizado_em?: string
          criado_em?: string
          criado_por?: string | null
          id?: string
          prioridade?: Database["public"]["Enums"]["prioridade_ordem"]
          setor?: Database["public"]["Enums"]["setor_app"]
          status?: Database["public"]["Enums"]["status_ordem"]
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordens_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      tipos_servico: {
        Row: {
          criado_em: string
          id: string
          nome: string
          setor: Database["public"]["Enums"]["setor_app"]
        }
        Insert: {
          criado_em?: string
          id?: string
          nome: string
          setor: Database["public"]["Enums"]["setor_app"]
        }
        Update: {
          criado_em?: string
          id?: string
          nome?: string
          setor?: Database["public"]["Enums"]["setor_app"]
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usuarios: {
        Row: {
          cargo: string | null
          criado_em: string
          id: string
          login: string
          nome: string
          pin: string | null
          setor: Database["public"]["Enums"]["setor_app"] | null
          telefone: string | null
        }
        Insert: {
          cargo?: string | null
          criado_em?: string
          id: string
          login: string
          nome: string
          pin?: string | null
          setor?: Database["public"]["Enums"]["setor_app"] | null
          telefone?: string | null
        }
        Update: {
          cargo?: string | null
          criado_em?: string
          id?: string
          login?: string
          nome?: string
          pin?: string | null
          setor?: Database["public"]["Enums"]["setor_app"] | null
          telefone?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_listar_pins: {
        Args: never
        Returns: {
          pin: string
          usuario_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "administrador" | "colaborador"
      etapa_status: "pendente" | "respondida" | "atrasada" | "finalizada"
      prioridade_ordem: "baixa" | "media" | "alta" | "urgente"
      setor_app: "instalacao" | "eletrica"
      status_ordem: "aberta" | "concluida"
      tipo_mensagem: "texto" | "imagem" | "video" | "arquivo"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["administrador", "colaborador"],
      etapa_status: ["pendente", "respondida", "atrasada", "finalizada"],
      prioridade_ordem: ["baixa", "media", "alta", "urgente"],
      setor_app: ["instalacao", "eletrica"],
      status_ordem: ["aberta", "concluida"],
      tipo_mensagem: ["texto", "imagem", "video", "arquivo"],
    },
  },
} as const
