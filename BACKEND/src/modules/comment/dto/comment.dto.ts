import { AuthorDto, PageDto } from 'src/common/dto/result.dto';

export class CommentDto {
    id: number;
    content: string;
    createdAt: Date;
    user: AuthorDto;
}

export class CommentListDto extends PageDto {
    items: CommentDto[];
}
