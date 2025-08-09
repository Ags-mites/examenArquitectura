import { Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private pool: Pool;

  async onModuleInit() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'central_db',
    });
    await this.createTables();
  }

  private async createTables() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS agricultores (
        agricultor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nombre VARCHAR(100) NOT NULL,
        finca VARCHAR(100) NOT NULL,
        ubicacion VARCHAR(100) NOT NULL,
        correo VARCHAR(150) UNIQUE NOT NULL,
        fecha_registro TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS cosechas (
        cosecha_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agricultor_id UUID REFERENCES agricultores(agricultor_id),
        producto VARCHAR(50) NOT NULL,
        toneladas DECIMAL(10,2) CHECK (toneladas >= 0),
        estado VARCHAR(20) DEFAULT 'REGISTRADA',
        creado_en TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        factura_id UUID
      );
    `);
  }

  async query(text: string, params?: any[]) {
    const client = await this.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  }
}