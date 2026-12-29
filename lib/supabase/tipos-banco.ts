export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json }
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
      administrador: {
        Row: {
          criado_em: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          usuario_id: string
        }
        Update: {
          criado_em?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'administrador_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: true
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      alteracao: {
        Row: {
          campo: string
          criado_em: string
          de: string | null
          id: string
          obra_id: string
          para: string | null
          registro_id: string
          tabela: string
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          campo: string
          criado_em?: string
          de?: string | null
          id?: string
          obra_id: string
          para?: string | null
          registro_id: string
          tabela: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          campo?: string
          criado_em?: string
          de?: string | null
          id?: string
          obra_id?: string
          para?: string | null
          registro_id?: string
          tabela?: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'alteracao_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'alteracao_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      avaria: {
        Row: {
          criado_em: string
          detalhes: string | null
          foto_apagada_em: string | null
          foto_path: string
          gravidade: Database['public']['Enums']['gravidade_avaria']
          id: string
          motivo: Database['public']['Enums']['motivo_avaria']
          movimento_id: string | null
          obra_id: string
          unidade_id: string
          valor_indenizacao: number | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          detalhes?: string | null
          foto_apagada_em?: string | null
          foto_path: string
          gravidade?: Database['public']['Enums']['gravidade_avaria']
          id?: string
          motivo: Database['public']['Enums']['motivo_avaria']
          movimento_id?: string | null
          obra_id: string
          unidade_id: string
          valor_indenizacao?: number | null
        }
        Update: {
          criado_em?: string
          detalhes?: string | null
          foto_apagada_em?: string | null
          foto_path?: string
          gravidade?: Database['public']['Enums']['gravidade_avaria']
          id?: string
          motivo?: Database['public']['Enums']['motivo_avaria']
          movimento_id?: string | null
          obra_id?: string
          unidade_id?: string
          valor_indenizacao?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'avaria_item_fk'
            columns: ['movimento_id', 'unidade_id']
            isOneToOne: false
            referencedRelation: 'movimento_item'
            referencedColumns: ['movimento_id', 'unidade_id']
          },
          {
            foreignKeyName: 'avaria_movimento_id_obra_id_fkey'
            columns: ['movimento_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'movimento'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'avaria_unidade_id_obra_id_fkey'
            columns: ['unidade_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'unidade'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      aviso: {
        Row: {
          atualizado_em: string
          empresa_id: string
          enviado_em: string
          fechamento_id: string
          id: string
          itens: NonNullable<Json>
          obra_id: string
          status: Database['public']['Enums']['status_aviso']
          total: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          empresa_id: string
          enviado_em?: string
          fechamento_id: string
          id?: string
          itens?: NonNullable<Json>
          obra_id: string
          status?: Database['public']['Enums']['status_aviso']
          total: number
        }
        Update: {
          atualizado_em?: string
          empresa_id?: string
          enviado_em?: string
          fechamento_id?: string
          id?: string
          itens?: NonNullable<Json>
          obra_id?: string
          status?: Database['public']['Enums']['status_aviso']
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: 'aviso_empresa_id_obra_id_fkey'
            columns: ['empresa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'aviso_fechamento_id_obra_id_fkey'
            columns: ['fechamento_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'fechamento_dia'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      aviso_desconto: {
        Row: {
          aviso_id: string
          desconto_id: string
          obra_id: string
        }
        ComputedFields: never
        Insert: {
          aviso_id: string
          desconto_id: string
          obra_id: string
        }
        Update: {
          aviso_id?: string
          desconto_id?: string
          obra_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'aviso_desconto_aviso_id_obra_id_fkey'
            columns: ['aviso_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'aviso'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'aviso_desconto_desconto_id_obra_id_fkey'
            columns: ['desconto_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'desconto'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      baixa: {
        Row: {
          avaria_em_uso_antes: boolean
          criada_em: string
          detalhes: string | null
          id: string
          motivo: Database['public']['Enums']['motivo_baixa']
          obra_id: string
          reativada_em: string | null
          reativada_por: string | null
          unidade_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          avaria_em_uso_antes?: boolean
          criada_em?: string
          detalhes?: string | null
          id?: string
          motivo: Database['public']['Enums']['motivo_baixa']
          obra_id: string
          reativada_em?: string | null
          reativada_por?: string | null
          unidade_id: string
          usuario_id: string
        }
        Update: {
          avaria_em_uso_antes?: boolean
          criada_em?: string
          detalhes?: string | null
          id?: string
          motivo?: Database['public']['Enums']['motivo_baixa']
          obra_id?: string
          reativada_em?: string | null
          reativada_por?: string | null
          unidade_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'baixa_reativada_por_fkey'
            columns: ['reativada_por']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'baixa_unidade_id_obra_id_fkey'
            columns: ['unidade_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'unidade'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'baixa_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      codigo_tv: {
        Row: {
          codigo_hash: string
          dispositivo_id: string
          expira_em: string
          usado_em: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_hash: string
          dispositivo_id: string
          expira_em: string
          usado_em?: string | null
        }
        Update: {
          codigo_hash?: string
          dispositivo_id?: string
          expira_em?: string
          usado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'codigo_tv_dispositivo_id_fkey'
            columns: ['dispositivo_id']
            isOneToOne: false
            referencedRelation: 'dispositivo_tv'
            referencedColumns: ['id']
          },
        ]
      }
      config_tv: {
        Row: {
          atualizado_em: string
          cartoes_por_pagina: number
          obra_id: string
          pausa_antes_ms: number
          pausa_depois_ms: number
          tempo_pagina_s: number
          velocidade_px_s: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          cartoes_por_pagina?: number
          obra_id: string
          pausa_antes_ms?: number
          pausa_depois_ms?: number
          tempo_pagina_s?: number
          velocidade_px_s?: number
        }
        Update: {
          atualizado_em?: string
          cartoes_por_pagina?: number
          obra_id?: string
          pausa_antes_ms?: number
          pausa_depois_ms?: number
          tempo_pagina_s?: number
          velocidade_px_s?: number
        }
        Relationships: [
          {
            foreignKeyName: 'config_tv_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: true
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      contagem_material: {
        Row: {
          chave_cliente: string | null
          criado_em: string
          id: string
          modo: string
          obra_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          chave_cliente?: string | null
          criado_em?: string
          id?: string
          modo: string
          obra_id: string
          usuario_id: string
        }
        Update: {
          chave_cliente?: string | null
          criado_em?: string
          id?: string
          modo?: string
          obra_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'contagem_material_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'contagem_material_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      desconto: {
        Row: {
          cancelado_em: string | null
          codigo: string
          criado_em: string
          empresa_id: string
          id: string
          medicao_id: string | null
          movimento_retirada_id: string
          obra_id: string
          pessoa_id: string
          primeiro_aviso_id: string | null
          status: Database['public']['Enums']['status_desconto']
          tipo_nome: string
          unidade_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          cancelado_em?: string | null
          codigo: string
          criado_em?: string
          empresa_id: string
          id?: string
          medicao_id?: string | null
          movimento_retirada_id: string
          obra_id: string
          pessoa_id: string
          primeiro_aviso_id?: string | null
          status?: Database['public']['Enums']['status_desconto']
          tipo_nome: string
          unidade_id: string
          valor: number
        }
        Update: {
          cancelado_em?: string | null
          codigo?: string
          criado_em?: string
          empresa_id?: string
          id?: string
          medicao_id?: string | null
          movimento_retirada_id?: string
          obra_id?: string
          pessoa_id?: string
          primeiro_aviso_id?: string | null
          status?: Database['public']['Enums']['status_desconto']
          tipo_nome?: string
          unidade_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: 'desconto_empresa_id_obra_id_fkey'
            columns: ['empresa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'desconto_medicao_id_obra_id_fkey'
            columns: ['medicao_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'medicao'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'desconto_pessoa_id_obra_id_fkey'
            columns: ['pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'desconto_primeiro_aviso_id_fkey'
            columns: ['primeiro_aviso_id']
            isOneToOne: false
            referencedRelation: 'aviso'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'desconto_unidade_id_obra_id_fkey'
            columns: ['unidade_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'unidade'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      dispositivo_tv: {
        Row: {
          criado_em: string
          id: string
          nome: string
          obra_id: string
          revogado_em: string | null
          so_painel: boolean
          token_hash: string
          tv_token_hash: string | null
          ultimo_ping: string | null
          ultimo_ping_tv: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: string
          nome: string
          obra_id: string
          revogado_em?: string | null
          so_painel?: boolean
          token_hash: string
          tv_token_hash?: string | null
          ultimo_ping?: string | null
          ultimo_ping_tv?: string | null
        }
        Update: {
          criado_em?: string
          id?: string
          nome?: string
          obra_id?: string
          revogado_em?: string | null
          so_painel?: boolean
          token_hash?: string
          tv_token_hash?: string | null
          ultimo_ping?: string | null
          ultimo_ping_tv?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'dispositivo_tv_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      empresa: {
        Row: {
          cor: string
          criado_em: string
          dono_email: string | null
          dono_nome: string | null
          encarregado_email: string | null
          encarregado_pessoa_id: string | null
          id: string
          nome: string
          obra_id: string
          proxima_medicao: string | null
          tipo: Database['public']['Enums']['tipo_empresa']
        }
        ComputedFields: never
        Insert: {
          cor?: string
          criado_em?: string
          dono_email?: string | null
          dono_nome?: string | null
          encarregado_email?: string | null
          encarregado_pessoa_id?: string | null
          id?: string
          nome: string
          obra_id: string
          proxima_medicao?: string | null
          tipo: Database['public']['Enums']['tipo_empresa']
        }
        Update: {
          cor?: string
          criado_em?: string
          dono_email?: string | null
          dono_nome?: string | null
          encarregado_email?: string | null
          encarregado_pessoa_id?: string | null
          id?: string
          nome?: string
          obra_id?: string
          proxima_medicao?: string | null
          tipo?: Database['public']['Enums']['tipo_empresa']
        }
        Relationships: [
          {
            foreignKeyName: 'empresa_encarregado_fk'
            columns: ['encarregado_pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'empresa_encarregado_mesma_empresa_fk'
            columns: ['encarregado_pessoa_id', 'id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'empresa_id']
          },
          {
            foreignKeyName: 'empresa_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      envio: {
        Row: {
          canal: Database['public']['Enums']['canal_envio']
          criado_em: string
          dados: NonNullable<Json>
          destino: string
          enviado_em: string | null
          erro: string | null
          id: string
          obra_id: string
          pego_em: string | null
          proxima_tentativa_em: string
          referencia: string
          status: Database['public']['Enums']['status_envio']
          tentativas: number
          tipo: Database['public']['Enums']['tipo_envio']
        }
        ComputedFields: never
        Insert: {
          canal: Database['public']['Enums']['canal_envio']
          criado_em?: string
          dados?: NonNullable<Json>
          destino: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          obra_id: string
          pego_em?: string | null
          proxima_tentativa_em?: string
          referencia: string
          status?: Database['public']['Enums']['status_envio']
          tentativas?: number
          tipo: Database['public']['Enums']['tipo_envio']
        }
        Update: {
          canal?: Database['public']['Enums']['canal_envio']
          criado_em?: string
          dados?: NonNullable<Json>
          destino?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          obra_id?: string
          pego_em?: string | null
          proxima_tentativa_em?: string
          referencia?: string
          status?: Database['public']['Enums']['status_envio']
          tentativas?: number
          tipo?: Database['public']['Enums']['tipo_envio']
        }
        Relationships: [
          {
            foreignKeyName: 'envio_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      fechamento_dia: {
        Row: {
          automatico: boolean
          complementado_em: string | null
          data: string
          encerrado_em: string
          encerrado_por: string | null
          id: string
          obra_id: string
        }
        ComputedFields: never
        Insert: {
          automatico?: boolean
          complementado_em?: string | null
          data: string
          encerrado_em?: string
          encerrado_por?: string | null
          id?: string
          obra_id: string
        }
        Update: {
          automatico?: boolean
          complementado_em?: string | null
          data?: string
          encerrado_em?: string
          encerrado_por?: string | null
          id?: string
          obra_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'fechamento_dia_encerrado_por_fkey'
            columns: ['encerrado_por']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'fechamento_dia_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      identificacao: {
        Row: {
          criado_em: string
          expira_em: string
          id: string
          lido_em: string | null
          obra_id: string
          pessoa_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          expira_em: string
          id?: string
          lido_em?: string | null
          obra_id: string
          pessoa_id: string
          usuario_id: string
        }
        Update: {
          criado_em?: string
          expira_em?: string
          id?: string
          lido_em?: string | null
          obra_id?: string
          pessoa_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'identificacao_pessoa_id_obra_id_fkey'
            columns: ['pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'identificacao_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      impressora: {
        Row: {
          ativa: boolean
          criado_em: string
          id: string
          ip: unknown
          linguagem: Database['public']['Enums']['linguagem_impressora']
          nome: string
          obra_id: string
          porta: number
          rolo: string | null
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          criado_em?: string
          id?: string
          ip: unknown
          linguagem: Database['public']['Enums']['linguagem_impressora']
          nome: string
          obra_id: string
          porta?: number
          rolo?: string | null
        }
        Update: {
          ativa?: boolean
          criado_em?: string
          id?: string
          ip?: unknown
          linguagem?: Database['public']['Enums']['linguagem_impressora']
          nome?: string
          obra_id?: string
          porta?: number
          rolo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'impressora_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      inscricao_push: {
        Row: {
          auth: string
          criado_em: string
          endpoint: string
          p256dh: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          criado_em?: string
          endpoint: string
          p256dh: string
          usuario_id: string
        }
        Update: {
          auth?: string
          criado_em?: string
          endpoint?: string
          p256dh?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'inscricao_push_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      locadora: {
        Row: {
          criado_em: string
          id: string
          nome: string
          obra_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: string
          nome: string
          obra_id: string
        }
        Update: {
          criado_em?: string
          id?: string
          nome?: string
          obra_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'locadora_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      material: {
        Row: {
          ativo: boolean
          aviso_disparado: boolean
          aviso_tipo: string | null
          aviso_valor: number | null
          criado_em: string
          estoque_cheio: number
          id: string
          nome: string
          obra_id: string
          saldo: number
          unidade: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          aviso_disparado?: boolean
          aviso_tipo?: string | null
          aviso_valor?: number | null
          criado_em?: string
          estoque_cheio?: number
          id?: string
          nome: string
          obra_id: string
          saldo?: number
          unidade: string
        }
        Update: {
          ativo?: boolean
          aviso_disparado?: boolean
          aviso_tipo?: string | null
          aviso_valor?: number | null
          criado_em?: string
          estoque_cheio?: number
          id?: string
          nome?: string
          obra_id?: string
          saldo?: number
          unidade?: string
        }
        Relationships: [
          {
            foreignKeyName: 'material_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      medicao: {
        Row: {
          empresa_id: string
          fechada_em: string
          fechada_por: string
          id: string
          obra_id: string
          proxima: string | null
          total: number
        }
        ComputedFields: never
        Insert: {
          empresa_id: string
          fechada_em?: string
          fechada_por: string
          id?: string
          obra_id: string
          proxima?: string | null
          total: number
        }
        Update: {
          empresa_id?: string
          fechada_em?: string
          fechada_por?: string
          id?: string
          obra_id?: string
          proxima?: string | null
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: 'medicao_empresa_id_obra_id_fkey'
            columns: ['empresa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'medicao_fechada_por_fkey'
            columns: ['fechada_por']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      movimento: {
        Row: {
          chave_cliente: string | null
          conferido: boolean
          criado_em: string
          estorno_de: string | null
          id: string
          identificacao_id: string | null
          obra_id: string
          obs: string | null
          ordem: number
          pessoa_id: string
          recebido_em: string | null
          tipo: Database['public']['Enums']['tipo_movimento']
          usuario_id: string
          via: Database['public']['Enums']['via_movimento']
        }
        ComputedFields: never
        Insert: {
          chave_cliente?: string | null
          conferido?: boolean
          criado_em?: string
          estorno_de?: string | null
          id?: string
          identificacao_id?: string | null
          obra_id: string
          obs?: string | null
          ordem?: never
          pessoa_id: string
          recebido_em?: string | null
          tipo: Database['public']['Enums']['tipo_movimento']
          usuario_id: string
          via: Database['public']['Enums']['via_movimento']
        }
        Update: {
          chave_cliente?: string | null
          conferido?: boolean
          criado_em?: string
          estorno_de?: string | null
          id?: string
          identificacao_id?: string | null
          obra_id?: string
          obs?: string | null
          ordem?: never
          pessoa_id?: string
          recebido_em?: string | null
          tipo?: Database['public']['Enums']['tipo_movimento']
          usuario_id?: string
          via?: Database['public']['Enums']['via_movimento']
        }
        Relationships: [
          {
            foreignKeyName: 'movimento_estorno_mesma_obra_fk'
            columns: ['estorno_de', 'obra_id']
            isOneToOne: false
            referencedRelation: 'movimento'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'movimento_pessoa_id_obra_id_fkey'
            columns: ['pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      movimento_item: {
        Row: {
          avaria_em_uso_antes: boolean
          avariada: boolean
          movimento_id: string
          obra_id: string
          retirada_id: string | null
          unidade_id: string
        }
        ComputedFields: never
        Insert: {
          avaria_em_uso_antes?: boolean
          avariada?: boolean
          movimento_id: string
          obra_id: string
          retirada_id?: string | null
          unidade_id: string
        }
        Update: {
          avaria_em_uso_antes?: boolean
          avariada?: boolean
          movimento_id?: string
          obra_id?: string
          retirada_id?: string | null
          unidade_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'movimento_item_movimento_id_obra_id_fkey'
            columns: ['movimento_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'movimento'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_item_retirada_fk'
            columns: ['retirada_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'movimento'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_item_unidade_id_obra_id_fkey'
            columns: ['unidade_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'unidade'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      movimento_material: {
        Row: {
          chave_cliente: string | null
          contagem_id: string | null
          criado_em: string
          id: string
          material_id: string
          obra_id: string
          quantidade: number
          registrado_no_aparelho_em: string | null
          tipo: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          chave_cliente?: string | null
          contagem_id?: string | null
          criado_em?: string
          id?: string
          material_id: string
          obra_id: string
          quantidade: number
          registrado_no_aparelho_em?: string | null
          tipo: string
          usuario_id: string
        }
        Update: {
          chave_cliente?: string | null
          contagem_id?: string | null
          criado_em?: string
          id?: string
          material_id?: string
          obra_id?: string
          quantidade?: number
          registrado_no_aparelho_em?: string | null
          tipo?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'movimento_material_contagem_id_obra_id_fkey'
            columns: ['contagem_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'contagem_material'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_material_material_id_obra_id_fkey'
            columns: ['material_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'material'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_material_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'movimento_material_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      movimento_material_versao: {
        Row: {
          criado_em: string
          desfeito: boolean
          id: string
          motivo: string | null
          movimento_id: string
          quantidade: number
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          desfeito?: boolean
          id?: string
          motivo?: string | null
          movimento_id: string
          quantidade: number
          usuario_id: string
        }
        Update: {
          criado_em?: string
          desfeito?: boolean
          id?: string
          motivo?: string | null
          movimento_id?: string
          quantidade?: number
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'movimento_material_versao_movimento_id_fkey'
            columns: ['movimento_id']
            isOneToOne: false
            referencedRelation: 'extrato_material'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'movimento_material_versao_movimento_id_fkey'
            columns: ['movimento_id']
            isOneToOne: false
            referencedRelation: 'movimento_material'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'movimento_material_versao_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      obra: {
        Row: {
          ativa: boolean
          criado_em: string
          encerrada_em: string | null
          endereco: string | null
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          criado_em?: string
          encerrada_em?: string | null
          endereco?: string | null
          id?: string
          nome: string
        }
        Update: {
          ativa?: boolean
          criado_em?: string
          encerrada_em?: string | null
          endereco?: string | null
          id?: string
          nome?: string
        }
        Relationships: []
      }
      ocorrencia: {
        Row: {
          chave_cliente: string | null
          criado_em: string
          id: string
          obra_id: string
          pessoa_id: string
          tipo: Database['public']['Enums']['tipo_ocorrencia']
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          chave_cliente?: string | null
          criado_em?: string
          id?: string
          obra_id: string
          pessoa_id: string
          tipo: Database['public']['Enums']['tipo_ocorrencia']
          usuario_id: string
        }
        Update: {
          chave_cliente?: string | null
          criado_em?: string
          id?: string
          obra_id?: string
          pessoa_id?: string
          tipo?: Database['public']['Enums']['tipo_ocorrencia']
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'ocorrencia_pessoa_id_obra_id_fkey'
            columns: ['pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'ocorrencia_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      pareamento_tv: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          codigo: string
          criado_em: string
          dispositivo_id: string | null
          entregue_em: string | null
          expira_em: string
          id: string
          ip: string | null
          obra_id: string | null
          segredo_hash: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          codigo: string
          criado_em?: string
          dispositivo_id?: string | null
          entregue_em?: string | null
          expira_em: string
          id?: string
          ip?: string | null
          obra_id?: string | null
          segredo_hash: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          codigo?: string
          criado_em?: string
          dispositivo_id?: string | null
          entregue_em?: string | null
          expira_em?: string
          id?: string
          ip?: string | null
          obra_id?: string | null
          segredo_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: 'pareamento_tv_aprovado_por_fkey'
            columns: ['aprovado_por']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'pareamento_tv_dispositivo_id_fkey'
            columns: ['dispositivo_id']
            isOneToOne: false
            referencedRelation: 'dispositivo_tv'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'pareamento_tv_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      pedido_cadastro_material: {
        Row: {
          criado_em: string
          id: string
          material_id: string | null
          nome: string
          obra_id: string
          pedido_por: string
          resolvido_em: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: string
          material_id?: string | null
          nome: string
          obra_id: string
          pedido_por: string
          resolvido_em?: string | null
          status?: string
        }
        Update: {
          criado_em?: string
          id?: string
          material_id?: string | null
          nome?: string
          obra_id?: string
          pedido_por?: string
          resolvido_em?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'pedido_cadastro_material_material_id_obra_id_fkey'
            columns: ['material_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'material'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'pedido_cadastro_material_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'pedido_cadastro_material_pedido_por_fkey'
            columns: ['pedido_por']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
      pessoa: {
        Row: {
          adesivo_impresso_em: string | null
          anonimizada_em: string | null
          ativa: boolean
          criado_em: string
          empresa_id: string
          funcao: string
          id: string
          matricula: string
          nome: string
          nome_capacete: string
          obra_id: string
          qr_token: string
        }
        ComputedFields: never
        Insert: {
          adesivo_impresso_em?: string | null
          anonimizada_em?: string | null
          ativa?: boolean
          criado_em?: string
          empresa_id: string
          funcao: string
          id?: string
          matricula?: string
          nome: string
          nome_capacete: string
          obra_id: string
          qr_token?: string
        }
        Update: {
          adesivo_impresso_em?: string | null
          anonimizada_em?: string | null
          ativa?: boolean
          criado_em?: string
          empresa_id?: string
          funcao?: string
          id?: string
          matricula?: string
          nome?: string
          nome_capacete?: string
          obra_id?: string
          qr_token?: string
        }
        Relationships: [
          {
            foreignKeyName: 'pessoa_empresa_id_obra_id_fkey'
            columns: ['empresa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'pessoa_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      posse: {
        Row: {
          desde: string
          movimento_retirada_id: string
          obra_id: string
          pessoa_id: string
          unidade_id: string
          via: Database['public']['Enums']['via_movimento']
        }
        ComputedFields: never
        Insert: {
          desde?: string
          movimento_retirada_id: string
          obra_id: string
          pessoa_id: string
          unidade_id: string
          via: Database['public']['Enums']['via_movimento']
        }
        Update: {
          desde?: string
          movimento_retirada_id?: string
          obra_id?: string
          pessoa_id?: string
          unidade_id?: string
          via?: Database['public']['Enums']['via_movimento']
        }
        Relationships: [
          {
            foreignKeyName: 'posse_item_retirada_fk'
            columns: ['movimento_retirada_id', 'unidade_id']
            isOneToOne: false
            referencedRelation: 'movimento_item'
            referencedColumns: ['movimento_id', 'unidade_id']
          },
          {
            foreignKeyName: 'posse_movimento_retirada_id_obra_id_fkey'
            columns: ['movimento_retirada_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'movimento'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'posse_pessoa_id_obra_id_fkey'
            columns: ['pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'posse_unidade_id_obra_id_fkey'
            columns: ['unidade_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'unidade'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      tipo_ferramenta: {
        Row: {
          alto_valor: boolean
          criado_em: string
          icone: string
          id: string
          locadora_id: string | null
          nome: string
          obra_id: string
          prefixo: string
          propriedade: string
          valor_reposicao: number
        }
        ComputedFields: never
        Insert: {
          alto_valor?: boolean
          criado_em?: string
          icone: string
          id?: string
          locadora_id?: string | null
          nome: string
          obra_id: string
          prefixo: string
          propriedade?: string
          valor_reposicao: number
        }
        Update: {
          alto_valor?: boolean
          criado_em?: string
          icone?: string
          id?: string
          locadora_id?: string | null
          nome?: string
          obra_id?: string
          prefixo?: string
          propriedade?: string
          valor_reposicao?: number
        }
        Relationships: [
          {
            foreignKeyName: 'tipo_ferramenta_locadora_fk'
            columns: ['locadora_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'locadora'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'tipo_ferramenta_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
      trabalho_impressao: {
        Row: {
          atualizado_em: string
          copias: number
          criado_em: string
          descricao: string
          enviado_em: string | null
          erro: string | null
          id: string
          impressora_id: string
          obra_id: string
          payload: string
          pego_por: string | null
          pessoa_id: string | null
          status: Database['public']['Enums']['status_impressao']
          tentativas: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          copias?: number
          criado_em?: string
          descricao?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          impressora_id: string
          obra_id: string
          payload: string
          pego_por?: string | null
          pessoa_id?: string | null
          status?: Database['public']['Enums']['status_impressao']
          tentativas?: number
          tipo?: string
        }
        Update: {
          atualizado_em?: string
          copias?: number
          criado_em?: string
          descricao?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          impressora_id?: string
          obra_id?: string
          payload?: string
          pego_por?: string | null
          pessoa_id?: string | null
          status?: Database['public']['Enums']['status_impressao']
          tentativas?: number
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'trabalho_impressao_impressora_id_obra_id_fkey'
            columns: ['impressora_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'impressora'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'trabalho_impressao_pego_por_fkey'
            columns: ['pego_por']
            isOneToOne: false
            referencedRelation: 'dispositivo_tv'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'trabalho_pessoa_fk'
            columns: ['pessoa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'pessoa'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      unidade: {
        Row: {
          avaria_em_uso: boolean
          codigo: string
          criado_em: string
          id: string
          obra_id: string
          status: Database['public']['Enums']['status_unidade']
          tipo_id: string
        }
        ComputedFields: never
        Insert: {
          avaria_em_uso?: boolean
          codigo: string
          criado_em?: string
          id?: string
          obra_id: string
          status?: Database['public']['Enums']['status_unidade']
          tipo_id: string
        }
        Update: {
          avaria_em_uso?: boolean
          codigo?: string
          criado_em?: string
          id?: string
          obra_id?: string
          status?: Database['public']['Enums']['status_unidade']
          tipo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'unidade_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'unidade_tipo_id_obra_id_fkey'
            columns: ['tipo_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'tipo_ferramenta'
            referencedColumns: ['id', 'obra_id']
          },
        ]
      }
      usuario: {
        Row: {
          criado_em: string
          email: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          email: string
          id: string
          nome?: string
        }
        Update: {
          criado_em?: string
          email?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      usuario_obra: {
        Row: {
          criado_em: string
          empresa_id: string | null
          obra_id: string
          perfil: Database['public']['Enums']['perfil']
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          empresa_id?: string | null
          obra_id: string
          perfil: Database['public']['Enums']['perfil']
          usuario_id: string
        }
        Update: {
          criado_em?: string
          empresa_id?: string | null
          obra_id?: string
          perfil?: Database['public']['Enums']['perfil']
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'usuario_obra_empresa_id_obra_id_fkey'
            columns: ['empresa_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'usuario_obra_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'usuario_obra_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuario'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      extrato_material: {
        Row: {
          apagado: boolean | null
          criado_em: string | null
          desfeito: boolean | null
          editado_em: string | null
          editado_por_nome: string | null
          id: string | null
          material_id: string | null
          obra_id: string | null
          quantidade: number | null
          quantidade_original: number | null
          registrado_no_aparelho_em: string | null
          tipo: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: 'movimento_material_material_id_obra_id_fkey'
            columns: ['material_id', 'obra_id']
            isOneToOne: false
            referencedRelation: 'material'
            referencedColumns: ['id', 'obra_id']
          },
          {
            foreignKeyName: 'movimento_material_obra_id_fkey'
            columns: ['obra_id']
            isOneToOne: false
            referencedRelation: 'obra'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Functions: {
      adicionar_unidades: { Args: { p_quantidade: number; p_tipo: string }; Returns: string[] }
      admin_criar_obra: { Args: { p_endereco?: string; p_nome: string }; Returns: string }
      admin_editar_obra: {
        Args: { p_endereco?: string; p_nome: string; p_obra: string }
        Returns: undefined
      }
      admin_ligar_engenheiro: { Args: { p_obra: string; p_usuario: string }; Returns: undefined }
      admin_listar_acessos: {
        Args: { p_obra: string }
        Returns: {
          email: string
          empresa: string
          nome: string
          perfil: Database['public']['Enums']['perfil']
          usuario_id: string
        }[]
      }
      admin_listar_obras: {
        Args: Record<PropertyKey, never>
        Returns: {
          acessos: number
          ativa: boolean
          encerrada_em: string
          endereco: string
          engenheiros: number
          id: string
          nome: string
        }[]
      }
      admin_situacao_obra: { Args: { p_obra: string; p_situacao: string }; Returns: undefined }
      agente_concluir: {
        Args: { p_erro: string; p_ok: boolean; p_token: string; p_trabalho: string }
        Returns: undefined
      }
      agente_ping: { Args: { p_token: string }; Returns: string }
      agente_proximos: {
        Args: { p_token: string }
        Returns: {
          descricao: string
          id: string
          ip: string
          payload: string
          porta: number
        }[]
      }
      aprovar_pareamento_tv: {
        Args: { p_codigo: string; p_nome?: string; p_obra: string }
        Returns: string
      }
      concluir_envio: {
        Args: { p_envio: string; p_erro?: string; p_ok: boolean; p_sem_destino?: boolean }
        Returns: undefined
      }
      concluir_manutencao: {
        Args: { p_acao: string; p_obra: string; p_unidade: string }
        Returns: undefined
      }
      conferir_pessoa: {
        Args: { p_obra: string; p_segundos_leitura?: number; p_token: string }
        Returns: {
          identificacao: string
          pessoa_id: string
        }[]
      }
      consultar_pareamento_tv: { Args: { p_segredo: string }; Returns: Json }
      criar_dispositivo: { Args: { p_nome: string; p_obra: string }; Returns: string }
      dados_adesivo: {
        Args: { p_pessoa: string }
        Returns: {
          empresa: string
          funcao: string
          matricula: string
          nome: string
          nome_capacete: string
          obra: string
          token: string
        }[]
      }
      dados_adesivos: {
        Args: { p_obra: string; p_pessoas: string[] }
        Returns: {
          empresa: string
          funcao: string
          matricula: string
          nome: string
          nome_capacete: string
          obra: string
          pessoa_id: string
          token: string
        }[]
      }
      dados_envio: { Args: { p_envio: string }; Returns: Json }
      dados_offline: { Args: { p_obra: string }; Returns: Json }
      definir_indenizacao: { Args: { p_avaria: string; p_valor?: number }; Returns: undefined }
      desconectar_tv: { Args: { p_dispositivo: string }; Returns: undefined }
      desfazer_saida_material: { Args: { p_movimento: string; p_obra: string }; Returns: undefined }
      dispensar_pedido_material: { Args: { p_obra: string; p_pedido: string }; Returns: undefined }
      editar_movimento_material: {
        Args: { p_motivo?: string; p_movimento: string; p_obra: string; p_quantidade: number }
        Returns: undefined
      }
      encerrar_dia: { Args: { p_obra: string }; Returns: string }
      enfileirar_adesivos: { Args: { p_itens: Json; p_obra: string }; Returns: number }
      enfileirar_impressao: {
        Args: {
          p_copias: number
          p_descricao: string
          p_obra: string
          p_payload: string
          p_pessoa?: string
          p_tipo: string
        }
        Returns: string
      }
      envios_com_problema: { Args: { p_obra: string }; Returns: Json }
      estornar_movimento: {
        Args: { p_motivo: string; p_movimento: string; p_obra: string }
        Returns: string
      }
      extrato_material_periodo: {
        Args: { p_ate: string; p_de: string; p_material?: string; p_obra: string }
        Returns: {
          apagado: boolean
          criado_em: string
          desfeito: boolean
          editado_em: string
          editado_por_nome: string
          id: string
          material_id: string
          obra_id: string
          quantidade: number
          quantidade_original: number
          registrado_no_aparelho_em: string
          saldo_depois: number
          tipo: string
          usuario_nome: string
        }[]
      }
      fechar_medicao: {
        Args: { p_empresa: string; p_obra: string; p_proxima: string }
        Returns: string
      }
      fotos_orfas: { Args: { p_limite?: number }; Returns: string[] }
      fotos_vencidas: { Args: { p_limite?: number }; Returns: string[] }
      gerar_codigo_tv: { Args: { p_dispositivo: string }; Returns: string }
      historico: {
        Args: {
          p_ate: string
          p_categoria?: string
          p_de: string
          p_empresa?: string
          p_obra: string
          p_pessoa?: string
          p_tipo?: string
          p_via?: Database['public']['Enums']['via_movimento']
        }
        Returns: Json
      }
      identificacao_valida: {
        Args: { p_identificacao: string; p_obra: string }
        Returns: {
          expira_em: string
          pessoa_id: string
        }[]
      }
      importar_cadastro: { Args: { p_dados: Json; p_obra: string }; Returns: Json }
      inativar_material: { Args: { p_material: string; p_obra: string }; Returns: undefined }
      ler_capacete: {
        Args: { p_obra: string; p_token: string }
        Returns: {
          empresa: string
          empresa_cor: string
          funcao: string
          nome: string
          nome_capacete: string
          pessoa_id: string
          situacao: string
        }[]
      }
      listar_acessos: {
        Args: { p_obra: string }
        Returns: {
          desde: string
          email: string
          empresa_id: string
          empresa_nome: string
          nome: string
          perfil: Database['public']['Enums']['perfil']
          usuario_id: string
        }[]
      }
      listar_contas_sem_obra: {
        Args: { p_obra: string }
        Returns: {
          criado_em: string
          email: string
          nome: string
          usuario_id: string
        }[]
      }
      marcar_adesivos_impressos: { Args: { p_obra: string; p_pessoas: string[] }; Returns: number }
      marcar_fotos_apagadas: { Args: { p_caminhos: string[] }; Returns: number }
      metricas_piloto: { Args: { p_ate: string; p_de: string; p_obra: string }; Returns: Json }
      painel_tv: { Args: { p_token: string; p_versao?: string }; Returns: Json }
      pedir_cadastro_material: { Args: { p_nome: string; p_obra: string }; Returns: string }
      pedir_pareamento_tv: { Args: { p_ip?: string; p_segredo: string }; Returns: string }
      pegar_envios: {
        Args: { p_canais?: Database['public']['Enums']['canal_envio'][]; p_limite?: number }
        Returns: {
          canal: Database['public']['Enums']['canal_envio']
          criado_em: string
          dados: NonNullable<Json>
          destino: string
          enviado_em: string | null
          erro: string | null
          id: string
          obra_id: string
          pego_em: string | null
          proxima_tentativa_em: string
          referencia: string
          status: Database['public']['Enums']['status_envio']
          tentativas: number
          tipo: Database['public']['Enums']['tipo_envio']
        }[]
        SetofOptions: {
          from: '*'
          to: 'envio'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      reativar_unidade: { Args: { p_obra: string; p_unidade: string }; Returns: undefined }
      registrar_avaria: {
        Args: {
          p_detalhes: string
          p_foto: string
          p_gravidade: Database['public']['Enums']['gravidade_avaria']
          p_motivo: Database['public']['Enums']['motivo_avaria']
          p_obra: string
          p_unidade: string
        }
        Returns: string
      }
      registrar_baixa: {
        Args: {
          p_detalhes: string
          p_motivo: Database['public']['Enums']['motivo_baixa']
          p_obra: string
          p_unidade: string
        }
        Returns: undefined
      }
      registrar_contagem_material: {
        Args: { p_chave?: string; p_itens: Json; p_modo: string; p_obra: string; p_quando?: string }
        Returns: string
      }
      registrar_devolucao: {
        Args: {
          p_chave?: string
          p_identificacao: string
          p_itens: Json
          p_obra: string
          p_pessoa: string
          p_quando?: string
          p_token?: string
        }
        Returns: string
      }
      registrar_entrada_material: {
        Args: {
          p_chave?: string
          p_material: string
          p_obra: string
          p_quando?: string
          p_quantidade: number
        }
        Returns: string
      }
      registrar_ocorrencia: {
        Args: { p_chave?: string; p_obra: string; p_quando?: string; p_token: string }
        Returns: string
      }
      registrar_retirada: {
        Args: {
          p_chave?: string
          p_confirmado: boolean
          p_identificacao: string
          p_itens: Json
          p_obra: string
          p_pessoa: string
          p_quando?: string
          p_token?: string
        }
        Returns: string
      }
      registrar_saida_material: {
        Args: {
          p_chave?: string
          p_material: string
          p_obra: string
          p_quando?: string
          p_quantidade: number
        }
        Returns: Json
      }
      remover_inscricao_push: { Args: { p_endpoint: string }; Returns: undefined }
      resolver_avaria: { Args: { p_obra: string; p_unidade: string }; Returns: undefined }
      resumo_fechamento: { Args: { p_fechamento: string }; Returns: Json }
      resumo_material_periodo: {
        Args: { p_ate: string; p_de: string; p_obra: string }
        Returns: {
          ajustes: number
          entradas: number
          lancamentos: number
          material_id: string
          saidas: number
          saldo_fim: number
          saldo_inicio: number
        }[]
      }
      revogar_dispositivo: { Args: { p_dispositivo: string }; Returns: undefined }
      salvar_aviso_material: {
        Args: { p_material: string; p_obra: string; p_tipo: string; p_valor: number }
        Returns: undefined
      }
      salvar_config_tv: {
        Args: {
          p_cartoes_por_pagina: number
          p_obra: string
          p_pausa_antes_ms: number
          p_pausa_depois_ms: number
          p_tempo_pagina_s: number
          p_velocidade_px_s: number
        }
        Returns: undefined
      }
      salvar_ferramenta: {
        Args: {
          p_alto_valor: boolean
          p_chave: string
          p_icone: string
          p_id?: string
          p_locadora_id?: string
          p_locadora_nova?: string
          p_nome: string
          p_obra: string
          p_prefixo: string
          p_propriedade: string
          p_quantidade: number
          p_valor: number
        }
        Returns: string
      }
      salvar_material: {
        Args: { p_id: string; p_nome: string; p_obra: string; p_pedido?: string; p_unidade: string }
        Returns: string
      }
      trocar_codigo_tv: { Args: { p_codigo: string }; Returns: string }
    }
    Enums: {
      canal_envio: 'email' | 'push'
      gravidade_avaria: 'tira_de_uso' | 'continua_em_uso'
      linguagem_impressora: 'ZPL' | 'TSPL'
      motivo_avaria: 'quebrada' | 'cabo_rompido' | 'nao_liga' | 'desgaste' | 'peca_faltando'
      motivo_baixa:
        'devolucao_proprietario' | 'fim_locacao' | 'perda_roubo' | 'venda' | 'sucata' | 'outro'
      perfil: 'engenheiro' | 'almoxarife' | 'consulta'
      status_aviso: 'enviado' | 'cancelado' | 'confirmado'
      status_desconto: 'aberto' | 'cancelado' | 'confirmado'
      status_envio: 'pendente' | 'enviado' | 'erro' | 'sem_destino'
      status_impressao: 'pendente' | 'enviando' | 'enviado' | 'erro'
      status_unidade: 'livre' | 'em_uso' | 'manutencao' | 'baixada'
      tipo_empresa: 'propria' | 'empreiteira'
      tipo_envio:
        | 'aviso'
        | 'desconto_cancelado'
        | 'resumo_proprios'
        | 'ocorrencia'
        | 'desconto_reaberto'
        | 'limite_material'
        | 'pedido_cadastro_material'
        | 'material_cadastrado'
      tipo_movimento: 'retirada' | 'devolucao' | 'estorno'
      tipo_ocorrencia: 'capacete_trocado'
      via_movimento: 'qr' | 'manual'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      canal_envio: ['email', 'push'],
      gravidade_avaria: ['tira_de_uso', 'continua_em_uso'],
      linguagem_impressora: ['ZPL', 'TSPL'],
      motivo_avaria: ['quebrada', 'cabo_rompido', 'nao_liga', 'desgaste', 'peca_faltando'],
      motivo_baixa: [
        'devolucao_proprietario',
        'fim_locacao',
        'perda_roubo',
        'venda',
        'sucata',
        'outro',
      ],
      perfil: ['engenheiro', 'almoxarife', 'consulta'],
      status_aviso: ['enviado', 'cancelado', 'confirmado'],
      status_desconto: ['aberto', 'cancelado', 'confirmado'],
      status_envio: ['pendente', 'enviado', 'erro', 'sem_destino'],
      status_impressao: ['pendente', 'enviando', 'enviado', 'erro'],
      status_unidade: ['livre', 'em_uso', 'manutencao', 'baixada'],
      tipo_empresa: ['propria', 'empreiteira'],
      tipo_envio: [
        'aviso',
        'desconto_cancelado',
        'resumo_proprios',
        'ocorrencia',
        'desconto_reaberto',
        'limite_material',
        'pedido_cadastro_material',
        'material_cadastrado',
      ],
      tipo_movimento: ['retirada', 'devolucao', 'estorno'],
      tipo_ocorrencia: ['capacete_trocado'],
      via_movimento: ['qr', 'manual'],
    },
  },
} as const
