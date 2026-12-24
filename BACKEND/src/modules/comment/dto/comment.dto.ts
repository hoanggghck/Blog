import { RefDto } from 'src/common/dto/result.dto';

export class CommentDto {
    id: number;
    content: string;
    createdAt: Date;
    user: RefDto;
}
