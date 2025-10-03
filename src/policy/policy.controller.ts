import {
  Controller,
  Post,
  Body,
  Req,
  Get,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CreatePolicyDto } from './dto/createPolicy.dto';
import { PolicyService } from './policy.service';
import { Request } from 'express';
import { UpdatePolicyDto } from './dto/updatePolicy.dto';
import { AssignPolicyDto } from './dto/assignPolicy.dto';

@Controller('policies')
@ApiBearerAuth('JWT-auth')
@ApiTags('Policies')
export class PolicyController {
  constructor(private readonly policyService: PolicyService) {}

  @Get()
  @ApiOperation({ summary: 'Get all policies' })
  async getPolicies(@Req() req: Request) {
    const user = req['user'];
    return this.policyService.getPolicies(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get policy by ID' })
  async getPolicy(@Param('id') id: string, @Req() req: Request) {
    const user = req['user'];
    return this.policyService.getPolicy(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new policy' })
  async createPolicy(
    @Body() createPolicyDto: CreatePolicyDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.policyService.createPolicy(createPolicyDto, user);
  }

  @Post('assign')
  @ApiOperation({ summary: 'Assign policy to role' })
  async assignPolicyToRole(
    @Body() assignPolicyDto: AssignPolicyDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.policyService.assignPolicyToRole(assignPolicyDto, user);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update policy' })
  async updatePolicy(
    @Param('id') id: string,
    @Body() updatePolicyDto: UpdatePolicyDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.policyService.updatePolicy(id, updatePolicyDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete policy' })
  async deletePolicy(@Param('id') id: string, @Req() req: Request) {
    const user = req['user'];
    return this.policyService.deletePolicy(id, user);
  }
}
