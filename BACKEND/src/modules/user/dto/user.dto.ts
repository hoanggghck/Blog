import { ApiProperty } from '@nestjs/swagger';

import { PageDto } from 'src/common/dto/result.dto';

export class RoleDto {
    id: number;
    name: string;
    description: string | null;
}

/** The signed-in user, or one user in detail. */
export class UserInfoDto {
    id: number;
    name: string;
    email: string;
    avatarUrl: string | null;

    /** Null for an account that was created without a role. */
    role: RoleDto | null;
}

export class UserDto {
    id: number;
    name: string;
    email: string;
    avatarUrl: string | null;
    roleName: string | null;

    /** 1: normal, 2: banned, 3: deleted */
    @ApiProperty({ enum: [1, 2, 3] })
    status: 1 | 2 | 3;
    createdAt: Date;
}

export class UserListDto extends PageDto {
    items: UserDto[];
}
