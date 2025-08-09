import { Controller, Post, Body, Get, Put, Param } from '@nestjs/common';
import { CosechaService } from './cosecha.service';

@Controller('cosechas')
export class CosechaController {
  constructor(private readonly cosechaService: CosechaService) {}

  @Post()
  create(@Body() createDto: any) {
    return this.cosechaService.create(createDto);
  }

  @Get()
  findAll() {
    return this.cosechaService.findAll();
  }

  @Put(':id/estado')
  updateEstado(@Param('id') id: string, @Body() body: any) {
    return this.cosechaService.updateEstado(id, body.estado, body.factura_id);
  }
}