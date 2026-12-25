import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
    @MaxLength(100, { message: 'Tên tối đa 100 ký tự' })
    @IsNotEmpty({ message: 'Tên không được để trống' })
    name: string;

    @MaxLength(150, { message: 'Slug tối đa 150 ký tự' })
    @IsNotEmpty({ message: 'Slug không được để trống' })
    slug: string;

    @IsOptional()
    @IsString({ message: 'Mô tả phải là chữ' })
    description?: string;
}
