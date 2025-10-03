import {
  Controller,
  Post,
  Body,
  Req,
  Get,
  Query,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { RoleManagementService } from './roleManagement.service';
import { CreateRoleDto } from './dto/createRole.dto';
import { Request } from 'express';
import { IUser } from 'src/interfaces/user.interface';
import { AssignRoleToUserDto } from './dto/roleManagement.dto';
import { PaginationDto } from 'src/common/pagination.dto';
import { RemoveRoleFromUserDto } from './dto/removeRoleFromUser.dto';
@Controller('role-management')
@ApiBearerAuth('JWT-auth')
@ApiTags('Role Management')
export class RoleManagementController {
  constructor(private readonly roleManagementService: RoleManagementService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new database role' })
  async createDatabaseRole(
    @Req() req: Request,
    @Body() createRoleDto: CreateRoleDto,
  ) {
    const user: IUser = req['user'];
    return this.roleManagementService.createDatabaseRole(createRoleDto, user);
  }

  @Post('assign-role-to-user')
  @ApiOperation({ summary: 'Assign a role to a user' })
  async assignRoleToUser(
    @Req() req: Request,
    @Body() assignRoleToUserDto: AssignRoleToUserDto,
  ) {
    const user: IUser = req['user'];
    return this.roleManagementService.assignRoleToUser(
      assignRoleToUserDto,
      user,
    );
  }

  @Put('remove-role')
  @ApiOperation({ summary: 'Remove a role from a user' })
  async removeRoleFromUser(
    @Body() removeRoleFromUserDto: RemoveRoleFromUserDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.roleManagementService.removeRoleFromUser(
      removeRoleFromUserDto,
      user,
    );
  }

  @Get('list-user-access-details')
  async listUserAccessDetails(
    @Req() req: Request,
    @Query() pagination: PaginationDto,
  ) {
    const user: IUser = req['user'];
    return this.roleManagementService.listUserAccessDetails(pagination, user);
  }

  @Get('user-access/:userId')
  @ApiOperation({ summary: 'Get access details for a specific user' })
  @ApiParam({ name: 'userId', description: 'UUID of the user' })
  async getUserAccessDetails(
    @Param('userId') userId: string,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.roleManagementService.getUserAccessDetails(userId, user);
  }

  @Delete('deactivate-user/:userId')
  @ApiOperation({
    summary: 'Deactivate a user and remove their role assignments',
  })
  @ApiParam({ name: 'userId', description: 'UUID of the user to deactivate' })
  async deactivateUser(@Param('userId') userId: string, @Req() req: Request) {
    const user = req['user'];
    return this.roleManagementService.deactivateUser(userId, user);
  }
}
