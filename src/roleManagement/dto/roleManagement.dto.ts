import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsArray, ArrayMinSize } from 'class-validator';

export class AssignRoleToUserDto {
  @ApiProperty({
    description: 'UUID of the user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Array of role UUIDs to assign',
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '987fcdeb-51a2-12d3-a456-426614174000',
    ],
    type: [String],
  })
  @IsArray()
  @IsUUID(undefined, { each: true })
  @ArrayMinSize(1)
  roleIds: string[];
}
