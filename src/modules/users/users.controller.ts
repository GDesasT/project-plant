import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  upsert(@Body() dto: CreateUserDto) {
    return this.users.upsert(dto);
  }

  @Get()
  findMany(@Query() query: UserQueryDto) {
    return this.users.findMany(query);
  }

  @Get(':employeeNumber')
  findOne(@Param('employeeNumber', ParseIntPipe) employeeNumber: number) {
    return this.users.findOne(employeeNumber);
  }
}
