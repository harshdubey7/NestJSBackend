import { IsNotEmpty, IsUUID } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class AssignPolicyDto {
  @ApiProperty({ description: 'The ID of the policy to assign' })
  @IsUUID()
  @IsNotEmpty()
  policyId: string;

  @ApiProperty({ description: 'The ID of the role to assign the policy to' })
  @IsUUID()
  @IsNotEmpty()
  roleId: string;
}
