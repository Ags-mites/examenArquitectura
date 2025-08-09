import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { AgriculturService } from './agricultor.service';

@Controller('agricultores')
export class AgriculturController {
  constructor(private readonly agriculturService: AgriculturService) {}

  @Post()
  create(@Body() createDto: any) {
    return this.agriculturService.create(createDto);
  }

  @Get()
  findAll() {
    return this.agriculturService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.agriculturService.findOne(id);
  }
}