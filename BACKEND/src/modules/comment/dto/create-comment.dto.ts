import { IsId } from 'src/common/validation/id';
import { UpdateCommentDto } from './update-comment.dto';

export class CreateCommentDto extends UpdateCommentDto {
    @IsId('Bài viết không hợp lệ')
    blogId: number;
}
