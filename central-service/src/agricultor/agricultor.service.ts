import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AgriculturService {
  constructor(private db: DatabaseService) {}

  async create(data: any) {
    const query = `
      INSERT INTO agricultores (nombre, finca, ubicacion, correo)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const result = await this.db.query(query, [
      data.nombre,
      data.finca,
      data.ubicacion,
      data.correo,
    ]);
    return result.rows[0];
  }

  async findAll() {
    const query = 'SELECT * FROM agricultores ORDER BY fecha_registro DESC';
    const result = await this.db.query(query);
    return result.rows;
  }

  async findOne(id: string) {
    const query = 'SELECT * FROM agricultores WHERE agricultor_id = $1';
    const result = await this.db.query(query, [id]);
    return result.rows[0];
  }
}